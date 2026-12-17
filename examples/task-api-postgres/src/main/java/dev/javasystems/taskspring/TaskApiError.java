package dev.javasystems.taskspring;

import org.springframework.http.HttpStatus;

final class TaskApiError extends RuntimeException {
    final HttpStatus status;
    final String code;

    TaskApiError(HttpStatus status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }

    static TaskApiError invalidJson() {
        return new TaskApiError(HttpStatus.BAD_REQUEST, "INVALID_JSON", "Send a valid JSON object.");
    }
}
