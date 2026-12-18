package dev.javasystems.inventory;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.SQLException;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.Executors;
import org.flywaydb.core.Flyway;
import org.postgresql.ds.PGSimpleDataSource;
import org.postgresql.util.PSQLException;

public final class InventoryServer {
    private static final ObjectMapper JSON = new ObjectMapper()
            .enable(DeserializationFeature.FAIL_ON_TRAILING_TOKENS)
            .enable(JsonParser.Feature.STRICT_DUPLICATE_DETECTION);
    private static final String COOKIE_NAME = "inventory_session";
    private static final String COOKIE_ATTRIBUTES = "; Path=/api; HttpOnly; SameSite=Strict; Max-Age=";

    private final InventoryStore inventory;
    private final String browserOrigin;

    private InventoryServer(InventoryStore inventory, String browserOrigin) {
        this.inventory = inventory;
        this.browserOrigin = browserOrigin;
    }

    public static void main(String[] args) throws IOException, SQLException {
        var source = new PGSimpleDataSource();
        source.setURL(env("INVENTORY_DATABASE_URL", "jdbc:postgresql://localhost:5432/inventory"));
        source.setUser(env("INVENTORY_DATABASE_USER", "inventory"));
        String password = System.getenv("INVENTORY_DATABASE_PASSWORD");
        if (password == null || password.isBlank()) throw new IllegalArgumentException("Set INVENTORY_DATABASE_PASSWORD.");
        source.setPassword(password);
        source.setConnectTimeout(5);
        Flyway.configure().dataSource(source).load().migrate();

        Path directory = Files.createDirectories(Path.of(env("INVENTORY_IMAGE_DIR", "inventory-images")));
        var inventory = new InventoryStore(new Database(source), new Images(directory));
        if (Boolean.parseBoolean(env("INVENTORY_DEMO_ADMIN", "false"))) inventory.seedDemoAdmin();

        String origin = env("INVENTORY_ORIGIN", "http://localhost:5175");
        int port = Integer.parseInt(env("INVENTORY_PORT", "8088"));
        var handler = new InventoryServer(inventory, origin);
        var server = HttpServer.create(new InetSocketAddress("127.0.0.1", port), 32);
        var workers = Executors.newFixedThreadPool(8);
        server.createContext("/api", handler::handle);
        server.setExecutor(workers);
        Runtime.getRuntime().addShutdownHook(new Thread(() -> {
            server.stop(2);
            workers.shutdown();
        }));
        server.start();
        System.out.printf("Inventory API on http://127.0.0.1:%d for browser origin %s%n", port, origin);
    }

    private static String env(String key, String fallback) {
        return System.getenv().getOrDefault(key, fallback);
    }

    private void handle(HttpExchange exchange) throws IOException {
        try (exchange) {
            exchange.getResponseHeaders().set("Cache-Control", "no-store");
            exchange.getResponseHeaders().set("X-Content-Type-Options", "nosniff");
            try {
                String method = exchange.getRequestMethod();
                if (!method.equals("GET") && !browserOrigin.equals(exchange.getRequestHeaders().getFirst("Origin"))) {
                    throw ApiError.forbidden("Use the configured inventory frontend origin.");
                }
                route(exchange, method);
            } catch (ApiError error) {
                problem(exchange, error.status, error.code, error.getMessage());
            } catch (SQLException failure) {
                sqlError(exchange, failure);
            } catch (IOException | RuntimeException failure) {
                System.err.println("Inventory request failed: " + failure.getClass().getSimpleName());
                if (exchange.getResponseCode() == -1) problem(exchange, 500, "INTERNAL_ERROR", "The inventory request could not be completed.");
            }
        }
    }

    private void route(HttpExchange exchange, String method) throws IOException, SQLException {
        String path = exchange.getRequestURI().getRawPath();
        String token = token(exchange);
        switch (path) {
            case "/api/health" -> {
                allow(exchange, method, "GET");
                json(exchange, 200, Map.of("status", "UP"));
            }
            case "/api/session" -> {
                allow(exchange, method, "GET", "POST", "DELETE");
                switch (method) {
                    case "GET" -> json(exchange, 200, inventory.currentUser(token));
                    case "POST" -> session(exchange, 200, inventory.signIn(body(exchange), token));
                    case "DELETE" -> {
                        inventory.signOut(token);
                        exchange.getResponseHeaders().set("Set-Cookie", COOKIE_NAME + "=" + COOKIE_ATTRIBUTES + "0");
                        empty(exchange);
                    }
                    default -> throw new IllegalStateException();
                }
            }
            case "/api/signup" -> {
                allow(exchange, method, "POST");
                session(exchange, 201, inventory.signUp(body(exchange), token));
            }
            case "/api/profile" -> {
                allow(exchange, method, "PUT");
                inventory.currentUser(token);
                json(exchange, 200, inventory.updateProfile(token, Uploads.read(exchange)));
            }
            case "/api/products" -> {
                allow(exchange, method, "GET", "POST");
                if (method.equals("GET")) json(exchange, 200, inventory.listProducts(token));
                else {
                    inventory.currentUser(token);
                    var product = inventory.saveProduct(token, null, Uploads.read(exchange));
                    exchange.getResponseHeaders().set("Location", "/api/products/" + product.id());
                    json(exchange, 201, product);
                }
            }
            case "/api/users" -> {
                allow(exchange, method, "GET", "POST");
                if (method.equals("GET")) json(exchange, 200, inventory.listUsers(token));
                else json(exchange, 201, inventory.createUser(token, body(exchange)));
            }
            default -> resource(exchange, method, path, token);
        }
    }

    private void resource(HttpExchange exchange, String method, String path, String token) throws IOException, SQLException {
        String[] parts = path.split("/", -1);
        if (parts.length != 4 || !parts[1].equals("api")) throw ApiError.missing();
        UUID id = resourceId(parts[3]);
        switch (parts[2]) {
            case "products" -> {
                allow(exchange, method, "GET", "PUT", "DELETE");
                switch (method) {
                    case "GET" -> json(exchange, 200, inventory.getProduct(token, id));
                    case "PUT" -> {
                        inventory.currentUser(token);
                        json(exchange, 200, inventory.saveProduct(token, id, Uploads.read(exchange)));
                    }
                    case "DELETE" -> {
                        inventory.deleteProduct(token, id);
                        empty(exchange);
                    }
                    default -> throw new IllegalStateException();
                }
            }
            case "users" -> {
                allow(exchange, method, "PUT", "DELETE");
                if (method.equals("PUT")) json(exchange, 200, inventory.updateUser(token, id, body(exchange)));
                else {
                    inventory.deleteUser(token, id);
                    empty(exchange);
                }
            }
            case "images" -> {
                allow(exchange, method, "GET");
                byte[] bytes = inventory.readImage(token, id);
                send(exchange, 200, "image/png", bytes);
            }
            default -> throw ApiError.missing();
        }
    }

    private static UUID resourceId(String value) {
        try {
            UUID id = UUID.fromString(value);
            if (id.toString().equals(value)) return id;
        } catch (IllegalArgumentException invalid) {
            throw ApiError.missing();
        }
        throw ApiError.missing();
    }

    private static void allow(HttpExchange exchange, String method, String... allowed) {
        if (List.of(allowed).contains(method)) return;
        exchange.getResponseHeaders().set("Allow", String.join(", ", allowed));
        throw new ApiError(405, "METHOD_NOT_ALLOWED", "This action is not available for that URL.");
    }

    private static JsonNode body(HttpExchange exchange) throws IOException {
        String media = exchange.getRequestHeaders().getFirst("Content-Type");
        if (media == null || !media.split(";", 2)[0].trim().equalsIgnoreCase("application/json")) {
            throw new ApiError(415, "UNSUPPORTED_MEDIA_TYPE", "Send an application/json request.");
        }
        byte[] bytes = exchange.getRequestBody().readNBytes(8193);
        if (bytes.length > 8192) throw new ApiError(413, "PAYLOAD_TOO_LARGE", "The JSON body is too large.");
        try {
            JsonNode value = JSON.readTree(bytes);
            if (value != null && value.isObject()) return value;
        } catch (IOException invalid) {
            throw ApiError.invalid("Send a valid JSON object.");
        }
        throw ApiError.invalid("Send a JSON object.");
    }

    private static String token(HttpExchange exchange) {
        for (String header : exchange.getRequestHeaders().getOrDefault("Cookie", List.of())) {
            for (String part : header.split(";")) {
                String cookie = part.strip();
                if (cookie.startsWith(COOKIE_NAME + "=")) return cookie.substring(COOKIE_NAME.length() + 1);
            }
        }
        return null;
    }

    private static void session(HttpExchange exchange, int status, InventoryStore.Session session) throws IOException {
        exchange.getResponseHeaders().set("Set-Cookie", COOKIE_NAME + "=" + session.token() + COOKIE_ATTRIBUTES + "43200");
        json(exchange, status, session.user());
    }

    private static void sqlError(HttpExchange exchange, SQLException error) throws IOException {
        if ("23505".equals(error.getSQLState()) && error instanceof PSQLException postgres && postgres.getServerErrorMessage() != null) {
            String constraint = postgres.getServerErrorMessage().getConstraint();
            if ("products_sku_key".equals(constraint)) {
                problem(exchange, 409, "DUPLICATE_SKU", "There is already a product with that SKU.");
                return;
            }
            if ("accounts_username_key".equals(constraint) || "accounts_email_key".equals(constraint)) {
                problem(exchange, 409, "ACCOUNT_EXISTS", "That username or email is already in use.");
                return;
            }
        }
        System.err.println("Inventory database request failed. SQL state: " + error.getSQLState());
        problem(exchange, 500, "INTERNAL_ERROR", "The inventory request could not be completed.");
    }

    private static void problem(HttpExchange exchange, int status, String code, String message) throws IOException {
        json(exchange, status, Map.of("error", Map.of("code", code, "message", message)));
    }

    private static void json(HttpExchange exchange, int status, Object result) throws IOException {
        send(exchange, status, "application/json; charset=utf-8", JSON.writeValueAsBytes(result));
    }

    private static void send(HttpExchange exchange, int status, String type, byte[] body) throws IOException {
        exchange.getResponseHeaders().set("Content-Type", type);
        exchange.sendResponseHeaders(status, body.length);
        exchange.getResponseBody().write(body);
    }

    private static void empty(HttpExchange exchange) throws IOException {
        exchange.sendResponseHeaders(204, -1);
    }
}
