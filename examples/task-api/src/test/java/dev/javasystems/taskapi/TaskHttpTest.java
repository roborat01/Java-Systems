package dev.javasystems.taskapi;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class TaskHttpTest {
    private static final String TASKS = "/api/tasks";
    private static final ObjectMapper JSON = new ObjectMapper();

    private final HttpClient client = HttpClient.newHttpClient();
    private HttpServer server;
    private URI baseUrl;

    @BeforeEach
    void start() throws IOException {
        server = TaskServer.start(new InetSocketAddress("127.0.0.1", 0));
        baseUrl = URI.create("http://127.0.0.1:" + server.getAddress().getPort());
    }

    @AfterEach
    void stop() {
        server.stop(0);
        client.close();
    }

    @Test
    void listsCreatesAndCompletesTasks() throws Exception {
        var empty = send("GET", TASKS, null);
        assertEquals(200, empty.statusCode());
        assertEquals(JSON.readTree("[]"), body(empty));

        var created = send("POST", TASKS, "{\"title\":\" \\tReview Java ☕\\r\\n \",\"ignored\":1}");
        assertEquals(201, created.statusCode());
        assertEquals(JSON.readTree("""
                {"id":1,"title":"Review Java ☕","complete":false}
                """), body(created));

        assertEquals(201, send("POST", TASKS, "{\"title\":\"  Write a test  \"}").statusCode());
        var done = send("PATCH", TASKS + "/1", "{\"complete\":true}");
        assertEquals(200, done.statusCode());
        assertEquals(JSON.readTree("""
                {"id":1,"title":"Review Java ☕","complete":true}
                """), body(done));
        assertEquals(body(done), body(send("PATCH", TASKS + "/1", "{\"complete\":true}")));

        var list = send("GET", TASKS, null);
        assertEquals(200, list.statusCode());
        assertEquals(JSON.readTree("""
                [
                  {"id":2,"title":"Write a test","complete":false},
                  {"id":1,"title":"Review Java ☕","complete":true}
                ]
                """), body(list));
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "null", "[]", "{", "{} {}", "{\"title\":\"good\"} true"})
    void rejectsInvalidJson(String invalidBody) throws Exception {
        assertError(send("POST", TASKS, invalidBody), 400, "INVALID_JSON");
    }

    @ParameterizedTest
    @ValueSource(strings = {"{}", "{\"title\":null}", "{\"title\":3}", "{\"title\":\" \\r\\t\"}"})
    void rejectsInvalidTitles(String invalidBody) throws Exception {
        assertError(send("POST", TASKS, invalidBody), 400, "INVALID_TITLE");
    }

    @ParameterizedTest
    @ValueSource(strings = {"{}", "{\"complete\":null}", "{\"complete\":false}", "{\"complete\":\"true\"}"})
    void validatesCompletionBeforeLookingUpTask(String invalidBody) throws Exception {
        assertError(send("PATCH", TASKS + "/99", invalidBody), 400, "INVALID_COMPLETE");
    }

    @ParameterizedTest
    @ValueSource(strings = {"0", "2147483648", "-1", "+1", "abc"})
    void validatesIdBeforeReadingBody(String invalidId) throws Exception {
        assertError(send("PATCH", TASKS + "/" + invalidId, null), 400, "INVALID_ID");
    }

    @Test
    void returnsTaskNotFoundForAValidMissingId() throws Exception {
        assertError(send("PATCH", TASKS + "/99", "{\"complete\":true}"), 404, "TASK_NOT_FOUND");
    }

    @Test
    void rejectsMissingOrWrongMediaType() throws Exception {
        var missing = request(TASKS)
                .POST(HttpRequest.BodyPublishers.ofString("{\"title\":\"Read Java\"}")).build();
        var wrong = request(TASKS).header("Content-Type", "text/plain")
                .POST(HttpRequest.BodyPublishers.ofString("not JSON")).build();
        assertError(send(missing), 415, "UNSUPPORTED_MEDIA_TYPE");
        assertError(send(wrong), 415, "UNSUPPORTED_MEDIA_TYPE");
    }

    @Test
    void distinguishesMissingRoutesFromUnsupportedMethods() throws Exception {
        assertError(send("GET", TASKS + "-other", null), 404, "ROUTE_NOT_FOUND");
        var response = send("DELETE", TASKS, null);
        assertError(response, 405, "METHOD_NOT_ALLOWED");
        assertEquals("GET, POST, OPTIONS", response.headers().firstValue("Allow").orElseThrow());
    }

    @Test
    void handlesCorsPreflightAndIncludesOriginOnErrors() throws Exception {
        String origin = "http://localhost:5174";
        var preflight = request(TASKS + "/1")
                .header("Origin", origin)
                .header("Access-Control-Request-Method", "PATCH")
                .header("Access-Control-Request-Headers", "content-type")
                .method("OPTIONS", HttpRequest.BodyPublishers.noBody()).build();
        var allowed = send(preflight);
        assertEquals(204, allowed.statusCode());
        assertTrue(allowed.body().isEmpty());
        assertEquals(origin, allowed.headers().firstValue("Access-Control-Allow-Origin").orElseThrow());
        assertTrue(allowed.headers().firstValue("Access-Control-Allow-Methods").orElseThrow().contains("PATCH"));
        assertEquals("Content-Type", allowed.headers().firstValue("Access-Control-Allow-Headers").orElseThrow());

        var invalid = request(TASKS).header("Origin", origin).header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString("{}")).build();
        var error = send(invalid);
        assertError(error, 400, "INVALID_TITLE");
        assertEquals(origin, error.headers().firstValue("Access-Control-Allow-Origin").orElseThrow());
        assertEquals("Origin", error.headers().firstValue("Vary").orElseThrow());

        var foreign = request(TASKS).header("Origin", "http://localhost:9000").GET().build();
        assertTrue(send(foreign).headers().firstValue("Access-Control-Allow-Origin").isEmpty());
    }

    private HttpRequest.Builder request(String path) {
        return HttpRequest.newBuilder(baseUrl.resolve(path)).timeout(Duration.ofSeconds(5));
    }

    private HttpResponse<String> send(String method, String path, String payload) throws Exception {
        var request = request(path);
        var publisher = HttpRequest.BodyPublishers.noBody();
        if (payload != null) {
            request.header("Content-Type", "application/json; charset=UTF-8");
            publisher = HttpRequest.BodyPublishers.ofString(payload);
        }
        return send(request.method(method, publisher).build());
    }

    private HttpResponse<String> send(HttpRequest request) throws Exception {
        return client.send(request, HttpResponse.BodyHandlers.ofString());
    }

    private static JsonNode body(HttpResponse<String> response) throws IOException {
        assertEquals("application/json", response.headers().firstValue("Content-Type").orElseThrow());
        return JSON.readTree(response.body());
    }

    private static void assertError(HttpResponse<String> response, int status, String code) throws IOException {
        assertEquals(status, response.statusCode());
        JsonNode error = body(response).path("error");
        assertEquals(code, error.path("code").asText());
        assertTrue(error.path("message").isTextual());
    }
}
