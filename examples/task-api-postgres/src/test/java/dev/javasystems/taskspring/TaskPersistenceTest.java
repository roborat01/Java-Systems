package dev.javasystems.taskspring;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.security.SecureRandom;
import java.time.Duration;
import java.util.Base64;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@EnabledIfEnvironmentVariable(named = "TASK_DATABASE_URL", matches = ".+")
class TaskPersistenceTest {
    @LocalServerPort
    int port;

    @Autowired
    JdbcTemplate jdbc;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JsonMapper json;

    private final HttpClient client = HttpClient.newHttpClient();
    private final String suffix = UUID.randomUUID().toString().substring(0, 8);
    private final String alice = "alice-" + suffix;
    private final String bob = "bob-" + suffix;
    private final String password = UUID.randomUUID().toString();

    @DynamicPropertySource
    static void signingKey(DynamicPropertyRegistry registry) {
        byte[] bytes = new byte[32];
        new SecureRandom().nextBytes(bytes);
        registry.add("task.jwt-secret", () -> Base64.getEncoder().encodeToString(bytes));
    }

    @BeforeEach
    void createAccounts() {
        String hash = encoder.encode(password);
        jdbc.update("INSERT INTO accounts (username, password_hash) VALUES (?, ?), (?, ?)",
                alice, hash, bob, hash);
    }

    @AfterEach
    void removeAccounts() {
        try {
            jdbc.update("DELETE FROM tasks WHERE owner_username IN (?, ?)", alice, bob);
            jdbc.update("DELETE FROM accounts WHERE username IN (?, ?)", alice, bob);
        } finally {
            client.close();
        }
    }

    @Test
    void writesRealRowsAndEnforcesOwnership() throws Exception {
        String aliceToken = login(alice);
        String bobToken = login(bob);

        var created = request("POST", "/api/tasks", aliceToken, Map.of("title", "  Read about transactions  "));
        assertEquals(201, created.statusCode(), created.body());
        JsonNode task = json.readTree(created.body());
        int id = task.path("id").intValue();
        assertEquals("Read about transactions", task.path("title").stringValue());
        assertEquals(alice, jdbc.queryForObject("SELECT owner_username FROM tasks WHERE id = ?", String.class, id));

        assertEquals("[]", request("GET", "/api/tasks", bobToken, null).body());
        var forbiddenTask = request("PATCH", "/api/tasks/" + id, bobToken, Map.of("complete", true));
        assertEquals(404, forbiddenTask.statusCode(), forbiddenTask.body());
        assertEquals("TASK_NOT_FOUND", json.readTree(forbiddenTask.body()).path("error").path("code").stringValue());

        var completed = request("PATCH", "/api/tasks/" + id, aliceToken, Map.of("complete", true));
        assertEquals(200, completed.statusCode(), completed.body());
        assertTrue(json.readTree(completed.body()).path("complete").booleanValue());
        assertEquals(Boolean.TRUE, jdbc.queryForObject("SELECT complete FROM tasks WHERE id = ?", Boolean.class, id));
        assertEquals(completed.body(), request("PATCH", "/api/tasks/" + id, aliceToken, Map.of("complete", true)).body());

        var list = request("GET", "/api/tasks", aliceToken, null);
        assertEquals(200, list.statusCode(), list.body());
        assertEquals(json.readTree(completed.body()), json.readTree(list.body()).get(0));
    }

    @Test
    void keepsHealthPublicAndRejectsMissingOrInvalidCredentials() throws Exception {
        var health = request("GET", "/actuator/health", null, null);
        assertEquals(200, health.statusCode(), health.body());
        assertEquals("UP", json.readTree(health.body()).path("status").stringValue());

        var unauthenticated = request("GET", "/api/tasks", null, null);
        assertEquals(401, unauthenticated.statusCode(), unauthenticated.body());
        assertEquals("SIGN_IN_REQUIRED", json.readTree(unauthenticated.body()).path("error").path("code").stringValue());
        UUID.fromString(unauthenticated.headers().firstValue("X-Request-Id").orElseThrow());
        assertEquals(401, request("GET", "/api/tasks", "invalid-token", null).statusCode());

        var wrongPassword = request("POST", "/api/auth/login", null, Map.of("username", alice, "password", "wrong"));
        var wrongUsername = request("POST", "/api/auth/login", null, Map.of("username", "missing", "password", "wrong"));
        assertEquals(401, wrongPassword.statusCode(), wrongPassword.body());
        assertEquals(wrongPassword.body(), wrongUsername.body());
    }

    private String login(String username) throws Exception {
        var response = request("POST", "/api/auth/login", null, Map.of("username", username, "password", password));
        assertEquals(200, response.statusCode(), response.body());
        assertTrue(response.headers().firstValue("Cache-Control").orElseThrow().contains("no-store"));
        return json.readTree(response.body()).path("accessToken").stringValue();
    }

    private HttpResponse<String> request(String method, String path, String token, Object body) throws Exception {
        var builder = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
                .timeout(Duration.ofSeconds(10));
        if (token != null) {
            builder.header("Authorization", "Bearer " + token);
        }
        var publisher = HttpRequest.BodyPublishers.noBody();
        if (body != null) {
            builder.header("Content-Type", "application/json");
            publisher = HttpRequest.BodyPublishers.ofString(json.writeValueAsString(body));
        }
        return client.send(builder.method(method, publisher).build(), HttpResponse.BodyHandlers.ofString());
    }
}
