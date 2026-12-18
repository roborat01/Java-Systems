package dev.javasystems.inventoryspring;

import jakarta.servlet.ServletException;
import java.io.IOException;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.servlet.NoHandlerFoundException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

@RestControllerAdvice
class InventoryErrors {
    public record Detail(String code, String message) {}
    public record Body(Detail error) {}

    static Body body(String code, String message) {
        return new Body(new Detail(code, message));
    }

    @ExceptionHandler(ApiError.class)
    ResponseEntity<Body> problem(ApiError error) {
        return ResponseEntity.status(error.status).body(body(error.code, error.getMessage()));
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    ResponseEntity<Body> tooLarge() {
        return problem(ApiError.tooLarge());
    }

    @ExceptionHandler({MultipartException.class, ServletException.class})
    ResponseEntity<Body> malformedForm() {
        return problem(ApiError.invalid("The multipart form could not be read."));
    }

    @ExceptionHandler({MethodArgumentTypeMismatchException.class, NoHandlerFoundException.class, NoResourceFoundException.class})
    ResponseEntity<Body> missing() {
        return problem(ApiError.missing());
    }

    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    ResponseEntity<Body> unsupported() {
        return problem(new ApiError(415, "UNSUPPORTED_MEDIA_TYPE", "Send the expected request content type."));
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    ResponseEntity<Body> method(HttpRequestMethodNotSupportedException error) {
        return ResponseEntity.status(405).header(HttpHeaders.ALLOW, error.getHeaders().getFirst(HttpHeaders.ALLOW))
                .body(body("METHOD_NOT_ALLOWED", "This action is not available for that URL."));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<Body> constraint(DataIntegrityViolationException error) {
        for (Throwable cause = error; cause != null; cause = cause.getCause()) {
            if (cause instanceof ConstraintViolationException violation) {
                String name = violation.getConstraintName();
                if ("products_sku_key".equals(name)) {
                    return problem(new ApiError(409, "DUPLICATE_SKU", "There is already a product with that SKU."));
                }
                if ("accounts_username_key".equals(name) || "accounts_email_key".equals(name)) {
                    return problem(new ApiError(409, "ACCOUNT_EXISTS", "That username or email is already in use."));
                }
            }
        }
        return internal(error);
    }

    @ExceptionHandler(IOException.class)
    ResponseEntity<Body> internal(Exception error) {
        System.err.println("Inventory request failed: " + error.getClass().getSimpleName());
        return problem(new ApiError(500, "INTERNAL_ERROR", "The inventory request could not be completed."));
    }
}
