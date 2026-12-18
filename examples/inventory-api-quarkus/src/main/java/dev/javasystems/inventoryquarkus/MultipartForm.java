package dev.javasystems.inventoryquarkus;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import org.jboss.resteasy.reactive.server.multipart.MultipartFormDataInput;

record MultipartForm(Map<String, String> fields, byte[] image, boolean removeImage) {
    private static final int MAX_IMAGE = 1024 * 1024;
    private static final int MAX_FIELD = 4096;

    static MultipartForm read(MultipartFormDataInput input) throws IOException {
        var fields = new HashMap<String, String>();
        byte[] image = null;
        int count = 0;
        for (var entry : input.getValues().entrySet()) {
            String name = entry.getKey();
            for (var part : entry.getValue()) {
                if (++count > 8) throw ApiError.invalid("The form contains too many parts.");
                if (!part.isFileItem()) {
                    String value = part.getValue();
                    if (value.getBytes(StandardCharsets.UTF_8).length > MAX_FIELD || fields.putIfAbsent(name, value) != null) {
                        throw ApiError.invalid("Invalid or duplicate form field.");
                    }
                } else {
                    if (!"image".equals(name) || image != null) throw ApiError.invalid("Choose one image.");
                    try (var stream = part.getFileItem().getInputStream()) {
                        image = stream.readNBytes(MAX_IMAGE + 1);
                    }
                    if (image.length > MAX_IMAGE) throw ApiError.tooLarge();
                }
            }
        }
        String remove = fields.get("removeImage");
        if (remove != null && (!remove.equals("true") || image != null)) {
            throw ApiError.invalid("Send either an image or removeImage=true.");
        }
        return new MultipartForm(fields, image, remove != null);
    }
}
