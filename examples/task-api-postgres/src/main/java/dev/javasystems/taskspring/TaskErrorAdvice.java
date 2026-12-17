package dev.javasystems.taskspring;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.NoHandlerFoundException;

@RestControllerAdvice
final class TaskErrorAdvice {
    @ExceptionHandler(TaskApiError.class)
    ResponseEntity<ErrorResponse> taskError(TaskApiError error) {
        return ResponseEntity.status(error.status).contentType(MediaType.APPLICATION_JSON)
                .body(details(error.code, error.getMessage()));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    ResponseEntity<ErrorResponse> invalidJson() {
        return taskError(TaskApiError.invalidJson());
    }

    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    ResponseEntity<ErrorResponse> unsupportedMediaType() {
        return taskError(new TaskApiError(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "UNSUPPORTED_MEDIA_TYPE",
                "Use Content-Type: application/json."));
    }

    @ExceptionHandler(NoHandlerFoundException.class)
    ResponseEntity<ErrorResponse> routeNotFound() {
        return taskError(new TaskApiError(HttpStatus.NOT_FOUND, "ROUTE_NOT_FOUND", "Route not found."));
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    ResponseEntity<ErrorResponse> methodNotAllowed(HttpRequestMethodNotSupportedException error) {
        var supported = error.getSupportedHttpMethods();
        String allow = supported != null && supported.contains(HttpMethod.GET)
                ? "GET, POST, OPTIONS" : "PATCH, OPTIONS";
        return ResponseEntity.status(HttpStatus.METHOD_NOT_ALLOWED).contentType(MediaType.APPLICATION_JSON)
                .header(HttpHeaders.ALLOW, allow)
                .body(details("METHOD_NOT_ALLOWED", "This method is not allowed for the route."));
    }

    private static ErrorResponse details(String code, String message) {
        return new ErrorResponse(new ErrorDetail(code, message));
    }

    record ErrorResponse(ErrorDetail error) {
    }

    record ErrorDetail(String code, String message) {
    }
}
