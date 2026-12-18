package dev.javasystems.inventoryquarkus;

import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@ApplicationScoped
class AccountRepository implements PanacheRepositoryBase<Account, UUID> {
    List<Account> findAllByOrderByUsernameAsc() {
        return list("order by username");
    }

    boolean existsByUsername(String username) {
        return count("username", username) > 0;
    }

    boolean existsByImageId(UUID imageId) {
        return count("imageId", imageId) > 0;
    }

    Optional<Account> lockById(UUID id) {
        return findByIdOptional(id, LockModeType.PESSIMISTIC_WRITE);
    }

    Optional<Account> lockByUsername(String username) {
        return find("username", username).withLock(LockModeType.PESSIMISTIC_WRITE).firstResultOptional();
    }

    void insertDemoAdmin(UUID id, byte[] salt, byte[] hash) {
        getEntityManager().createNativeQuery("""
                insert into accounts (id, username, name, email, role, password_salt, password_hash)
                values (:id, 'admin', 'Demo Admin', 'admin@example.test', 'admin', :salt, :hash)
                on conflict (username) do nothing
                """)
                .setParameter("id", id).setParameter("salt", salt).setParameter("hash", hash)
                .executeUpdate();
    }
}
