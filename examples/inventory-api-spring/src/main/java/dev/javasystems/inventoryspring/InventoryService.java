package dev.javasystems.inventoryspring;

import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;

@Service
@Transactional
class InventoryService {
    static final Duration SESSION_LIFETIME = Duration.ofHours(12);
    public record UserView(UUID id, String username, String name, String email, String role, String imageUrl) {}
    public record ProductView(UUID id, String name, String sku, int quantity, String description, String imageUrl, String updatedAt) {}
    public record Viewer(UUID id, String role) {}
    record Login(UserView user, String token) {}

    private final AccountRepository accounts;
    private final ProductRepository products;
    private final SessionRepository sessions;
    private final Images images;

    InventoryService(AccountRepository accounts, ProductRepository products, SessionRepository sessions, Images images) {
        this.accounts = accounts;
        this.products = products;
        this.sessions = sessions;
        this.images = images;
    }

    void seedDemoAdmin() {
        if (accounts.existsByUsername("admin")) return;
        var password = Passwords.create("admin");
        accounts.insertDemoAdmin(UUID.randomUUID(), password.salt(), password.hash());
    }

    Login signUp(JsonNode body, String previousToken) {
        var account = accounts.save(accountFrom(body, "user"));
        return startSession(account, previousToken);
    }

    Login signIn(JsonNode body, String previousToken) {
        String username = Input.text(body, "username").strip().toLowerCase(Locale.ROOT);
        String password = Input.text(body, "password");
        if (username.length() > 32 || password.length() > 128) throw invalidCredentials();
        Account account = accounts.lockByUsername(username).orElseThrow(InventoryService::invalidCredentials);
        if (!Passwords.matches(password, account.credential())) throw invalidCredentials();
        return startSession(account, previousToken);
    }

    void signOut(String token) {
        byte[] hash = Passwords.tokenHash(token);
        if (hash != null) sessions.removeToken(hash);
    }

    @Transactional(readOnly = true)
    Viewer authenticate(String token) {
        byte[] hash = Passwords.tokenHash(token);
        if (hash == null) return null;
        return sessions.findActiveAccount(hash, Instant.now())
                .map(account -> new Viewer(account.id, account.role)).orElse(null);
    }

    @Transactional(readOnly = true)
    UserView profile(Viewer viewer) {
        return accounts.findById(viewer.id()).map(InventoryService::userView).orElseThrow(InventoryService::signInRequired);
    }

    @Transactional(rollbackFor = IOException.class)
    UserView updateProfile(Viewer viewer, MultipartForm form) throws IOException {
        var input = Input.profile(form.fields().get("name"), form.fields().get("email"));
        var account = accounts.lockById(viewer.id()).orElseThrow(InventoryService::signInRequired);
        account.updateProfile(input);
        account.imageId = images.replace(form, account.imageId);
        return userView(account);
    }

    @Transactional(readOnly = true)
    List<UserView> listUsers() {
        return accounts.findAllByOrderByUsernameAsc().stream().map(InventoryService::userView).toList();
    }

    UserView createUser(JsonNode body) {
        return userView(accounts.save(accountFrom(body, Input.role(body))));
    }

    UserView updateUser(Viewer viewer, UUID id, JsonNode body) {
        String role = Input.role(body);
        if (viewer.id().equals(id) && !role.equals("admin")) throw ApiError.forbidden("You cannot change your own admin role.");
        var input = Input.profile(Input.text(body, "name"), Input.text(body, "email"));
        var credential = body.has("password") ? Passwords.create(Input.password(body)) : null;
        var account = accounts.lockById(id).orElseThrow(ApiError::missing);
        account.updateProfile(input);
        account.role = role;
        if (credential != null) {
            account.changePassword(credential);
            sessions.removeAccountSessions(id);
        }
        return userView(account);
    }

    void deleteUser(Viewer viewer, UUID id) {
        if (viewer.id().equals(id)) throw ApiError.forbidden("You cannot delete your own account.");
        var account = accounts.lockById(id).orElseThrow(ApiError::missing);
        accounts.delete(account);
        images.removeOnCommit(account.imageId);
    }

    @Transactional(readOnly = true)
    List<ProductView> listProducts() {
        return products.findAllByOrderByUpdatedAtDescIdAsc().stream().map(InventoryService::productView).toList();
    }

    @Transactional(readOnly = true)
    ProductView product(UUID id) {
        return products.findById(id).map(InventoryService::productView).orElseThrow(ApiError::missing);
    }

    @Transactional(rollbackFor = IOException.class)
    ProductView createProduct(MultipartForm form) throws IOException {
        var product = new Product(Input.product(form.fields()));
        product.imageId = images.replace(form, null);
        return productView(products.save(product));
    }

    @Transactional(rollbackFor = IOException.class)
    ProductView updateProduct(UUID id, MultipartForm form) throws IOException {
        var fields = Input.product(form.fields());
        var product = products.lockById(id).orElseThrow(ApiError::missing);
        product.update(fields);
        product.imageId = images.replace(form, product.imageId);
        return productView(product);
    }

    void deleteProduct(UUID id) {
        var product = products.lockById(id).orElseThrow(ApiError::missing);
        products.delete(product);
        images.removeOnCommit(product.imageId);
    }

    @Transactional(readOnly = true)
    byte[] image(UUID id) throws IOException {
        if (!accounts.existsByImageId(id) && !products.existsByImageId(id)) throw ApiError.missing();
        return images.read(id);
    }

    private Account accountFrom(JsonNode body, String role) {
        String username = Input.username(Input.text(body, "username"));
        var profile = Input.profile(Input.text(body, "name"), Input.text(body, "email"));
        return new Account(username, profile, role, Passwords.create(Input.password(body)));
    }

    private Login startSession(Account account, String previousToken) {
        signOut(previousToken);
        Instant now = Instant.now();
        sessions.removeExpired(now);
        String token = Passwords.sessionToken();
        sessions.save(new InventorySession(Passwords.tokenHash(token), account, now.plus(SESSION_LIFETIME)));
        return new Login(userView(account), token);
    }

    private static ApiError invalidCredentials() {
        return new ApiError(401, "INVALID_CREDENTIALS", "The username or password is incorrect.");
    }

    private static ApiError signInRequired() {
        return new ApiError(401, "SIGN_IN_REQUIRED", "Sign in to continue.");
    }

    private static String imageUrl(UUID id) { return id == null ? null : "/api/images/" + id; }

    private static UserView userView(Account account) {
        return new UserView(account.id, account.username, account.name, account.email, account.role, imageUrl(account.imageId));
    }

    private static ProductView productView(Product product) {
        return new ProductView(product.id, product.name, product.sku, product.quantity, product.description,
                imageUrl(product.imageId), product.updatedAt.toString());
    }
}
