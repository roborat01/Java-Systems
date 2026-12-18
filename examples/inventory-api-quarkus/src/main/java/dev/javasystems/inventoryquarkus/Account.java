package dev.javasystems.inventoryquarkus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "accounts")
class Account {
    @Id
    UUID id;
    String username;
    String name;
    String email;
    String role;
    @Column(name = "password_salt")
    byte[] passwordSalt;
    @Column(name = "password_hash")
    byte[] passwordHash;
    @Column(name = "image_id")
    UUID imageId;

    protected Account() {}

    Account(String username, Input.Profile profile, String role, Passwords.Credential credential) {
        id = UUID.randomUUID();
        this.username = username;
        this.role = role;
        updateProfile(profile);
        changePassword(credential);
    }

    void updateProfile(Input.Profile profile) {
        name = profile.name();
        email = profile.email();
    }

    void changePassword(Passwords.Credential credential) {
        passwordSalt = credential.salt();
        passwordHash = credential.hash();
    }

    Passwords.Credential credential() {
        return new Passwords.Credential(passwordSalt, passwordHash);
    }
}
