package dev.javasystems.inventoryspring;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

interface AccountRepository extends JpaRepository<Account, UUID> {
    List<Account> findAllByOrderByUsernameAsc();
    boolean existsByUsername(String username);
    boolean existsByImageId(UUID imageId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from Account a where a.id = :id")
    Optional<Account> lockById(UUID id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from Account a where a.username = :username")
    Optional<Account> lockByUsername(String username);

    @Modifying
    @Query(value = """
            insert into accounts (id, username, name, email, role, password_salt, password_hash)
            values (:id, 'admin', 'Demo Admin', 'admin@example.test', 'admin', :salt, :hash)
            on conflict (username) do nothing
            """, nativeQuery = true)
    void insertDemoAdmin(UUID id, byte[] salt, byte[] hash);
}
