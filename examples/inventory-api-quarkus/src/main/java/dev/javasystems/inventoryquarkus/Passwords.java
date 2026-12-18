package dev.javasystems.inventoryquarkus;

import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

final class Passwords {
    private static final SecureRandom RANDOM = new SecureRandom();

    record Credential(byte[] salt, byte[] hash) {}

    static Credential create(String password) {
        byte[] salt = RANDOM.generateSeed(16);
        return new Credential(salt, derive(password, salt));
    }

    static boolean matches(String password, Credential credential) {
        return MessageDigest.isEqual(credential.hash(), derive(password, credential.salt()));
    }

    private static byte[] derive(String password, byte[] salt) {
        var spec = new PBEKeySpec(password.toCharArray(), salt, 600_000, 256);
        try {
            return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
        } catch (GeneralSecurityException failure) {
            throw new IllegalStateException("Password hashing is unavailable.", failure);
        } finally {
            spec.clearPassword();
        }
    }

    static String sessionToken() {
        byte[] random = new byte[32];
        RANDOM.nextBytes(random);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(random);
    }

    static byte[] tokenHash(String token) {
        if (token == null || !token.matches("[A-Za-z0-9_-]{43}")) return null;
        try {
            return MessageDigest.getInstance("SHA-256").digest(Base64.getUrlDecoder().decode(token));
        } catch (GeneralSecurityException failure) {
            throw new IllegalStateException("Session hashing is unavailable.", failure);
        }
    }
}
