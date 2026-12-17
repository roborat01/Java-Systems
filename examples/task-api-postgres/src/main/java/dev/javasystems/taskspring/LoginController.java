package dev.javasystems.taskspring;

import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

@RestController
final class LoginController {
    private static final Duration TOKEN_LIFETIME = Duration.ofMinutes(30);
    private final AuthenticationManager authentication;
    private final JwtEncoder tokens;

    LoginController(AuthenticationManager authentication, JwtEncoder tokens) {
        this.authentication = authentication;
        this.tokens = tokens;
    }

    @PostMapping(path = "/api/auth/login", consumes = MediaType.APPLICATION_JSON_VALUE)
    ResponseEntity<LoginResponse> login(@RequestBody JsonNode body) {
        JsonNode usernameNode = body.path("username");
        JsonNode passwordNode = body.path("password");
        if (!usernameNode.isString() || !passwordNode.isString()) {
            throw invalidCredentials();
        }

        String username = usernameNode.stringValue();
        String password = passwordNode.stringValue();
        if (!AccountDirectory.validUsername(username) || !AccountDirectory.fitsBcrypt(password)) {
            throw invalidCredentials();
        }

        try {
            var user = authentication.authenticate(UsernamePasswordAuthenticationToken.unauthenticated(username, password));
            Instant now = Instant.now();
            var claims = JwtClaimsSet.builder()
                    .issuer(TaskSecurity.ISSUER)
                    .audience(List.of(TaskSecurity.AUDIENCE))
                    .subject(user.getName())
                    .issuedAt(now)
                    .expiresAt(now.plus(TOKEN_LIFETIME))
                    .build();
            var headers = JwsHeader.with(MacAlgorithm.HS256).build();
            String token = tokens.encode(JwtEncoderParameters.from(headers, claims)).getTokenValue();
            return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                    .body(new LoginResponse(user.getName(), token, TOKEN_LIFETIME.toSeconds()));
        } catch (BadCredentialsException invalid) {
            throw invalidCredentials();
        }
    }

    private static TaskApiError invalidCredentials() {
        return new TaskApiError(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "The username or password is incorrect.");
    }

    record LoginResponse(String username, String accessToken, long expiresIn) {
    }
}
