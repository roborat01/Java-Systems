package dev.javasystems.inventoryquarkus;

import com.fasterxml.jackson.databind.JsonNode;
import java.util.Locale;
import java.util.Map;

final class Input {
    record Profile(String name, String email) {}
    record ProductFields(String name, String sku, int quantity, String description) {}

    static String text(JsonNode json, String key) {
        JsonNode value = json.path(key);
        if (!value.isTextual()) throw ApiError.invalid("Enter a value for " + key + ".");
        return value.textValue();
    }

    static String username(String value) {
        String name = value.strip().toLowerCase(Locale.ROOT);
        if (!name.matches("[a-z0-9_-]{3,32}")) {
            throw ApiError.invalid("Use 3–32 letters, numbers, hyphens, or underscores for the username.");
        }
        return name;
    }

    static String password(JsonNode json) {
        String password = text(json, "password");
        if (password.length() < 8 || password.length() > 128) {
            throw ApiError.invalid("Use a password between 8 and 128 characters.");
        }
        return password;
    }

    static String role(JsonNode body) {
        String role = text(body, "role");
        if (!role.equals("admin") && !role.equals("user")) throw ApiError.invalid("Choose user or admin.");
        return role;
    }

    static Profile profile(String name, String email) {
        if (name == null || email == null) throw ApiError.invalid("Enter a name and email.");
        name = name.strip();
        email = email.strip().toLowerCase(Locale.ROOT);
        if (name.isEmpty() || name.length() > 80 || name.indexOf(0) >= 0) {
            throw ApiError.invalid("Enter a name of up to 80 characters.");
        }
        if (email.length() > 254 || email.indexOf(0) >= 0 || !email.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+")) {
            throw ApiError.invalid("Enter a valid email address.");
        }
        return new Profile(name, email);
    }

    static ProductFields product(Map<String, String> fields) {
        String name = fields.getOrDefault("name", "").strip();
        String sku = fields.getOrDefault("sku", "").strip().toUpperCase(Locale.ROOT);
        String description = fields.getOrDefault("description", "").strip();
        if (name.isEmpty() || name.length() > 100 || name.indexOf(0) >= 0) {
            throw ApiError.invalid("Enter a product name of up to 100 characters.");
        }
        if (!sku.matches("[A-Z0-9][A-Z0-9._-]{0,31}")) {
            throw ApiError.invalid("Enter an SKU of up to 32 letters, numbers, dots, hyphens, or underscores.");
        }
        if (description.length() > 500 || description.indexOf(0) >= 0) {
            throw ApiError.invalid("Enter a description of up to 500 characters.");
        }
        String units = fields.getOrDefault("quantity", "");
        if (!units.matches("[0-9]{1,7}") || Integer.parseInt(units) > 1_000_000) {
            throw ApiError.invalid("Enter a whole quantity between 0 and 1,000,000.");
        }
        return new ProductFields(name, sku, Integer.parseInt(units), description);
    }
}
