package com.smartai.codeassistant;

import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.MigrationVersion;
import org.junit.jupiter.api.Test;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.ResultSet;
import java.util.HashSet;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

@Testcontainers(disabledWithoutDocker = true)
class PostgresMigrationTest {

    @Container
    private static final PostgreSQLContainer<?> POSTGRES =
            new PostgreSQLContainer<>("postgres:16-alpine");

    @Test
    void createsAllUserDataTablesAndCanBeReplayedWithoutDroppingData() throws Exception {
        Flyway versionOne = Flyway.configure()
                .dataSource(POSTGRES.getJdbcUrl(), POSTGRES.getUsername(), POSTGRES.getPassword())
                .locations("classpath:db/migration")
                .target(MigrationVersion.fromVersion("1"))
                .load();

        assertEquals(1, versionOne.migrate().migrationsExecuted);
        try (Connection connection = DriverManager.getConnection(
                POSTGRES.getJdbcUrl(),
                POSTGRES.getUsername(),
                POSTGRES.getPassword()
        )) {
            try (var statement = connection.createStatement()) {
                statement.execute("""
                    INSERT INTO app_users (id, email, display_name, password_hash)
                    VALUES ('00000000-0000-0000-0000-000000000001',
                            'migration@example.test', 'Migration User', 'hash')
                    """);
                statement.execute("""
                    INSERT INTO analysis_history (
                        id, user_id, task_type, language, source_code, result_json, summary, demo_mode, model_used
                    ) VALUES (
                        '00000000-0000-0000-0000-000000000002',
                        '00000000-0000-0000-0000-000000000001',
                        'explain', 'java', 'class Sample {}', '{}', 'legacy analysis', false, 'legacy-model'
                    )
                    """);
                statement.execute("""
                    INSERT INTO conversations (id, user_id, title)
                    VALUES (
                        '00000000-0000-0000-0000-000000000003',
                        '00000000-0000-0000-0000-000000000001',
                        'Legacy conversation'
                    )
                    """);
                statement.execute("""
                    INSERT INTO conversation_messages (id, conversation_id, role, content, model_used)
                    VALUES (
                        '00000000-0000-0000-0000-000000000004',
                        '00000000-0000-0000-0000-000000000003',
                        'assistant', 'legacy reply', 'legacy-chat-model'
                    )
                    """);
            }
        }

        Flyway flyway = Flyway.configure()
                .dataSource(POSTGRES.getJdbcUrl(), POSTGRES.getUsername(), POSTGRES.getPassword())
                .locations("classpath:db/migration")
                .load();

        assertEquals(1, flyway.migrate().migrationsExecuted);
        Set<String> tables = new HashSet<>();
        try (Connection connection = DriverManager.getConnection(
                POSTGRES.getJdbcUrl(),
                POSTGRES.getUsername(),
                POSTGRES.getPassword()
        )) {
            try (ResultSet result = connection.createStatement().executeQuery(
                    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"
            )) {
                while (result.next()) {
                    tables.add(result.getString(1));
                }
            }
        }

        assertTrue(tables.containsAll(Set.of(
                "app_users",
                "auth_sessions",
                "analysis_history",
                "ai_requests",
                "conversations",
                "conversation_messages",
                "saved_code",
                "workspaces",
                "user_preferences"
        )));
        try (Connection connection = DriverManager.getConnection(
                POSTGRES.getJdbcUrl(),
                POSTGRES.getUsername(),
                POSTGRES.getPassword()
        )) {
            try (ResultSet result = connection.createStatement().executeQuery("""
                    SELECT COUNT(*) FROM ai_requests
                    WHERE user_id = '00000000-0000-0000-0000-000000000001'
                    """)) {
                result.next();
                assertEquals(2, result.getInt(1));
            }
        }
        assertEquals(0, flyway.migrate().migrationsExecuted);
    }
}
