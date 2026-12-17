package dev.javasystems.taskapi;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;

import java.io.IOException;
import java.util.Set;
import java.util.regex.Pattern;

final class TaskHandler implements HttpHandler {
    private static final String TASKS_PATH = "/api/tasks";
    private static final String TASK_PREFIX = TASKS_PATH + "/";
    private static final String JSON = "application/json";
    private static final Pattern TITLE_EDGE_WHITESPACE = Pattern.compile("^[ \\t\\r\\n]+|[ \\t\\r\\n]+\\z");
    private static final Pattern DECIMAL_ID = Pattern.compile("[0-9]+");
    private static final Set<String> ALLOWED_ORIGINS = Set.of(
            "http://localhost:5174", "http://127.0.0.1:5174",
            "http://localhost:4174", "http://127.0.0.1:4174");

    private final ObjectMapper json = new ObjectMapper().enable(DeserializationFeature.FAIL_ON_TRAILING_TOKENS);
    private final TaskStore tasks;

    TaskHandler(TaskStore tasks) {
        this.tasks = tasks;
    }

    @Override
    public void handle(HttpExchange exchange) throws IOException {
        try (exchange) {
            addCorsHeaders(exchange);
            try {
                route(exchange);
            } catch (RequestError error) {
                sendJson(exchange, error.status, new ErrorResponse(new ErrorDetail(error.code, error.getMessage())));
            }
        }
    }

    private void route(HttpExchange exchange) throws IOException {
        String path = exchange.getRequestURI().getPath();
        String method = exchange.getRequestMethod();

        if (TASKS_PATH.equals(path)) {
            switch (method) {
                case "GET" -> sendJson(exchange, 200, tasks.list());
                case "POST" -> addTask(exchange);
                case "OPTIONS" -> exchange.sendResponseHeaders(204, -1);
                default -> methodNotAllowed(exchange, "GET, POST, OPTIONS");
            }
            return;
        }

        if (path.startsWith(TASK_PREFIX)) {
            String segment = path.substring(TASK_PREFIX.length());
            if (!segment.isEmpty() && !segment.contains("/")) {
                switch (method) {
                    case "PATCH" -> completeTask(exchange, segment);
                    case "OPTIONS" -> exchange.sendResponseHeaders(204, -1);
                    default -> methodNotAllowed(exchange, "PATCH, OPTIONS");
                }
                return;
            }
        }

        throw new RequestError(404, "ROUTE_NOT_FOUND", "Route not found.");
    }

    private void addTask(HttpExchange exchange) throws IOException {
        JsonNode titleNode = readJsonObject(exchange).path("title");
        String title = titleNode.isTextual()
                ? TITLE_EDGE_WHITESPACE.matcher(titleNode.textValue()).replaceAll("")
                : "";
        if (title.isEmpty()) {
            throw new RequestError(400, "INVALID_TITLE", "A task title is required.");
        }
        sendJson(exchange, 201, tasks.add(title));
    }

    private void completeTask(HttpExchange exchange, String segment) throws IOException {
        int id = readId(segment);
        JsonNode complete = readJsonObject(exchange).path("complete");
        if (!complete.isBoolean() || !complete.booleanValue()) {
            throw new RequestError(400, "INVALID_COMPLETE", "Set complete to true.");
        }

        Task task = tasks.complete(id)
                .orElseThrow(() -> new RequestError(404, "TASK_NOT_FOUND", "Task not found."));
        sendJson(exchange, 200, task);
    }

    private JsonNode readJsonObject(HttpExchange exchange) throws IOException {
        String contentType = exchange.getRequestHeaders().getFirst("Content-Type");
        if (contentType == null || !JSON.equalsIgnoreCase(contentType.split(";", 2)[0].strip())) {
            throw new RequestError(415, "UNSUPPORTED_MEDIA_TYPE", "Use Content-Type: application/json.");
        }

        try {
            JsonNode body = json.readTree(exchange.getRequestBody());
            if (body != null && body.isObject()) {
                return body;
            }
        } catch (JsonProcessingException malformed) {
            throw invalidJson();
        }
        throw invalidJson();
    }

    private static RequestError invalidJson() {
        return new RequestError(400, "INVALID_JSON", "Send a valid JSON object.");
    }

    private static int readId(String segment) {
        if (DECIMAL_ID.matcher(segment).matches()) {
            try {
                int id = Integer.parseInt(segment);
                if (id > 0) {
                    return id;
                }
            } catch (NumberFormatException outOfRange) {
                // Use the same response for overflow and any other invalid ID.
            }
        }
        throw new RequestError(400, "INVALID_ID", "Use a positive 32-bit integer task ID.");
    }

    private static void methodNotAllowed(HttpExchange exchange, String allowed) {
        exchange.getResponseHeaders().set("Allow", allowed);
        throw new RequestError(405, "METHOD_NOT_ALLOWED", "This method is not allowed for the route.");
    }

    private static void addCorsHeaders(HttpExchange exchange) {
        String origin = exchange.getRequestHeaders().getFirst("Origin");
        var headers = exchange.getResponseHeaders();
        headers.set("Vary", "Origin");
        if (origin != null && ALLOWED_ORIGINS.contains(origin)) {
            headers.set("Access-Control-Allow-Origin", origin);
            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                headers.set("Access-Control-Allow-Methods", "GET, POST, PATCH");
                headers.set("Access-Control-Allow-Headers", "Content-Type");
            }
        }
    }

    private void sendJson(HttpExchange exchange, int status, Object body) throws IOException {
        exchange.getResponseHeaders().set("Content-Type", JSON);
        if ("HEAD".equals(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(status, -1);
            return;
        }

        byte[] bytes = json.writeValueAsBytes(body);
        exchange.sendResponseHeaders(status, bytes.length);
        exchange.getResponseBody().write(bytes);
    }

    private record ErrorResponse(ErrorDetail error) {
    }

    private record ErrorDetail(String code, String message) {
    }

    private static final class RequestError extends RuntimeException {
        private final int status;
        private final String code;

        private RequestError(int status, String code, String message) {
            super(message);
            this.status = status;
            this.code = code;
        }
    }
}
