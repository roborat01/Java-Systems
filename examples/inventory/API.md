# Inventory API contract

The React inventory app uses an asynchronous client with the operations below. Phase 1 runs those operations in browser storage. Phase 2 implements the contract with the JDK HTTP server and PostgreSQL. Phase 3 provides the same HTTP routes with Spring Boot. The Quarkus phase will use the same contract.

## Accounts and access

- Visitors can sign in or sign up. Public sign-up creates a `user` account and signs it in.
- Signed-in users can view and edit their own profile and manage the shared product inventory.
- Admins can also list, create, edit, and delete user accounts. An admin cannot delete their own account or remove their own admin role. Usernames are assigned at creation and stay fixed.
- The sample `admin` / `admin` credentials are for the local demo seed. The server implementations should only enable that seed explicitly for local development.

The Java implementations will use same-origin, cookie-based sessions so image URLs can be shown in normal image elements. They must check the session and role on the server for each protected request and protect cookie-authenticated writes against CSRF. The frontend and API can share an origin through a local development proxy or deployment reverse proxy. [OWASP authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) · [OWASP CSRF guidance](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)

## Response shapes

IDs are opaque strings. Timestamps use ISO 8601 strings. Image URLs are server-issued paths or `null`. Account responses never include passwords or credential hashes.

```ts
type User = {
  id: string;
  username: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  imageUrl: string | null;
};

type Product = {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  description: string;
  imageUrl: string | null;
  updatedAt: string;
};

type ApiError = {
  error: { code: string; message: string };
};
```

## Session and profile

| Method and path | Body | Success |
| --- | --- | --- |
| `GET /api/session` | — | `200` with a User. Without a session, `401`. |
| `POST /api/session` | JSON with `username` and `password` | `200` with a User and a session cookie. |
| `DELETE /api/session` | — | `204` and clears the session. |
| `POST /api/signup` | JSON with `username`, `name`, `email`, and `password` | `201` with a User and a session cookie. |
| `PUT /api/profile` | Multipart form with `name`, `email`, and optional image fields | `200` with the updated User. |

## Shared products

| Method and path | Body | Success |
| --- | --- | --- |
| `GET /api/products` | — | `200` with a Product array ordered by most recently updated. |
| `GET /api/products/{id}` | — | `200` with a Product. |
| `POST /api/products` | Multipart form with `name`, `sku`, `quantity`, `description`, and optional image fields | `201` with the new Product. |
| `PUT /api/products/{id}` | Same fields as creation | `200` with the updated Product. |
| `DELETE /api/products/{id}` | — | `204`. |

Product names and SKUs are required. SKUs are normalized to uppercase and unique. Quantity is a whole number from 0 to 1,000,000. The app allows names up to 100 characters, SKUs up to 32 characters, and descriptions up to 500 characters. The dashboard counts products, sums their quantities, and highlights quantities of five or fewer.

## Image fields

- Send a single multipart field named `image` to replace a photo. The app accepts JPEG, PNG, and WebP up to 1 MiB.
- Omit both image fields to keep the existing photo. Send `removeImage=true` to clear it. A request cannot upload and remove an image together.
- Use `GET /api/images/{id}` for stored image paths. The Java phases should validate uploaded content independently of browser hints, create their own storage names, and limit request size. The browser mock checks readability and saves demo images in browser storage. [OWASP upload guidance](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)

## Admin user management

| Method and path | Body | Success |
| --- | --- | --- |
| `GET /api/users` | — | `200` with a User array ordered by username. |
| `POST /api/users` | JSON with `username`, `name`, `email`, `password`, and `role` | `201` with the new User. |
| `PUT /api/users/{id}` | JSON with `name`, `email`, `role`, and optional replacement `password` | `200` with the updated User. |
| `DELETE /api/users/{id}` | — | `204`. |

Usernames use 3–32 letters, numbers, hyphens, or underscores and are normalized to lowercase. Emails are unique after normalization. The app allows names up to 80 characters and requires 8–128 characters for newly set demo passwords.

## Errors the frontend should handle

| Status | Example error code | Situation |
| --- | --- | --- |
| `400` | `INVALID_INPUT` | Invalid fields, quantity, or image payload. |
| `401` | `SIGN_IN_REQUIRED` or `INVALID_CREDENTIALS` | Missing session or failed sign-in. |
| `403` | `FORBIDDEN` | Normal user tries an admin operation, or an admin tries to delete or demote their own account. |
| `404` | `NOT_FOUND` | A referenced product, account, or image is missing. |
| `409` | `DUPLICATE_SKU` or `ACCOUNT_EXISTS` | A SKU, username, or email is already in use. |
| `413` | `IMAGE_TOO_LARGE` | The upload exceeds the limit. |
