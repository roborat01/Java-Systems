# Inventory API · Plain Java

Phase 2 connects the existing React inventory app to a JDK HTTP server and PostgreSQL. The backend uses JDBC, Flyway migrations, and local image files. It binds to the loopback interface for local development.

## Set up PostgreSQL

Use JDK 21, Maven, and a running [PostgreSQL server](https://www.postgresql.org/download/). Use an existing database server or install it locally. Connect to the `postgres` database as the administrator using `psql`, pgAdmin, or a VS Code PostgreSQL extension.

Choose a password for the app role and run these statements separately, with `CREATE DATABASE` outside any open transaction:

```sql
CREATE ROLE inventory LOGIN PASSWORD 'replace-with-your-local-password';
CREATE DATABASE inventory OWNER inventory;
```

Use the new role and database for the app. Flyway creates the tables on startup.

## Build and run the API

In the extracted `inventory-api` folder, set the database password and enable the practice admin seed. The default JDBC URL is `jdbc:postgresql://localhost:5432/inventory` and the role is `inventory`. Set `INVENTORY_DATABASE_URL` and `INVENTORY_DATABASE_USER` if yours differ.

**PowerShell 7**

```powershell
$env:INVENTORY_DATABASE_PASSWORD = Read-Host 'Inventory database password' -MaskInput
$env:INVENTORY_DEMO_ADMIN = 'true'
mvn package
java -jar target/inventory-api.jar
```

**Bash**

```bash
read -rsp 'Inventory database password: ' INVENTORY_DATABASE_PASSWORD; printf '\n'
export INVENTORY_DATABASE_PASSWORD
export INVENTORY_DEMO_ADMIN=true
mvn package
java -jar target/inventory-api.jar
```

Keep `target/lib/` beside the JAR. Check [the local health endpoint](http://127.0.0.1:8088/api/health) for `{"status":"UP"}`.

The seed creates **admin / admin** if the account is absent. Use it only for this local practice setup. The API stores password hashes and expiring server-side sessions. Use the same PostgreSQL database and image directory on restart to keep your data and photos. The default image directory is `inventory-images/` in the backend working directory. The API reads JPEG, PNG, and WebP uploads up to 1 MiB and four million pixels, and stores them as PNG files with server-assigned filenames.

## Connect the React app

In a second terminal, open the extracted `inventory` React directory and create `.env.local` containing:

```dotenv
VITE_INVENTORY_SOURCE=api
```

Run `npm ci` and `npm run dev`, then visit [localhost:5175](http://localhost:5175). Use that URL consistently because the API checks the browser origin on writes. Vite proxies `/api` to `http://127.0.0.1:8088`, keeping session cookies and image requests on the frontend origin.

If you change the frontend URL, set `INVENTORY_ORIGIN` on the backend to match it exactly. If you change the backend port with `INVENTORY_PORT`, set `INVENTORY_API_TARGET` in the React `.env.local` to the matching backend address. React still uses mock browser data when `VITE_INVENTORY_SOURCE` is absent.

## Verify both roles

1. Sign up, create a product, attach an image, and edit your own profile. Reload or sign in again after an API restart to check persistence.
2. Sign in as the seeded admin. Open **Users** to create, update, or delete a practice account. Normal users can manage products and get HTTP 403 from the Users API.
3. With the API running and the demo admin enabled, run `node check-inventory.mjs`. The checker uses unique sample users and products and removes them when it finishes. For a different backend or origin, run `node check-inventory.mjs BACKEND_URL FRONTEND_ORIGIN`.

The [shared API contract](API.md) describes the routes and response shapes that the Spring Boot and Quarkus phases will retain.
