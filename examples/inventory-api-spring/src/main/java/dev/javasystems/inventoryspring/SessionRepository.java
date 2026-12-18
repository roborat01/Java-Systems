package dev.javasystems.inventoryspring;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

interface SessionRepository extends JpaRepository<InventorySession, byte[]> {
    @Query("select s.account from InventorySession s where s.tokenHash = :hash and s.expiresAt > :now")
    Optional<Account> findActiveAccount(byte[] hash, Instant now);

    @Modifying
    @Query("delete from InventorySession s where s.tokenHash = :hash")
    void removeToken(byte[] hash);

    @Modifying
    @Query("delete from InventorySession s where s.expiresAt <= :now")
    void removeExpired(Instant now);

    @Modifying
    @Query("delete from InventorySession s where s.account.id = :accountId")
    void removeAccountSessions(UUID accountId);
}
