package dev.javasystems.booking.reservations;

import dev.javasystems.booking.catalog.SlotCatalog;
import dev.javasystems.booking.confirmations.ConfirmationOutbox;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

@Service
class BookingService {
    private final JdbcClient database;
    private final SlotCatalog slots;
    private final ConfirmationOutbox confirmations;

    BookingService(JdbcClient database, SlotCatalog slots, ConfirmationOutbox confirmations) {
        this.database = database;
        this.slots = slots;
        this.confirmations = confirmations;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public Reservation reserve(int slotId, UUID key) {
        var previous = find(key);
        if (previous.isPresent()) {
            return replay(previous.get(), slotId);
        }
        if (!slots.exists(slotId)) {
            throw new BookingError(HttpStatus.NOT_FOUND, "SLOT_NOT_FOUND", "This slot does not exist.");
        }

        var inserted = database.sql("""
                INSERT INTO bookings (request_id, slot_id) VALUES (:key, :slotId)
                ON CONFLICT DO NOTHING
                RETURNING request_id
                """).param("key", key).param("slotId", slotId).query(UUID.class).optional();

        if (inserted.isPresent()) {
            confirmations.enqueue(key);
            return new Reservation(new Booking(key, slotId), true);
        }

        // A separate read can now see the row committed by a competing request with this key.
        return find(key).map(booking -> replay(booking, slotId))
                .orElseThrow(() -> new BookingError(HttpStatus.CONFLICT, "SLOT_TAKEN", "This slot has already been booked."));
    }

    private Optional<Booking> find(UUID key) {
        return database.sql("SELECT slot_id FROM bookings WHERE request_id = :key")
                .param("key", key).query(Integer.class).optional().map(slotId -> new Booking(key, slotId));
    }

    private static Reservation replay(Booking booking, int slotId) {
        if (booking.slotId() != slotId) {
            throw new BookingError(HttpStatus.CONFLICT, "KEY_REUSED", "Use a new key for a different slot.");
        }
        return new Reservation(booking, false);
    }

    record Booking(UUID id, int slotId) {
    }

    record Reservation(Booking booking, boolean created) {
    }
}
