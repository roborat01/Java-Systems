# Inventory · React frontend

A React and TypeScript inventory app with a dashboard, a searchable product list, product details and editing, sign-in, sign-up, and profile editing. Admins also have a Users page for creating, updating, and deleting accounts.

## Run locally

Use Node.js 22.12 or newer in the Node 22 line, or Node.js 24 or newer. From the extracted `inventory` directory, run:

```sh
npm ci
npm run dev
```

Open [localhost:5175](http://localhost:5175). The local demo login is **admin / admin**. Use sample details when signing up. Account data, inventory, and images are saved in your current browser. Signing out ends the current tab’s session. Docker, Maven, and a database are unnecessary in this phase. Start the app with the local Vite URL so its browser APIs are available.

## Try both roles

1. Sign in as admin and open **Users**. Create a normal user, edit that account, then sign out.
2. Sign in as that user or use **Create an account** to try self-service sign-up. Add a product with a unique SKU, open its detail page, edit its quantity, and upload a JPEG, PNG, or WebP image up to 1 MiB.
3. Open **Profile** and change your name, email, or image. Reload to check what was saved. Normal users can edit products but only admins can visit **Users**.
4. Sign back in as admin and delete the practice account. A signed-in admin cannot delete or demote their own account.

Use `npm run build` to build the standalone frontend. To reset the demo, clear this site’s data in your browser and reload. This removes locally stored accounts, inventory changes, and photos.

## Connect to a Java backend

Choose the [Plain Java API](../inventory-api/README.md), [Spring Boot API](../inventory-api-spring/README.md), or [Quarkus API](../inventory-api-quarkus/README.md) from the course downloads. Start its PostgreSQL database and Java server. In this React project, set `VITE_INVENTORY_SOURCE=api` in `.env.local`, then restart Vite and open [localhost:5175](http://localhost:5175). Check for **Java API** in the workspace header. All three backends use port 8088 by default, so stop the running one before switching.

## Four-phase plan

| Phase | Status | Work |
| --- | --- | --- |
| 1. React with mock data | Available | Implement the screens, simulate roles and uploads, and write the shared API contract. |
| 2. Plain Java | Available | Run the HTTP contract with the JDK HTTP server, JDBC, PostgreSQL migrations, server-side sessions, and local image storage. |
| 3. Spring Boot | Available | Run the same frontend with Spring MVC, Spring Security, and Spring Data JPA. Use the same contract checks and reuse the database and image directory. |
| 4. Quarkus | Available | Run the same inventory endpoints with Quarkus REST, CDI, Quarkus Security, and Hibernate ORM with Panache. Reuse the database, image directory, and shared contract checker. |

Start with the [API contract](API.md) and the [client interface](src/inventory.ts). The UI calls that interface in either mode. The browser mock is suitable for practice. In API mode, the Java server enforces account permissions and stores its own data.
