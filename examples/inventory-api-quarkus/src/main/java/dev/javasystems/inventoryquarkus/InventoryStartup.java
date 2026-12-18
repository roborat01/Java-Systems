package dev.javasystems.inventoryquarkus;

import io.quarkus.runtime.StartupEvent;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import org.eclipse.microprofile.config.inject.ConfigProperty;

@ApplicationScoped
class InventoryStartup {
    private final InventoryService inventory;
    private final boolean demoAdmin;

    InventoryStartup(InventoryService inventory, @ConfigProperty(name = "inventory.demo-admin") boolean demoAdmin) {
        this.inventory = inventory;
        this.demoAdmin = demoAdmin;
    }

    void onStart(@Observes StartupEvent event) {
        if (demoAdmin) inventory.seedDemoAdmin();
    }
}
