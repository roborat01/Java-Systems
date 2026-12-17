package dev.javasystems.taskspring;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.HandlerMapping;
import org.springframework.web.servlet.config.annotation.ContentNegotiationConfigurer;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@Configuration(proxyBeanMethods = false)
class TaskRequestChecks implements WebMvcConfigurer, HandlerInterceptor {
    static final String TASK_ID = "taskId";

    private static final Pattern DECIMAL_ID = Pattern.compile("[0-9]+");

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(this).addPathPatterns("/api/tasks", "/api/tasks/*");
    }

    @Override
    public void configureContentNegotiation(ContentNegotiationConfigurer configurer) {
        configurer.ignoreAcceptHeader(true).defaultContentType(MediaType.APPLICATION_JSON);
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
            throws HttpRequestMethodNotSupportedException {
        switch (request.getMethod()) {
            case "HEAD" -> throw new HttpRequestMethodNotSupportedException("HEAD", List.of("GET", "POST"));
            case "PATCH" -> {
                // Run these checks before Spring reads the request body.
                Map<?, ?> variables = (Map<?, ?>) request.getAttribute(HandlerMapping.URI_TEMPLATE_VARIABLES_ATTRIBUTE);
                request.setAttribute(TASK_ID, readId((String) variables.get("id")));
                checkContentType(request);
            }
            case "POST" -> checkContentType(request);
            default -> {
            }
        }
        return true;
    }

    private static int readId(String segment) {
        if (DECIMAL_ID.matcher(segment).matches()) {
            try {
                int id = Integer.parseInt(segment);
                if (id > 0) {
                    return id;
                }
            } catch (NumberFormatException outOfRange) {
                // Overflow uses the same response as other invalid IDs.
            }
        }
        throw new TaskApiError(HttpStatus.BAD_REQUEST, "INVALID_ID", "Use a positive 32-bit integer task ID.");
    }

    private static void checkContentType(HttpServletRequest request) {
        String contentType = request.getContentType();
        if (contentType == null || !"application/json".equalsIgnoreCase(contentType.split(";", 2)[0].strip())) {
            throw new TaskApiError(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "UNSUPPORTED_MEDIA_TYPE",
                    "Use Content-Type: application/json.");
        }
    }
}
