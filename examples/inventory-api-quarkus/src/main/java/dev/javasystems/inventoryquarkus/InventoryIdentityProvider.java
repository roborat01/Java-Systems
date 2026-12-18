package dev.javasystems.inventoryquarkus;

import io.quarkus.security.identity.AuthenticationRequestContext;
import io.quarkus.security.identity.IdentityProvider;
import io.quarkus.security.identity.SecurityIdentity;
import io.quarkus.security.runtime.QuarkusSecurityIdentity;
import io.smallrye.mutiny.Uni;
import jakarta.enterprise.context.ApplicationScoped;

@ApplicationScoped
class InventoryIdentityProvider implements IdentityProvider<InventoryAuthentication.SessionRequest> {
    private final InventoryService inventory;

    InventoryIdentityProvider(InventoryService inventory) {
        this.inventory = inventory;
    }

    @Override
    public Class<InventoryAuthentication.SessionRequest> getRequestType() {
        return InventoryAuthentication.SessionRequest.class;
    }

    @Override
    public Uni<SecurityIdentity> authenticate(InventoryAuthentication.SessionRequest request, AuthenticationRequestContext context) {
        return context.runBlocking(() -> {
            var viewer = inventory.authenticate(request.token);
            if (viewer == null) return null;
            return QuarkusSecurityIdentity.builder()
                    .setPrincipal(() -> viewer.id().toString())
                    .addRole(viewer.role())
                    .addAttribute("inventory-viewer", viewer)
                    .build();
        });
    }
}
