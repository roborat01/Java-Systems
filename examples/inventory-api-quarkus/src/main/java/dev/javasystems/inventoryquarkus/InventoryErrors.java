package dev.javasystems.inventoryquarkus;

import io.quarkus.security.AuthenticationFailedException;
import io.quarkus.security.ForbiddenException;
import io.quarkus.security.UnauthorizedException;
import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.hibernate.exception.ConstraintViolationException;
import org.jboss.resteasy.reactive.server.ServerExceptionMapper;

class InventoryErrors {
    public record Detail(String code, String message) {}
    public record Body(Detail error) {}

    static Response response(int status, String code, String message) {
        return Response.status(status).type(MediaType.APPLICATION_JSON_TYPE)
                .entity(new Body(new Detail(code, message))).build();
    }

    @ServerExceptionMapper
    Response problem(ApiError error) {
        return response(error.status, error.code, error.getMessage());
    }

    @ServerExceptionMapper
    Response unauthorized(UnauthorizedException ignored) {
        return signInRequired();
    }

    @ServerExceptionMapper
    Response authenticationFailed(AuthenticationFailedException ignored) {
        return signInRequired();
    }

    private static Response signInRequired() {
        return response(401, "SIGN_IN_REQUIRED", "Sign in to continue.");
    }

    @ServerExceptionMapper
    Response forbidden(ForbiddenException ignored) {
        return response(403, "FORBIDDEN", "This account cannot perform the requested action.");
    }

    @ServerExceptionMapper
    Response httpError(WebApplicationException error) {
        int status = error.getResponse().getStatus();
        return switch (status) {
            case 400 -> problem(ApiError.invalid("The request could not be read."));
            case 404 -> problem(ApiError.missing());
            case 405 -> Response.fromResponse(error.getResponse()).type(MediaType.APPLICATION_JSON_TYPE)
                    .entity(new Body(new Detail("METHOD_NOT_ALLOWED", "This action is not available for that URL."))).build();
            case 413 -> problem(ApiError.tooLarge());
            case 415 -> response(415, "UNSUPPORTED_MEDIA_TYPE", "Send the expected request content type.");
            default -> error.getResponse();
        };
    }

    @ServerExceptionMapper
    Response unexpected(Exception error) {
        for (Throwable cause = error; cause != null; cause = cause.getCause()) {
            if (cause instanceof ConstraintViolationException violation && "23505".equals(violation.getSQLState())) {
                String name = violation.getConstraintName();
                if ("products_sku_key".equals(name)) {
                    return response(409, "DUPLICATE_SKU", "There is already a product with that SKU.");
                }
                if ("accounts_username_key".equals(name) || "accounts_email_key".equals(name)) {
                    return response(409, "ACCOUNT_EXISTS", "That username or email is already in use.");
                }
            }
        }
        System.err.println("Inventory request failed: " + error.getClass().getSimpleName());
        return response(500, "INTERNAL_ERROR", "The inventory request could not be completed.");
    }
}
