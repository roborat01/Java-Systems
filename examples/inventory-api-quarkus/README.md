# Inventory API · Quarkus

Phase 4 implements the same inventory contract with Quarkus REST, CDI, Quarkus Security, Hibernate ORM, and Panache. The existing React frontend works through the same Vite proxy.

## Prepare PostgreSQL and image storage

Use a full JDK 21, Maven, and a running PostgreSQL server. If you already ran the plain Java or Spring Boot backend, stop it and reuse its database URL, role, and password. Set `INVENTORY_IMAGE_DIR` to the **absolute path** of the existing image directory to keep access to uploaded photos.

For a fresh install, connect as a database administrator and run these statements separately, with `CREATE DATABASE` outside any open transaction:

```sql
CREATE ROLE inventory LOGIN PASSWORD 'replace-with-your-local-password';
CREATE DATABASE inventory OWNER inventory;
```

The defaults are `jdbc:postgresql://localhost:5432/inventory` and role `inventory`. Override them with `INVENTORY_DATABASE_URL` and `INVENTORY_DATABASE_USER` if needed. Flyway uses the same migration as the earlier backends, and Hibernate validates the tables. A native local PostgreSQL install works without Docker.

## Start Quarkus

In the extracted `inventory-api-quarkus` folder, set the database password and build the application. Set `INVENTORY_DEMO_ADMIN=true` to enable the local **admin / admin** seed. If the admin already exists, the seed keeps its current credentials.

**PowerShell 7**

```powershell
$env:INVENTORY_DATABASE_PASSWORD = Read-Host 'Inventory database password' -MaskInput
$env:INVENTORY_DEMO_ADMIN = 'true'
# When switching an existing inventory:
# $env:INVENTORY_IMAGE_DIR = 'C:/path/to/previous/inventory-images'
mvn package
java -jar target/quarkus-app/quarkus-run.jar
```

**Bash**

```bash
read -rsp 'Inventory database password: ' INVENTORY_DATABASE_PASSWORD; printf '\n'
export INVENTORY_DATABASE_PASSWORD
export INVENTORY_DEMO_ADMIN=true
# When switching an existing inventory:
# export INVENTORY_IMAGE_DIR=/path/to/previous/inventory-images
mvn package
java -jar target/quarkus-app/quarkus-run.jar
```

Keep the entire `target/quarkus-app/` directory together. Check [the health endpoint](http://127.0.0.1:8088/api/health) for `{"status":"UP"}`. The backend binds to loopback for local practice.

## Connect React and compare the implementations

Use `VITE_INVENTORY_SOURCE=api` in the React app’s `.env.local`. Run `npm ci` and `npm run dev`, then open [localhost:5175](http://localhost:5175). If React already pointed to the earlier inventory API on port 8088, leave Vite running while you switch servers.

For a different backend port, set `INVENTORY_PORT` on the backend and point `INVENTORY_API_TARGET` in the React `.env.local` to that address. For a different React URL, set `INVENTORY_ORIGIN` on the backend to match it exactly. The browser origin is checked on writes.

| Part of the request | Plain Java | Spring Boot | Quarkus |
| --- | --- | --- | --- |
| Route and multipart form | JDK HTTP server and Commons FileUpload | Spring MVC and servlet multipart handling | Quarkus REST and multipart input |
| Account and role | Session lookup and checks in service methods | Spring Security filter chain | Cookie authentication mechanism, identity provider, and role annotations |
| Database access | JDBC with prepared statements | Spring Data JPA repositories | Hibernate ORM with Panache repositories |
| Packaged app | JAR and sibling `target/lib/` | One repackaged JAR | `target/quarkus-app/` directory |

Run `node check-inventory.mjs` from the backend download with the demo admin enabled. In the repository, the shared checker is `../inventory-api/check-inventory.mjs`. To verify a switch, create a product with an image in Spring Boot, stop that server, start Quarkus, and reload the product in the same browser tab. Use the same database and image directory for both APIs.
