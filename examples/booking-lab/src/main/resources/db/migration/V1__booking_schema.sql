CREATE TABLE slots (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    room VARCHAR(40) NOT NULL,
    starts_at TIMESTAMPTZ NOT NULL,
    UNIQUE (room, starts_at)
);

CREATE TABLE bookings (
    request_id UUID PRIMARY KEY,
    slot_id INTEGER NOT NULL UNIQUE REFERENCES slots (id)
);

CREATE TABLE confirmation_outbox (
    booking_id UUID PRIMARY KEY REFERENCES bookings (request_id),
    queued_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMPTZ
);

INSERT INTO slots (room, starts_at)
SELECT room, TIMESTAMPTZ '2030-06-10 09:00:00+00' + offset_hour * INTERVAL '1 hour'
FROM (VALUES ('Studio A'), ('Studio B')) AS rooms(room)
CROSS JOIN generate_series(0, 5) AS hours(offset_hour)
ORDER BY offset_hour, room;
