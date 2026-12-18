# Inventory API · Spring Boot

Phase 3 implements the existing inventory API with Spring MVC controllers, a Spring Security filter chain, and Spring Data JPA repositories. React uses the same URLs, request fields, and response shapes as the plain Java version.

## Prepare PostgreSQL and image storage

Use a full JDK 21, Maven, and a running PostgreSQL server. If you already tried the plain Java inventory, stop that server and reuse its database URL, role, and password. Set `INVENTORY_IMAGE_DIR` to the **absolute path** of the plain Java backend’s `inventory-images` directory to keep access to existing product and profile images. A relative path resolves from the project directory you launch.

For a fresh install, connect as a database administrator and run these statements separately, with `CREATE DATABASE` outside any open transaction:

```sql
CREATE ROLE inventory LOGIN PASSWORD 'replace-with-your-local-password';
CREATE DATABASE inventory OWNER inventory;
```

The defaults are `jdbc:postgresql://localhost:5432/inventory` and role `inventory`. Override them with `INVENTORY_DATABASE_URL` and `INVENTORY_DATABASE_USER` if needed. Flyway uses the same migration as the JDK server, and Hibernate validates the tables. Docker is optional.

## Start Spring Boot

In the extracted `inventory-api-spring` folder, set the database password and build the JAR. Enable the seed if you want the **admin / admin** account for local practice. A preexisting admin is kept with its current credentials.

**PowerShell 7**

```powershell
$env:INVENTORY_DATABASE_PASSWORD = Read-Host 'Inventory database password' -MaskInput
$env:INVENTORY_DEMO_ADMIN = 'true'
# When switching an existing inventory:
# $env:INVENTORY_IMAGE_DIR = 'C:/path/to/inventory-api/inventory-images'
mvn package
java -jar target/inventory-api-spring.jar
```

**Bash**

```bash
read -rsp 'Inventory database password: ' INVENTORY_DATABASE_PASSWORD; printf '\n'
export INVENTORY_DATABASE_PASSWORD
export INVENTORY_DEMO_ADMIN=true
# When switching an existing inventory:
# export INVENTORY_IMAGE_DIR=/path/to/inventory-api/inventory-images
mvn package
java -jar target/inventory-api-spring.jar
```

Check [the local health endpoint](http://127.0.0.1:8088/api/health) for `{"status":"UP"}`. The API binds to the loopback interface. Use the demo seed only for local practice.

## Connect the same React frontend

In the extracted `inventory` React folder, set `VITE_INVENTORY_SOURCE=api` in `.env.local`, then run `npm ci` and `npm run dev`. Open [localhost:5175](http://localhost:5175). If React was already using the plain Java API at the default address, the existing Vite proxy can keep running while you switch the backend.

Both servers default to port 8088. If you choose a different port with `INVENTORY_PORT`, set `INVENTORY_API_TARGET` in React’s `.env.local` to the matching backend address and restart Vite. If you change the React URL, set `INVENTORY_ORIGIN` in the backend to match it exactly. The API requires that origin on writes and keeps the same session cookie as the plain Java version.

## Verify the contract

With the local demo admin enabled, run `node check-inventory.mjs` from the download. In the repository, the same checker is at `../inventory-api/check-inventory.mjs`. It checks sign-up, sessions, product and profile images, both roles, and user management. It removes its practice data when it finishes.

To compare implementations with your own data, create a product and upload its image on the plain Java backend, then switch to Spring Boot using the same database and image directory. Reopen the product, edit its quantity, and confirm the image still loads. See the [shared API contract](API.md) in the download for routes and response shapes.
