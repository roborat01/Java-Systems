package dev.javasystems.inventory;

import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import javax.sql.DataSource;

record Database(DataSource source) {
    @FunctionalInterface
    interface Work<T> {
        T run(Queries queries) throws SQLException;
    }

    @FunctionalInterface
    interface Row<T> {
        T map(ResultSet result) throws SQLException;
    }

    <T> T read(Work<T> work) throws SQLException {
        try (var connection = source.getConnection()) {
            return work.run(new Queries(connection));
        }
    }

    <T> T transaction(Work<T> work) throws SQLException {
        try (var connection = source.getConnection()) {
            connection.setAutoCommit(false);
            try {
                T result = work.run(new Queries(connection));
                connection.commit();
                return result;
            } catch (SQLException | RuntimeException failure) {
                try {
                    connection.rollback();
                } catch (SQLException rollback) {
                    failure.addSuppressed(rollback);
                }
                throw failure;
            }
        }
    }

    record Queries(Connection connection) {
        int execute(String sql, Object... values) throws SQLException {
            try (var statement = connection.prepareStatement(sql)) {
                for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
                return statement.executeUpdate();
            }
        }

        <T> List<T> list(String sql, Row<T> row, Object... values) throws SQLException {
            try (var statement = connection.prepareStatement(sql)) {
                for (int i = 0; i < values.length; i++) statement.setObject(i + 1, values[i]);
                try (var results = statement.executeQuery()) {
                    var items = new ArrayList<T>();
                    while (results.next()) items.add(row.map(results));
                    return items;
                }
            }
        }

        <T> T first(String sql, Row<T> row, Object... values) throws SQLException {
            var rows = list(sql, row, values);
            return rows.isEmpty() ? null : rows.getFirst();
        }
    }
}
