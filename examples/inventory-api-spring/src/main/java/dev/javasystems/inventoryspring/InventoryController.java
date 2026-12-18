package dev.javasystems.inventoryspring;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.net.URI;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@RestController
@RequestMapping("/api")
class InventoryController {
    private final InventoryService inventory;
    private final JsonMapper json;

    InventoryController(InventoryService inventory, JsonMapper json) {
        this.inventory = inventory;
        this.json = json;
    }

    @GetMapping("/health")
    Map<String, String> health() {
        return Map.of("status", "UP");
    }

    @GetMapping("/session")
    InventoryService.UserView currentUser(@AuthenticationPrincipal InventoryService.Viewer viewer) {
        return inventory.profile(viewer);
    }

    @PostMapping(path = "/session", consumes = MediaType.APPLICATION_JSON_VALUE)
    ResponseEntity<InventoryService.UserView> signIn(HttpServletRequest request) throws IOException {
        return session(200, inventory.signIn(body(request), InventorySecurity.token(request)));
    }

    @PostMapping(path = "/signup", consumes = MediaType.APPLICATION_JSON_VALUE)
    ResponseEntity<InventoryService.UserView> signUp(HttpServletRequest request) throws IOException {
        return session(201, inventory.signUp(body(request), InventorySecurity.token(request)));
    }

    @DeleteMapping("/session")
    ResponseEntity<Void> signOut(HttpServletRequest request) {
        inventory.signOut(InventorySecurity.token(request));
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, cookie("", Duration.ZERO)).build();
    }

    @PutMapping(path = "/profile", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    InventoryService.UserView updateProfile(@AuthenticationPrincipal InventoryService.Viewer viewer, HttpServletRequest request)
            throws IOException, ServletException {
        return inventory.updateProfile(viewer, MultipartForm.read(request));
    }

    @GetMapping("/products")
    List<InventoryService.ProductView> listProducts() {
        return inventory.listProducts();
    }

    @GetMapping("/products/{id}")
    InventoryService.ProductView product(@PathVariable UUID id) {
        return inventory.product(id);
    }

    @PostMapping(path = "/products", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    ResponseEntity<InventoryService.ProductView> createProduct(HttpServletRequest request)
            throws IOException, ServletException {
        var product = inventory.createProduct(MultipartForm.read(request));
        return ResponseEntity.created(URI.create("/api/products/" + product.id())).body(product);
    }

    @PutMapping(path = "/products/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    InventoryService.ProductView updateProduct(@PathVariable UUID id, HttpServletRequest request)
            throws IOException, ServletException {
        return inventory.updateProduct(id, MultipartForm.read(request));
    }

    @DeleteMapping("/products/{id}")
    ResponseEntity<Void> deleteProduct(@PathVariable UUID id) {
        inventory.deleteProduct(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/users")
    List<InventoryService.UserView> listUsers() {
        return inventory.listUsers();
    }

    @PostMapping(path = "/users", consumes = MediaType.APPLICATION_JSON_VALUE)
    ResponseEntity<InventoryService.UserView> createUser(HttpServletRequest request) throws IOException {
        return ResponseEntity.status(201).body(inventory.createUser(body(request)));
    }

    @PutMapping(path = "/users/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    InventoryService.UserView updateUser(@AuthenticationPrincipal InventoryService.Viewer viewer,
                                         @PathVariable UUID id, HttpServletRequest request) throws IOException {
        return inventory.updateUser(viewer, id, body(request));
    }

    @DeleteMapping("/users/{id}")
    ResponseEntity<Void> deleteUser(@AuthenticationPrincipal InventoryService.Viewer viewer, @PathVariable UUID id) {
        inventory.deleteUser(viewer, id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping(path = "/images/{id}", produces = MediaType.IMAGE_PNG_VALUE)
    byte[] image(@PathVariable UUID id) throws IOException {
        return inventory.image(id);
    }

    private JsonNode body(HttpServletRequest request) throws IOException {
        byte[] bytes = request.getInputStream().readNBytes(8193);
        if (bytes.length > 8192) throw new ApiError(413, "PAYLOAD_TOO_LARGE", "The JSON body is too large.");
        try {
            JsonNode value = json.readTree(bytes);
            if (value != null && value.isObject()) return value;
        } catch (JacksonException invalid) {
            throw ApiError.invalid("Send a valid JSON object.");
        }
        throw ApiError.invalid("Send a JSON object.");
    }

    private static ResponseEntity<InventoryService.UserView> session(int status, InventoryService.Login login) {
        return ResponseEntity.status(status)
                .header(HttpHeaders.SET_COOKIE, cookie(login.token(), InventoryService.SESSION_LIFETIME))
                .body(login.user());
    }

    private static String cookie(String token, Duration age) {
        return ResponseCookie.from(InventorySecurity.COOKIE, token)
                .path("/api").httpOnly(true).sameSite("Strict").maxAge(age).build().toString();
    }
}
