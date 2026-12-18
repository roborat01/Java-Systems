package dev.javasystems.booking.confirmations;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.UUID;

@Service
public class ConfirmationOutbox {
    private final JdbcClient database;

    public ConfirmationOutbox(JdbcClient database) {
        this.database = database;
    }

    public void enqueue(UUID bookingId) {
        database.sql("INSERT INTO confirmation_outbox (booking_id) VALUES (:bookingId)")
                .param("bookingId", bookingId).update();
    }

    @Scheduled(fixedDelay = 2_000)
    public void processBatch() {
        // Recording completion is the entire simulated delivery. No external service is called.
        database.sql("""
                UPDATE confirmation_outbox SET processed_at = now()
                WHERE booking_id IN (
                    SELECT booking_id FROM confirmation_outbox
                    WHERE processed_at IS NULL ORDER BY queued_at, booking_id
                    LIMIT 20 FOR UPDATE SKIP LOCKED
                )
                """).update();
    }

    Optional<String> status(UUID bookingId) {
        return database.sql("""
                SELECT CASE WHEN processed_at IS NULL THEN 'queued' ELSE 'processed' END
                FROM confirmation_outbox WHERE booking_id = :bookingId
                """).param("bookingId", bookingId).query(String.class).optional();
    }
}
