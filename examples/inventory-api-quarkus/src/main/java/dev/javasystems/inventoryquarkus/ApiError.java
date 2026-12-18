package dev.javasystems.inventoryquarkus;

final class ApiError extends RuntimeException {
    final int status;
    final String code;

    ApiError(int status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }

    static ApiError invalid(String message) {
        return new ApiError(400, "INVALID_INPUT", message);
    }

    static ApiError missing() {
        return new ApiError(404, "NOT_FOUND", "That item no longer exists.");
    }

    static ApiError forbidden(String message) {
        return new ApiError(403, "FORBIDDEN", message);
    }

    static ApiError tooLarge() {
        return new ApiError(413, "IMAGE_TOO_LARGE", "Choose an image up to 1 MiB.");
    }
}
