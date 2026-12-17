package dev.javasystems.taskspring;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Set;

@Component
final class TaskCorsFilter extends OncePerRequestFilter {
    private static final Set<String> ALLOWED_ORIGINS = Set.of(
            "http://localhost:5174", "http://127.0.0.1:5174",
            "http://localhost:4174", "http://127.0.0.1:4174");

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String origin = request.getHeader("Origin");
        boolean allowedOrigin = origin != null && ALLOWED_ORIGINS.contains(origin);
        response.setHeader("Vary", "Origin");
        if (allowedOrigin) {
            response.setHeader("Access-Control-Allow-Origin", origin);
        }

        if ("OPTIONS".equals(request.getMethod()) && isTaskRoute(request.getRequestURI())) {
            if (allowedOrigin) {
                response.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH");
                response.setHeader("Access-Control-Allow-Headers", "Content-Type");
            }
            response.setStatus(HttpServletResponse.SC_NO_CONTENT);
            return;
        }

        chain.doFilter(request, response);
    }

    private static boolean isTaskRoute(String path) {
        if ("/api/tasks".equals(path)) {
            return true;
        }

        String prefix = "/api/tasks/";
        return path.startsWith(prefix) && path.length() > prefix.length()
                && path.indexOf('/', prefix.length()) < 0;
    }
}
