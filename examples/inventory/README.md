# Inventory · Phase 1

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

## Four-phase plan

| Phase | Status | Work |
| --- | --- | --- |
| 1. React with mock data | Available | Implement the screens, simulate roles and uploads, and write the shared API contract. |
| 2. Plain Java | Planned | Implement the HTTP contract with the JDK HTTP server, JDBC, PostgreSQL migrations, server-side sessions, and local image storage. |
| 3. Spring Boot | Planned | Rebuild the backend with Spring MVC, Spring Security, and Spring Data JPA. Run the same frontend and contract checks. |
| 4. Quarkus | Planned | Rebuild the same inventory endpoints with Quarkus REST, CDI, and Hibernate ORM. Compare the workflow with the Plain Java and Spring Boot versions. |

Start with the [API contract](API.md) and the [client interface](src/inventory.ts). The UI calls that interface. Phase 1 supplies an in-browser implementation, so its simulated authentication is suitable only for practice. The Java phases will move credentials, permissions, and persistence behind the server.
