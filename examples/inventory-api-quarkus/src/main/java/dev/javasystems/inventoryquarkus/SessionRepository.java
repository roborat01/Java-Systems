package dev.javasystems.inventoryquarkus;

import io.quarkus.hibernate.orm.panache.PanacheRepositoryBase;
import jakarta.enterprise.context.ApplicationScoped;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@ApplicationScoped
class SessionRepository implements PanacheRepositoryBase<InventorySession, byte[]> {
    Optional<Account> findActiveAccount(byte[] hash, Instant now) {
        return getEntityManager().createQuery("""
                select s.account from InventorySession s
                where s.tokenHash = :hash and s.expiresAt > :now
                """, Account.class)
                .setParameter("hash", hash).setParameter("now", now)
                .getResultList().stream().findFirst();
    }

    void removeToken(byte[] hash) {
        delete("tokenHash", hash);
    }

    void removeExpired(Instant now) {
        delete("expiresAt <= ?1", now);
    }

    void removeAccountSessions(UUID accountId) {
        delete("account.id", accountId);
    }
}
