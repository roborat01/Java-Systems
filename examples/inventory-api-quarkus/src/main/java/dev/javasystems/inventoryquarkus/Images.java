package dev.javasystems.inventoryquarkus;

import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;
import javax.imageio.ImageIO;
import javax.imageio.stream.MemoryCacheImageInputStream;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Status;
import jakarta.transaction.Synchronization;
import jakarta.transaction.TransactionSynchronizationRegistry;
import org.eclipse.microprofile.config.inject.ConfigProperty;

@ApplicationScoped
class Images {
    private static final Set<String> FORMATS = Set.of("png", "jpeg", "webp");
    private final Path directory;
    private final TransactionSynchronizationRegistry transactions;

    Images(@ConfigProperty(name = "inventory.image-dir") String directory,
           TransactionSynchronizationRegistry transactions) throws IOException {
        this.directory = Files.createDirectories(Path.of(directory));
        this.transactions = transactions;
    }

    UUID replace(MultipartForm form, UUID previous) throws IOException {
        if (form.image() == null && !form.removeImage()) return previous;
        UUID next = form.image() == null ? null : store(form.image());
        afterChange(previous, next);
        return next;
    }

    void removeOnCommit(UUID id) {
        if (id != null) afterChange(id, null);
    }

    private void afterChange(UUID oldImage, UUID newImage) {
        transactions.registerInterposedSynchronization(new Synchronization() {
            @Override
            public void beforeCompletion() {}
            @Override
            public void afterCompletion(int status) {
                if (status == Status.STATUS_COMMITTED) discard(oldImage);
                if (status == Status.STATUS_ROLLEDBACK) discard(newImage);
            }
        });
    }

    private UUID store(byte[] bytes) throws IOException {
        BufferedImage image = decode(bytes);
        UUID id = UUID.randomUUID();
        try (var output = Files.newOutputStream(path(id), StandardOpenOption.CREATE_NEW)) {
            if (!ImageIO.write(image, "png", output)) throw new IOException("PNG encoder unavailable.");
        } catch (IOException | RuntimeException failure) {
            discard(id);
            throw failure;
        } finally {
            image.flush();
        }
        return id;
    }

    private static BufferedImage decode(byte[] bytes) {
        try (var input = new MemoryCacheImageInputStream(new ByteArrayInputStream(bytes))) {
            var readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) throw invalidImage();
            var reader = readers.next();
            try {
                if (!FORMATS.contains(reader.getFormatName().toLowerCase(Locale.ROOT))) throw invalidImage();
                reader.setInput(input, true, true);
                int width = reader.getWidth(0);
                int height = reader.getHeight(0);
                if (width < 1 || height < 1 || (long) width * height > 4_000_000) {
                    throw ApiError.invalid("Choose an image with no more than four million pixels.");
                }
                BufferedImage image = reader.read(0);
                if (image == null) throw invalidImage();
                return image;
            } finally {
                reader.dispose();
            }
        } catch (ApiError failure) {
            throw failure;
        } catch (IOException | RuntimeException failure) {
            throw invalidImage();
        }
    }

    private static ApiError invalidImage() {
        return ApiError.invalid("Choose a readable JPEG, PNG, or WebP image.");
    }

    byte[] read(UUID id) throws IOException {
        try {
            return Files.readAllBytes(path(id));
        } catch (NoSuchFileException failure) {
            throw ApiError.missing();
        }
    }

    private void discard(UUID id) {
        if (id == null) return;
        try {
            Files.deleteIfExists(path(id));
        } catch (IOException failure) {
            System.err.println("Could not remove an unreferenced inventory image: " + id);
        }
    }

    private Path path(UUID id) {
        return directory.resolve(id + ".png");
    }
}
