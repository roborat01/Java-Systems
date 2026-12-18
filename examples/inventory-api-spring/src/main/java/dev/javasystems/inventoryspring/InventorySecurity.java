package dev.javasystems.inventoryspring;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.AnonymousAuthenticationFilter;
import org.springframework.web.filter.OncePerRequestFilter;
import tools.jackson.databind.json.JsonMapper;

@Configuration
class InventorySecurity {
    static final String COOKIE = "inventory_session";

    @Bean
    SecurityFilterChain inventoryRoutes(HttpSecurity http, InventoryService service, JsonMapper json,
                                       @Value("${inventory.origin}") String origin) {
        return http
                .sessionManagement(config -> config.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .csrf(AbstractHttpConfigurer::disable) // Writes require the exact configured Origin in SessionFilter.
                .logout(AbstractHttpConfigurer::disable)
                .requestCache(AbstractHttpConfigurer::disable)
                .addFilterBefore(new SessionFilter(service, json, origin), AnonymousAuthenticationFilter.class)
                .exceptionHandling(errors -> errors
                        .authenticationEntryPoint((request, response, error) -> problem(response, json, 401, "SIGN_IN_REQUIRED", "Sign in to continue."))
                        .accessDeniedHandler((request, response, error) -> problem(response, json, 403, "FORBIDDEN", "This account cannot perform the requested action.")))
                .authorizeHttpRequests(routes -> routes
                        .requestMatchers(HttpMethod.GET, "/api/health").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/session", "/api/signup").permitAll()
                        .requestMatchers(HttpMethod.DELETE, "/api/session").permitAll()
                        .requestMatchers("/api/users", "/api/users/**").hasRole("ADMIN")
                        .requestMatchers("/api", "/api/**").authenticated()
                        .anyRequest().denyAll())
                .build();
    }

    static String token(HttpServletRequest request) {
        var cookies = request.getCookies();
        if (cookies == null) return null;
        for (var cookie : cookies) {
            if (COOKIE.equals(cookie.getName())) return cookie.getValue();
        }
        return null;
    }

    private static void problem(HttpServletResponse response, JsonMapper json, int status, String code, String message)
            throws IOException {
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        json.writeValue(response.getOutputStream(), InventoryErrors.body(code, message));
    }

    private static final class SessionFilter extends OncePerRequestFilter {
        private final InventoryService service;
        private final JsonMapper json;
        private final String origin;

        SessionFilter(InventoryService service, JsonMapper json, String origin) {
            this.service = service;
            this.json = json;
            this.origin = origin;
        }

        @Override
        protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
                throws ServletException, IOException {
            String method = request.getMethod();
            if (!"GET".equals(method) && !"HEAD".equals(method) && !origin.equals(request.getHeader("Origin"))) {
                problem(response, json, 403, "FORBIDDEN", "Use the configured inventory frontend origin.");
                return;
            }
            InventoryService.Viewer viewer;
            try {
                viewer = service.authenticate(token(request));
            } catch (DataAccessException failure) {
                System.err.println("Inventory session lookup failed: " + failure.getClass().getSimpleName());
                problem(response, json, 500, "INTERNAL_ERROR", "The inventory request could not be completed.");
                return;
            }
            if (viewer != null) {
                var authorities = viewer.role().equals("admin")
                        ? List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
                        : List.of(new SimpleGrantedAuthority("ROLE_USER"));
                var context = SecurityContextHolder.createEmptyContext();
                context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(viewer, null, authorities));
                SecurityContextHolder.setContext(context);
            }
            chain.doFilter(request, response);
        }
    }
}
