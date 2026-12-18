package dev.javasystems.booking.confirmations;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
class ConfirmationController {
    private final ConfirmationOutbox confirmations;

    ConfirmationController(ConfirmationOutbox confirmations) {
        this.confirmations = confirmations;
    }

    @GetMapping("/api/bookings/{id}/confirmation")
    ResponseEntity<ConfirmationStatus> status(@PathVariable UUID id) {
        return ResponseEntity.of(confirmations.status(id).map(ConfirmationStatus::new));
    }

    record ConfirmationStatus(String status) {
    }
}
