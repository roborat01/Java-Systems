package dev.javasystems.booking.catalog;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;
import java.util.List;

@Service
public class SlotCatalog {
    private final JdbcClient database;

    public SlotCatalog(JdbcClient database) {
        this.database = database;
    }

    public List<Slot> list() {
        return database.sql("""
                SELECT s.id, s.room, s.starts_at, b.request_id IS NULL AS available
                FROM slots s LEFT JOIN bookings b ON b.slot_id = s.id
                ORDER BY s.starts_at, s.room
                """)
                .query((row, index) -> new Slot(row.getInt("id"), row.getString("room"),
                        row.getObject("starts_at", OffsetDateTime.class), row.getBoolean("available")))
                .list();
    }

    public boolean exists(int slotId) {
        return database.sql("SELECT EXISTS (SELECT 1 FROM slots WHERE id = :slotId)")
                .param("slotId", slotId).query(Boolean.class).single();
    }

    public record Slot(int id, String room, OffsetDateTime startsAt, boolean available) {
    }
}
