package dev.javasystems.taskspring;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;

import java.util.List;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/tasks")
final class TaskController {
    private static final Pattern TITLE_EDGE_WHITESPACE = Pattern.compile("^[ \\t\\r\\n]+|[ \\t\\r\\n]+\\z");
    private final TaskService tasks;

    TaskController(TaskService tasks) {
        this.tasks = tasks;
    }

    @GetMapping
    List<Task> list(@AuthenticationPrincipal Jwt user) {
        return tasks.list(user.getSubject());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Task add(@AuthenticationPrincipal Jwt user, @RequestBody JsonNode body) {
        JsonNode titleNode = object(body).path("title");
        String title = titleNode.isString()
                ? TITLE_EDGE_WHITESPACE.matcher(titleNode.stringValue()).replaceAll("")
                : "";
        if (title.isEmpty()) {
            throw new TaskApiError(HttpStatus.BAD_REQUEST, "INVALID_TITLE", "A task title is required.");
        }
        return tasks.add(user.getSubject(), title);
    }

    @PatchMapping("/{id}")
    Task complete(@AuthenticationPrincipal Jwt user, @RequestAttribute(TaskRequestChecks.TASK_ID) int id,
                  @RequestBody JsonNode body) {
        JsonNode complete = object(body).path("complete");
        if (!complete.isBoolean() || !complete.booleanValue()) {
            throw new TaskApiError(HttpStatus.BAD_REQUEST, "INVALID_COMPLETE", "Set complete to true.");
        }
        return tasks.complete(user.getSubject(), id);
    }

    private static JsonNode object(JsonNode body) {
        if (!body.isObject()) {
            throw TaskApiError.invalidJson();
        }
        return body;
    }
}
