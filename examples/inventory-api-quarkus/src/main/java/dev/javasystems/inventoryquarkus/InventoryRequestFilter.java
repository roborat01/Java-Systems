package dev.javasystems.inventoryquarkus;

import jakarta.ws.rs.HttpMethod;
import jakarta.ws.rs.container.ContainerRequestContext;
import jakarta.ws.rs.container.ContainerRequestFilter;
import jakarta.ws.rs.container.ContainerResponseContext;
import jakarta.ws.rs.container.ContainerResponseFilter;
import jakarta.ws.rs.container.PreMatching;
import jakarta.ws.rs.ext.Provider;
import org.eclipse.microprofile.config.inject.ConfigProperty;

@Provider
@PreMatching
class InventoryRequestFilter implements ContainerRequestFilter, ContainerResponseFilter {
    private final String origin;

    InventoryRequestFilter(@ConfigProperty(name = "inventory.origin") String origin) {
        this.origin = origin;
    }

    @Override
    public void filter(ContainerRequestContext request) {
        String method = request.getMethod();
        if (!HttpMethod.GET.equals(method) && !HttpMethod.HEAD.equals(method)
                && !origin.equals(request.getHeaderString("Origin"))) {
            request.abortWith(InventoryErrors.response(403, "FORBIDDEN", "Use the configured inventory frontend origin."));
        }
    }

    @Override
    public void filter(ContainerRequestContext request, ContainerResponseContext response) {
        response.getHeaders().putSingle("Cache-Control", "no-store");
        response.getHeaders().putSingle("X-Content-Type-Options", "nosniff");
    }
}
