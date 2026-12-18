package dev.javasystems.inventoryquarkus;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.quarkus.security.Authenticated;
import io.quarkus.security.identity.SecurityIdentity;
import io.smallrye.common.annotation.Blocking;
import jakarta.annotation.security.PermitAll;
import jakarta.annotation.security.RolesAllowed;
import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.CookieParam;
import jakarta.ws.rs.DELETE;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.PUT;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.jboss.resteasy.reactive.server.multipart.MultipartFormDataInput;

@Path("/api")
@Produces(MediaType.APPLICATION_JSON)
@Authenticated
@Blocking
public class InventoryResource {
    private final InventoryService inventory;
    private final SecurityIdentity identity;
    private final ObjectMapper json;

    InventoryResource(InventoryService inventory, SecurityIdentity identity, ObjectMapper json) {
        this.inventory = inventory;
        this.identity = identity;
        this.json = json;
    }

    @GET
    @Path("/health")
    @PermitAll
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }

    @GET
    @Path("/session")
    public InventoryService.UserView currentUser() {
        return inventory.profile(viewer());
    }

    @POST
    @Path("/session")
    @Consumes(MediaType.APPLICATION_JSON)
    @PermitAll
    public Response signIn(@CookieParam(InventoryAuthentication.COOKIE) String token, InputStream input) throws IOException {
        return session(200, inventory.signIn(body(input), token));
    }

    @POST
    @Path("/signup")
    @Consumes(MediaType.APPLICATION_JSON)
    @PermitAll
    public Response signUp(@CookieParam(InventoryAuthentication.COOKIE) String token, InputStream input) throws IOException {
        return session(201, inventory.signUp(body(input), token));
    }

    @DELETE
    @Path("/session")
    @PermitAll
    public Response signOut(@CookieParam(InventoryAuthentication.COOKIE) String token) {
        inventory.signOut(token);
        return Response.noContent().header(HttpHeaders.SET_COOKIE, cookie("", 0)).build();
    }

    @PUT
    @Path("/profile")
    @Consumes(MediaType.MULTIPART_FORM_DATA)
    public InventoryService.UserView updateProfile(MultipartFormDataInput input) throws IOException {
        return inventory.updateProfile(viewer(), MultipartForm.read(input));
    }

    @GET
    @Path("/products")
    public List<InventoryService.ProductView> listProducts() {
        return inventory.listProducts();
    }

    @GET
    @Path("/products/{id}")
    public InventoryService.ProductView product(@PathParam("id") UUID id) {
        return inventory.product(id);
    }

    @POST
    @Path("/products")
    @Consumes(MediaType.MULTIPART_FORM_DATA)
    public Response createProduct(MultipartFormDataInput input) throws IOException {
        var product = inventory.createProduct(MultipartForm.read(input));
        return Response.created(URI.create("/api/products/" + product.id())).entity(product).build();
    }

    @PUT
    @Path("/products/{id}")
    @Consumes(MediaType.MULTIPART_FORM_DATA)
    public InventoryService.ProductView updateProduct(@PathParam("id") UUID id, MultipartFormDataInput input) throws IOException {
        return inventory.updateProduct(id, MultipartForm.read(input));
    }

    @DELETE
    @Path("/products/{id}")
    public Response deleteProduct(@PathParam("id") UUID id) {
        inventory.deleteProduct(id);
        return Response.noContent().build();
    }

    @GET
    @Path("/users")
    @RolesAllowed("admin")
    public List<InventoryService.UserView> listUsers() {
        return inventory.listUsers();
    }

    @POST
    @Path("/users")
    @Consumes(MediaType.APPLICATION_JSON)
    @RolesAllowed("admin")
    public Response createUser(InputStream input) throws IOException {
        return Response.status(201).entity(inventory.createUser(body(input))).build();
    }

    @PUT
    @Path("/users/{id}")
    @Consumes(MediaType.APPLICATION_JSON)
    @RolesAllowed("admin")
    public InventoryService.UserView updateUser(@PathParam("id") UUID id, InputStream input) throws IOException {
        return inventory.updateUser(viewer(), id, body(input));
    }

    @DELETE
    @Path("/users/{id}")
    @RolesAllowed("admin")
    public Response deleteUser(@PathParam("id") UUID id) {
        inventory.deleteUser(viewer(), id);
        return Response.noContent().build();
    }

    @GET
    @Path("/images/{id}")
    @Produces("image/png")
    public byte[] image(@PathParam("id") UUID id) throws IOException {
        return inventory.image(id);
    }

    private InventoryService.Viewer viewer() {
        return identity.getAttribute("inventory-viewer");
    }

    private JsonNode body(InputStream input) throws IOException {
        byte[] bytes = input.readNBytes(8193);
        if (bytes.length > 8192) throw new ApiError(413, "PAYLOAD_TOO_LARGE", "The JSON body is too large.");
        try {
            JsonNode value = json.reader()
                    .with(DeserializationFeature.FAIL_ON_TRAILING_TOKENS)
                    .with(JsonParser.Feature.STRICT_DUPLICATE_DETECTION)
                    .readTree(bytes);
            if (value != null && value.isObject()) return value;
        } catch (IOException invalid) {
            throw ApiError.invalid("Send a valid JSON object.");
        }
        throw ApiError.invalid("Send a JSON object.");
    }

    private static Response session(int status, InventoryService.Login login) {
        return Response.status(status)
                .header(HttpHeaders.SET_COOKIE, cookie(login.token(), InventoryService.SESSION_LIFETIME.toSeconds()))
                .entity(login.user()).build();
    }

    private static String cookie(String token, long maxAge) {
        return InventoryAuthentication.COOKIE + "=" + token + "; Path=/api; HttpOnly; SameSite=Strict; Max-Age=" + maxAge;
    }
}
