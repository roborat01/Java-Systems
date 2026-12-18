package dev.javasystems.inventory;

import com.sun.net.httpserver.HttpExchange;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.apache.commons.fileupload2.core.AbstractFileUpload;
import org.apache.commons.fileupload2.core.DiskFileItem;
import org.apache.commons.fileupload2.core.DiskFileItemFactory;
import org.apache.commons.fileupload2.core.FileItemInputIterator;
import org.apache.commons.fileupload2.core.FileUploadException;
import org.apache.commons.fileupload2.core.FileUploadSizeException;
import org.apache.commons.fileupload2.core.RequestContext;

final class Uploads extends AbstractFileUpload<HttpExchange, DiskFileItem, DiskFileItemFactory> {
    static final int MAX_IMAGE = 1024 * 1024;
    private static final int MAX_FIELD = 4096;

    record Form(Map<String, String> fields, byte[] image, boolean removeImage) {}

    private Uploads() {
        setMaxSize(MAX_IMAGE + 32 * 1024);
        setMaxFileSize(MAX_IMAGE);
        setMaxFileCount(8);
        setMaxPartHeaderSize(1024);
        setHeaderCharset(StandardCharsets.UTF_8);
    }

    static Form read(HttpExchange exchange) {
        var context = new ExchangeContext(exchange);
        String contentType = context.getContentType();
        if (contentType == null || !contentType.split(";", 2)[0].trim().equalsIgnoreCase("multipart/form-data")) {
            throw new ApiError(415, "UNSUPPORTED_MEDIA_TYPE", "Send a multipart form.");
        }
        var fields = new HashMap<String, String>();
        byte[] image = null;
        try {
            var items = new Uploads().getItemIterator(context);
            while (items.hasNext()) {
                var part = items.next();
                String name = part.getFieldName();
                try (InputStream body = part.getInputStream()) {
                    if (part.isFormField()) {
                        byte[] bytes = body.readNBytes(MAX_FIELD + 1);
                        if (bytes.length > MAX_FIELD || fields.putIfAbsent(name, new String(bytes, StandardCharsets.UTF_8)) != null) {
                            throw ApiError.invalid("Invalid or duplicate form field.");
                        }
                    } else {
                        if (!"image".equals(name) || image != null) throw ApiError.invalid("Choose one image.");
                        image = body.readNBytes(MAX_IMAGE + 1);
                        if (image.length > MAX_IMAGE) throw ApiError.tooLarge();
                    }
                }
            }
        } catch (FileUploadSizeException failure) {
            throw ApiError.tooLarge();
        } catch (IOException failure) {
            throw ApiError.invalid("The multipart form could not be read.");
        }
        String remove = fields.get("removeImage");
        if (remove != null && (!remove.equals("true") || image != null)) {
            throw ApiError.invalid("Send either an image or removeImage=true.");
        }
        return new Form(fields, image, remove != null);
    }

    @Override
    public FileItemInputIterator getItemIterator(HttpExchange exchange) throws FileUploadException, IOException {
        return super.getItemIterator(new ExchangeContext(exchange));
    }

    @Override
    public List<DiskFileItem> parseRequest(HttpExchange exchange) throws FileUploadException {
        return super.parseRequest(new ExchangeContext(exchange));
    }

    @Override
    public Map<String, List<DiskFileItem>> parseParameterMap(HttpExchange exchange) throws FileUploadException {
        return super.parseParameterMap(new ExchangeContext(exchange));
    }

    private record ExchangeContext(HttpExchange exchange) implements RequestContext {
        public String getCharacterEncoding() { return StandardCharsets.UTF_8.name(); }
        public long getContentLength() {
            String length = exchange.getRequestHeaders().getFirst("Content-Length");
            return length == null ? -1 : Long.parseLong(length);
        }
        public String getContentType() { return exchange.getRequestHeaders().getFirst("Content-Type"); }
        public InputStream getInputStream() { return exchange.getRequestBody(); }
        public boolean isMultipartRelated() {
            String type = getContentType();
            return type != null && type.toLowerCase(Locale.ROOT).startsWith("multipart/related");
        }
    }
}
