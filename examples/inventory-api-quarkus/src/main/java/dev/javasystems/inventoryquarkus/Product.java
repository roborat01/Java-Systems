package dev.javasystems.inventoryquarkus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "products")
class Product {
    @Id
    UUID id;
    String name;
    String sku;
    int quantity;
    String description;
    @Column(name = "image_id")
    UUID imageId;
    @Column(name = "updated_at")
    Instant updatedAt;

    protected Product() {}

    Product(Input.ProductFields fields) {
        id = UUID.randomUUID();
        update(fields);
    }

    void update(Input.ProductFields fields) {
        name = fields.name();
        sku = fields.sku();
        quantity = fields.quantity();
        description = fields.description();
        updatedAt = Instant.now();
    }
}
