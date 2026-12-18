package dev.javasystems.inventoryspring;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

record MultipartForm(Map<String, String> fields, byte[] image, boolean removeImage) {
    private static final int MAX_IMAGE = 1024 * 1024;
    private static final int MAX_FIELD = 4096;

    static MultipartForm read(HttpServletRequest request) throws IOException, ServletException {
        var fields = new HashMap<String, String>();
        byte[] image = null;
        var parts = request.getParts();
        if (parts.size() > 8) throw ApiError.invalid("The form contains too many parts.");

        for (var part : parts) {
            String name = part.getName();
            try (var input = part.getInputStream()) {
                if (part.getSubmittedFileName() == null) {
                    byte[] bytes = input.readNBytes(MAX_FIELD + 1);
                    if (bytes.length > MAX_FIELD || fields.putIfAbsent(name, new String(bytes, StandardCharsets.UTF_8)) != null) {
                        throw ApiError.invalid("Invalid or duplicate form field.");
                    }
                } else {
                    if (!"image".equals(name) || image != null) throw ApiError.invalid("Choose one image.");
                    image = input.readNBytes(MAX_IMAGE + 1);
                    if (image.length > MAX_IMAGE) throw ApiError.tooLarge();
                }
            }
        }
        String remove = fields.get("removeImage");
        if (remove != null && (!remove.equals("true") || image != null)) {
            throw ApiError.invalid("Send either an image or removeImage=true.");
        }
        return new MultipartForm(fields, image, remove != null);
    }
}
