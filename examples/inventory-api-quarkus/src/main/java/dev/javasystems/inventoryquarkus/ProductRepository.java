package dev.javasystems.inventoryquarkus;

import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@ApplicationScoped
class ProductRepository implements PanacheRepositoryBase<Product, UUID> {
    List<Product> findAllByOrderByUpdatedAtDescIdAsc() {
        return list("order by updatedAt desc, id");
    }

    boolean existsByImageId(UUID imageId) {
        return count("imageId", imageId) > 0;
    }

    Optional<Product> lockById(UUID id) {
        return findByIdOptional(id, LockModeType.PESSIMISTIC_WRITE);
    }
}
