package dev.javasystems.booking.reservations;

import org.springframework.http.HttpStatus;

final class BookingError extends RuntimeException {
    final HttpStatus status;
    final String code;

    BookingError(HttpStatus status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }
}
