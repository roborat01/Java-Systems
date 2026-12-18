package dev.javasystems.booking.catalog;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
class SlotController {
    private final SlotCatalog catalog;

    SlotController(SlotCatalog catalog) {
        this.catalog = catalog;
    }

    @GetMapping("/api/slots")
    List<SlotCatalog.Slot> list() {
        return catalog.list();
    }
}
