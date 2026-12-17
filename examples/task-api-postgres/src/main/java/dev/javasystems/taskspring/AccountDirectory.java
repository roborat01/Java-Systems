package dev.javasystems.taskspring;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.regex.Pattern;

@Service
class AccountDirectory implements UserDetailsService, ApplicationRunner {
    private static final Pattern USERNAME = Pattern.compile("[a-z0-9_-]{3,32}");
    private final JdbcTemplate jdbc;
    private final PasswordEncoder passwords;
    private final String bootstrapUsername;
    private final String bootstrapPassword;

    AccountDirectory(JdbcTemplate jdbc, PasswordEncoder passwords,
                     @Value("${task.bootstrap.username}") String bootstrapUsername,
                     @Value("${task.bootstrap.password}") String bootstrapPassword) {
        this.jdbc = jdbc;
        this.passwords = passwords;
        this.bootstrapUsername = bootstrapUsername;
        this.bootstrapPassword = bootstrapPassword;
    }

    @Override
    public UserDetails loadUserByUsername(String username) {
        return jdbc.query("SELECT password_hash FROM accounts WHERE username = ?",
                    (row, index) -> row.getString("password_hash"), username)
                .stream().findFirst()
                .map(hash -> User.withUsername(username).password(hash).roles("USER").build())
                .orElseThrow(() -> new UsernameNotFoundException("Account not found."));
    }

    @Override
    public void run(ApplicationArguments arguments) {
        if (bootstrapUsername.isEmpty() && bootstrapPassword.isEmpty()) {
            return;
        }

        if (!validUsername(bootstrapUsername) || bootstrapPassword.length() < 12 || !fitsBcrypt(bootstrapPassword)) {
            throw new IllegalArgumentException("Set a 3–32 character lowercase account name and a password of at least 12 characters and at most 72 UTF-8 bytes.");
        }

        jdbc.update("""
                INSERT INTO accounts (username, password_hash) VALUES (?, ?)
                ON CONFLICT (username) DO NOTHING
                """, bootstrapUsername, passwords.encode(bootstrapPassword));
    }

    static boolean validUsername(String username) {
        return USERNAME.matcher(username).matches();
    }

    static boolean fitsBcrypt(String password) {
        return password.getBytes(StandardCharsets.UTF_8).length <= 72;
    }
}
