package dev.javasystems.inventory;

import com.fasterxml.jackson.databind.JsonNode;
import java.io.IOException;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

record InventoryStore(Database database, Images images) {
    public record User(UUID id, String username, String name, String email, String role, String imageUrl) {}
    public record Product(UUID id, String name, String sku, int quantity, String description, String imageUrl, String updatedAt) {}
    record Session(User user, String token) {}
    private record Login(User user, Passwords.Credential credential) {}

    void seedDemoAdmin() throws SQLException {
        if (database.read(q -> q.first("SELECT id FROM accounts WHERE username = 'admin'", InventoryStore::id)) != null) return;
        var password = Passwords.create("admin");
        database.read(q -> q.execute("""
                INSERT INTO accounts (id, username, name, email, role, password_salt, password_hash)
                VALUES (?, 'admin', 'Demo Admin', 'admin@example.test', 'admin', ?, ?)
                ON CONFLICT (username) DO NOTHING
                """, UUID.randomUUID(), password.salt(), password.hash()));
    }

    Session signUp(JsonNode body, String previousToken) throws SQLException {
        String username = Input.username(Input.text(body, "username"));
        var profile = Input.profile(Input.text(body, "name"), Input.text(body, "email"));
        var credential = Passwords.create(Input.password(body));
        return database.transaction(q -> {
            User user = insertAccount(q, username, profile, "user", credential);
            return createSession(q, user, previousToken);
        });
    }

    Session signIn(JsonNode body, String previousToken) throws SQLException {
        String username = Input.text(body, "username").strip().toLowerCase(java.util.Locale.ROOT);
        String password = Input.text(body, "password");
        if (username.length() > 32 || password.length() > 128) throw badCredentials();
        Login account = database.read(q -> q.first("SELECT * FROM accounts WHERE username = ?", InventoryStore::login, username));
        if (account == null || !Passwords.matches(password, account.credential())) throw badCredentials();
        return database.transaction(q -> {
            Login current = q.first("SELECT * FROM accounts WHERE id = ? FOR SHARE", InventoryStore::login, account.user().id());
            if (current == null || !java.security.MessageDigest.isEqual(current.credential().hash(), account.credential().hash())) {
                throw badCredentials();
            }
            return createSession(q, current.user(), previousToken);
        });
    }

    void signOut(String token) throws SQLException {
        byte[] hash = Passwords.tokenHash(token);
        if (hash != null) database.read(q -> q.execute("DELETE FROM sessions WHERE token_hash = ?", hash));
    }

    User currentUser(String token) throws SQLException {
        return database.read(q -> requireUser(q, token));
    }

    User updateProfile(String token, Uploads.Form form) throws IOException, SQLException {
        var profile = Input.profile(form.fields().get("name"), form.fields().get("email"));
        User viewer = currentUser(token);
        return images.update(form, change -> database.transaction(q -> {
            var id = requireUser(q, token).id();
            if (!id.equals(viewer.id())) throw signInRequired();
            UUID old = q.first("SELECT image_id FROM accounts WHERE id = ? FOR UPDATE", InventoryStore::imageId, id);
            User updated = q.first("""
                    UPDATE accounts SET name = ?, email = ?, image_id = ?
                    WHERE id = ? RETURNING *
                    """, InventoryStore::user, profile.name(), profile.email(), change.replace() ? change.id() : old, id);
            if (updated == null) throw signInRequired();
            return new Images.Updated<>(updated, change.replace() ? old : null);
        }));
    }

    List<User> listUsers(String token) throws SQLException {
        return database.read(q -> {
            requireAdmin(q, token);
            return q.list("SELECT * FROM accounts ORDER BY username", InventoryStore::user);
        });
    }

    User createUser(String token, JsonNode body) throws SQLException {
        database.read(q -> requireAdmin(q, token));
        String username = Input.username(Input.text(body, "username"));
        String role = Input.role(body);
        var profile = Input.profile(Input.text(body, "name"), Input.text(body, "email"));
        var credential = Passwords.create(Input.password(body));
        return database.transaction(q -> {
            requireAdmin(q, token);
            return insertAccount(q, username, profile, role, credential);
        });
    }

    User updateUser(String token, UUID id, JsonNode body) throws SQLException {
        database.read(q -> requireAdmin(q, token));
        var profile = Input.profile(Input.text(body, "name"), Input.text(body, "email"));
        String role = Input.role(body);
        var credential = body.has("password") ? Passwords.create(Input.password(body)) : null;
        return database.transaction(q -> {
            var admin = requireAdmin(q, token);
            if (admin.id().equals(id) && !role.equals("admin")) throw ApiError.forbidden("You cannot change your own admin role.");
            User updated = q.first("""
                    UPDATE accounts SET name = ?, email = ?, role = ?,
                        password_salt = coalesce(?, password_salt), password_hash = coalesce(?, password_hash)
                    WHERE id = ? RETURNING *
                    """, InventoryStore::user, profile.name(), profile.email(), role,
                    credential == null ? null : credential.salt(), credential == null ? null : credential.hash(), id);
            if (updated == null) throw ApiError.missing();
            if (credential != null) q.execute("DELETE FROM sessions WHERE account_id = ?", id);
            return updated;
        });
    }

    void deleteUser(String token, UUID id) throws SQLException {
        UUID old = database.transaction(q -> {
            if (requireAdmin(q, token).id().equals(id)) throw ApiError.forbidden("You cannot delete your own account.");
            var rows = q.list("DELETE FROM accounts WHERE id = ? RETURNING image_id", InventoryStore::imageId, id);
            if (rows.isEmpty()) throw ApiError.missing();
            return rows.getFirst();
        });
        images.discard(old);
    }

    List<Product> listProducts(String token) throws SQLException {
        return database.read(q -> {
            requireUser(q, token);
            return q.list("SELECT * FROM products ORDER BY updated_at DESC, id", InventoryStore::product);
        });
    }

    Product getProduct(String token, UUID id) throws SQLException {
        return database.read(q -> {
            requireUser(q, token);
            Product product = q.first("SELECT * FROM products WHERE id = ?", InventoryStore::product, id);
            if (product == null) throw ApiError.missing();
            return product;
        });
    }

    Product saveProduct(String token, UUID id, Uploads.Form form) throws IOException, SQLException {
        currentUser(token);
        var fields = Input.product(form.fields());
        return images.update(form, change -> database.transaction(q -> {
            requireUser(q, token);
            if (id == null) {
                Product created = q.first("""
                        INSERT INTO products (id, name, sku, quantity, description, image_id)
                        VALUES (?, ?, ?, ?, ?, ?) RETURNING *
                        """, InventoryStore::product, UUID.randomUUID(), fields.name(), fields.sku(),
                        fields.quantity(), fields.description(), change.id());
                return new Images.Updated<>(created, null);
            }
            var rows = q.list("SELECT image_id FROM products WHERE id = ? FOR UPDATE", InventoryStore::imageId, id);
            if (rows.isEmpty()) throw ApiError.missing();
            UUID old = rows.getFirst();
            Product updated = q.first("""
                    UPDATE products SET name = ?, sku = ?, quantity = ?, description = ?, image_id = ?, updated_at = now()
                    WHERE id = ? RETURNING *
                    """, InventoryStore::product, fields.name(), fields.sku(), fields.quantity(), fields.description(),
                    change.replace() ? change.id() : old, id);
            return new Images.Updated<>(updated, change.replace() ? old : null);
        }));
    }

    void deleteProduct(String token, UUID id) throws SQLException {
        UUID old = database.transaction(q -> {
            requireUser(q, token);
            var rows = q.list("DELETE FROM products WHERE id = ? RETURNING image_id", InventoryStore::imageId, id);
            if (rows.isEmpty()) throw ApiError.missing();
            return rows.getFirst();
        });
        images.discard(old);
    }

    byte[] readImage(String token, UUID id) throws SQLException, IOException {
        boolean present = database.read(q -> {
            requireUser(q, token);
            return q.first("""
                    SELECT EXISTS (
                        SELECT 1 FROM accounts WHERE image_id = ?
                        UNION ALL SELECT 1 FROM products WHERE image_id = ?
                    )
                    """, row -> row.getBoolean(1), id, id);
        });
        if (!present) throw ApiError.missing();
        return images.read(id);
    }

    private static Session createSession(Database.Queries q, User user, String previousToken) throws SQLException {
        byte[] previous = Passwords.tokenHash(previousToken);
        if (previous != null) q.execute("DELETE FROM sessions WHERE token_hash = ?", previous);
        q.execute("DELETE FROM sessions WHERE expires_at <= now()");
        String token = Passwords.sessionToken();
        q.execute("""
                INSERT INTO sessions (token_hash, account_id, expires_at)
                VALUES (?, ?, now() + interval '12 hours')
                """, Passwords.tokenHash(token), user.id());
        return new Session(user, token);
    }

    private static User insertAccount(Database.Queries q, String username, Input.Profile profile, String role, Passwords.Credential credential) throws SQLException {
        return q.first("""
                INSERT INTO accounts (id, username, name, email, role, password_salt, password_hash)
                VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING *
                """, InventoryStore::user, UUID.randomUUID(), username, profile.name(), profile.email(),
                role, credential.salt(), credential.hash());
    }

    private static User requireUser(Database.Queries q, String token) throws SQLException {
        byte[] hash = Passwords.tokenHash(token);
        if (hash == null) throw signInRequired();
        User user = q.first("""
                SELECT a.* FROM sessions s JOIN accounts a ON a.id = s.account_id
                WHERE s.token_hash = ? AND s.expires_at > now()
                """, InventoryStore::user, hash);
        if (user == null) throw signInRequired();
        return user;
    }

    private static User requireAdmin(Database.Queries q, String token) throws SQLException {
        User user = requireUser(q, token);
        if (!user.role().equals("admin")) throw ApiError.forbidden("Only admins can manage accounts.");
        return user;
    }

    private static ApiError signInRequired() {
        return new ApiError(401, "SIGN_IN_REQUIRED", "Sign in to continue.");
    }

    private static ApiError badCredentials() {
        return new ApiError(401, "INVALID_CREDENTIALS", "The username or password is incorrect.");
    }

    private static UUID id(ResultSet row) throws SQLException { return row.getObject("id", UUID.class); }
    private static UUID imageId(ResultSet row) throws SQLException { return row.getObject("image_id", UUID.class); }

    private static String imageUrl(ResultSet row) throws SQLException {
        UUID image = imageId(row);
        return image == null ? null : "/api/images/" + image;
    }

    private static User user(ResultSet row) throws SQLException {
        return new User(id(row), row.getString("username"), row.getString("name"),
                row.getString("email"), row.getString("role"), imageUrl(row));
    }

    private static Login login(ResultSet row) throws SQLException {
        return new Login(user(row), new Passwords.Credential(row.getBytes("password_salt"), row.getBytes("password_hash")));
    }

    private static Product product(ResultSet row) throws SQLException {
        return new Product(id(row), row.getString("name"), row.getString("sku"), row.getInt("quantity"),
                row.getString("description"), imageUrl(row), row.getObject("updated_at", OffsetDateTime.class).toInstant().toString());
    }
}
