# PostgreSQL task API

This Spring Boot version adds persistent, private tasks to the course project. Use the in-memory backend from Phase 5 when comparing it with plain Java.

## Run locally with Docker Compose

1. Copy `.env.example` to `.env`. Set a database password and a bootstrap account password. The account name uses 3–32 lowercase letters, digits, underscores, or hyphens. Its password must be at least 12 characters and at most 72 UTF-8 bytes.
2. Set `TASK_JWT_SECRET` to a random base64-encoded key. Generate it with `openssl rand -base64 32` or run `[Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))` in PowerShell 7.
3. Stop any older task API occupying port 8080, then run `docker compose up --build -d` from this directory. PostgreSQL has a named volume, and Flyway runs both migrations at startup.
4. Check [localhost:8080/actuator/health](http://localhost:8080/actuator/health) for `{"status":"UP"}`.
5. In the React project’s `.env.local`, set `VITE_TASK_DATA_SOURCE=account-api` and `VITE_TASK_API_BASE_URL=http://localhost:8080`. Run `npm ci` and `npm run dev` there, then sign in at [localhost:5174](http://localhost:5174).

Add and complete a task. Run `docker compose restart api`, then sign in again after refreshing the browser. The completed task should still be there. `docker compose down` stops the stack and retains its database volume.

The startup account is inserted only when its username is new. After the account exists, clear both bootstrap fields from `.env`. To provision a second account, set both fields with a different username and recreate the API with `docker compose up -d api`. This workflow has no public sign-up. Signing in returns a 30-minute bearer token, and the frontend keeps it in memory. Keep the signing key stable across restarts.

If a network proxy requires a trusted custom CA for Maven, build with `docker build --secret id=maven_ca,src=path/to/trusted-ca.pem -t java-systems-task-api:local .` and start the stack with `docker compose up -d --no-build`. The CA is only used in the build stage. [Docker certificate guidance](https://docs.docker.com/engine/network/ca-certs/)

## Compare JDBC and JPA

The JDBC example uses a prepared statement to list one account’s tasks. Replace `learner` with the username you configured.

```sh
docker compose exec api java -jar /app/app.jar --spring.main.web-application-type=none --spring.profiles.active=jdbc-demo --task.jdbc-demo.username=learner
```

`TaskRepository.findByOwnerOrderByIdDesc` expresses the same query through Spring Data JPA. Set `TASK_SQL_LOG_LEVEL=DEBUG` in `.env`, run `docker compose up -d api`, and refresh the task list after sign-in. Inspect `docker compose logs --tail=80 api` for the SELECT and its `owner_username` filter. Restore `TASK_SQL_LOG_LEVEL=WARN` afterward.

Flyway controls the schema. Hibernate validates it at startup. `TaskService` runs reads in read-only transactions and task changes in write transactions. Completion scopes its lookup to the token’s subject and returns 404 for a task outside that account.

## Run the PostgreSQL integration tests

With JDK 21, Maven, and a disposable PostgreSQL database, export `TASK_DATABASE_URL`, `TASK_DATABASE_USER`, and `TASK_DATABASE_PASSWORD`, then run `mvn verify`. The tests create distinct accounts and check authentication, task ownership, and the rows written to PostgreSQL. GitHub Actions supplies PostgreSQL for this suite and builds the Docker image.

## Deploy the tracker and API

1. On a container host with HTTPS, build the Dockerfile from `examples/task-api-postgres`. Attach a managed PostgreSQL database with durable storage. Configure `TASK_DATABASE_URL` as a JDBC URL with your provider’s TLS settings, and supply `TASK_DATABASE_USER` and `TASK_DATABASE_PASSWORD` as server-side settings.
2. Set a dedicated `TASK_JWT_SECRET` and provision the first account using the bootstrap variables. Clear both bootstrap variables after provisioning. Use the host’s health check at `/actuator/health` and apply login rate limits at the HTTPS ingress.
3. Create a separate Vercel project for the React tracker. Use `examples/task-tracker` as its Root Directory and the Vite preset. Set `VITE_TASK_DATA_SOURCE=account-api` and set `VITE_TASK_API_BASE_URL` to the API’s HTTPS origin. [Vercel monorepo setup](https://vercel.com/docs/monorepos)
4. Set `TASK_ALLOWED_ORIGINS` on the backend to the hosted tracker’s exact HTTPS origin. For multiple approved frontend origins, use a comma-separated list.
5. Use the hosted tracker to add a task, restart the API, and sign in again to verify that the task remains. Use a second account to check ownership.

The API reads its port from `PORT` when supplied and binds to all interfaces inside the container. Keep the database private and retain the database volume or managed instance when redeploying the API.

## Diagnose a failed request

In the browser Network panel, find the request’s HTTP status and the `X-Request-Id` response header. Search the backend logs for that ID. Each request log includes the route pattern, status, duration, and request ID. Try an incorrect password to see a 401, then sign in with the provisioned account. A failed health check or startup migration is visible in the API logs.
