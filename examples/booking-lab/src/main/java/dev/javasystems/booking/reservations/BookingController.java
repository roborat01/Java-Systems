package dev.javasystems.booking.reservations;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
class BookingController {
    private final BookingService bookings;

    BookingController(BookingService bookings) {
        this.bookings = bookings;
    }

    @PostMapping("/api/slots/{slotId}/bookings")
    ResponseEntity<BookingService.Booking> reserve(@PathVariable int slotId,
                                                    @RequestHeader(value = "Idempotency-Key", required = false) String key) {
        var reservation = bookings.reserve(slotId, parseKey(key));
        return ResponseEntity.status(reservation.created() ? HttpStatus.CREATED : HttpStatus.OK)
                .body(reservation.booking());
    }

    @ExceptionHandler(BookingError.class)
    ResponseEntity<ErrorBody> bookingError(BookingError error) {
        return ResponseEntity.status(error.status).body(new ErrorBody(new ErrorDetail(error.code, error.getMessage())));
    }

    private static UUID parseKey(String key) {
        if (key != null && key.length() == 36) {
            try {
                UUID value = UUID.fromString(key);
                if (value.toString().equalsIgnoreCase(key)) {
                    return value;
                }
            } catch (IllegalArgumentException invalid) {
                // Return the same error for any malformed key.
            }
        }
        throw new BookingError(HttpStatus.BAD_REQUEST, "INVALID_KEY", "Use a UUID for the Idempotency-Key header.");
    }

    record ErrorBody(ErrorDetail error) {
    }

    record ErrorDetail(String code, String message) {
    }
}
