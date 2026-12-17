package dev.javasystems.taskspring;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.SQLException;

@Component
@Profile("jdbc-demo")
class JdbcTaskDemo implements ApplicationRunner {
    private final DataSource dataSource;
    private final String owner;

    JdbcTaskDemo(DataSource dataSource, @Value("${task.jdbc-demo.username}") String owner) {
        this.dataSource = dataSource;
        this.owner = owner;
    }

    @Override
    public void run(ApplicationArguments arguments) throws SQLException {
        String sql = "SELECT id, title, complete FROM tasks WHERE owner_username = ? ORDER BY id DESC";
        try (var connection = dataSource.getConnection();
             var statement = connection.prepareStatement(sql)) {
            statement.setString(1, owner);
            try (var rows = statement.executeQuery()) {
                while (rows.next()) {
                    System.out.printf("%d | %s | complete=%b%n",
                            rows.getInt("id"), rows.getString("title"), rows.getBoolean("complete"));
                }
            }
        }
    }
}
