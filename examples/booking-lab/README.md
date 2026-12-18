# Studio booking lab

Reserve a fixed studio time slot in a Spring Boot modular monolith. The UI, HTTP endpoints, and background worker run in one JVM and use one PostgreSQL database. The sample seeds 12 fixed slots for two rooms on June 10, 2030. To run the app, use JDK 21 and Maven. For the optional race checker, use Node.js 22.12+ in the 22 release line or Node.js 24+.

## Run the lab

### Local PostgreSQL without Docker

Start a local [PostgreSQL](https://www.postgresql.org/download/) server. Connect to the `postgres` database on `localhost:5432` as the administrator using the [VS Code PostgreSQL extension](https://marketplace.visualstudio.com/items?itemName=ms-ossdata.vscode-pgsql), pgAdmin, or `psql`. Replace the password below and run the statements individually, with `CREATE DATABASE` outside a transaction.

```sql
CREATE ROLE booking LOGIN PASSWORD 'replace-with-a-password';
CREATE DATABASE booking OWNER booking;
```

Reconnect to the `booking` database as `booking` to check the credentials. If you already have a PostgreSQL database, use its JDBC URL and a role with permission to create tables in the app’s schema. For a hosted instance, follow the provider’s TLS instructions.

In the terminal where you’ll run the app, set the database connection. The local PostgreSQL URL uses port 5432. Change it if your server uses a different port.

**PowerShell 7**

```powershell
$env:BOOKING_DATABASE_URL = 'jdbc:postgresql://localhost:5432/booking'
$env:BOOKING_DATABASE_USER = 'booking'
$env:BOOKING_DATABASE_PASSWORD = Read-Host 'Database password' -MaskInput
```

**Bash (macOS/Linux)**

```bash
export BOOKING_DATABASE_URL=jdbc:postgresql://localhost:5432/booking
export BOOKING_DATABASE_USER=booking
read -rsp 'Database password: ' BOOKING_DATABASE_PASSWORD; printf '\n'
export BOOKING_DATABASE_PASSWORD
```

### Docker Compose

In a fresh terminal, start the included PostgreSQL service from this directory. The app defaults match the Compose database on port 5547. `docker compose down` stops the database and retains its rows in the named volume.

```sh
docker compose up -d --wait
```

### Start the app

With the database running, build and start the JAR in the same terminal. Flyway creates and seeds the tables automatically.

```sh
mvn package
java -jar target/booking-lab.jar
```

Open [localhost:8087](http://localhost:8087) and reserve a slot. The confirmation status changes when the background worker processes the row. In VS Code, the [Extension Pack for Java](https://marketplace.visualstudio.com/items?itemName=vscjava.vscode-java-pack) can import and navigate the Maven project.

## Follow the request

```mermaid
flowchart LR
    Browser -->|Read availability| Catalog
    Browser -->|Reserve slot with a request key| Reservations
    Catalog --> Postgres[(PostgreSQL)]
    Reservations -->|Booking and outbox in one transaction| Postgres
    Worker[Confirmation worker] -->|Process pending rows| Postgres
    Browser -->|Poll confirmation status| Worker
```

- **Catalog** reads the rooms, times, and current availability. Its result is a snapshot.
- **Reservations** owns the booking decision. The database enforces one booking per slot with `UNIQUE (slot_id)`. If two inserts contend for the same slot, PostgreSQL allows one to win. The other request returns HTTP 409. Reading availability first cannot guarantee a later write. [PostgreSQL transaction isolation](https://www.postgresql.org/docs/17/transaction-iso.html)
- **Confirmations** inserts an outbox row in the booking transaction. PostgreSQL commits both rows together. The scheduled worker records completion later. It uses `SKIP LOCKED` to avoid claiming work another worker is processing. This demonstration records the delivery in PostgreSQL. A real external delivery would need its own idempotency key because a worker can crash after sending and before recording success. [PostgreSQL SELECT](https://www.postgresql.org/docs/17/sql-select.html)

The client supplies a UUID in `Idempotency-Key`. A retry after an uncertain response uses the same key and slot. The first successful request returns 201 and replay returns 200 with the same booking. Reusing a successful key for a different slot returns 409. A different key competing for the same slot gets `SLOT_TAKEN`. The database still enforces the invariant across multiple application instances sharing it.

## Reproduce the race

Run `node check-bookings.mjs` in another terminal with at least two open slots. It sends two concurrent requests with different keys, then two with the same key. It checks the conflict, replay, changed-slot rejection, and background confirmations. Each run reserves two slots. For a different local address, pass it as the first argument.

## Measure work that waits

```sh
java experiments/ThreadComparison.java
```

This experiment runs three measured batches after warm-up. Each batch has 160 jobs that each wait 75 ms, simulating an external I/O call. On the development machine with JDK 21, the median elapsed time was **758 ms** with a pool of 16 platform threads and **77 ms** with one virtual thread per job. The fixed pool serves roughly ten waves. Virtual threads let this synthetic workload wait together. Real throughput still depends on the connection pool, remote service limits, and CPU. [Java virtual threads guide](https://docs.oracle.com/en/java/javase/21/core/virtual-threads.html)

## Decide when to split

Keep the database constraint and the reservation transaction inside the booking boundary. An availability cache may improve reads if measurements show a read bottleneck. The write still goes through PostgreSQL, so cache staleness cannot create a duplicate booking.

Extract the confirmation worker if queue delay, release cadence, or a flaky provider makes independent scaling or deployment worthwhile. Publish outbox events asynchronously and design the consumer for retries and duplicate delivery. The tradeoff is a second deployable, monitoring and retry policies, and eventual consistency between a committed booking and its confirmation. With this lab’s workload, one deployable keeps the booking and outbox write atomic and the flow easy to trace.
