package com.smartai.codeassistant;

import com.smartai.codeassistant.config.SecurityConfiguration;
import com.smartai.codeassistant.service.auth.AuthService;
import jakarta.servlet.http.Cookie;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.ActiveProfiles;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.util.Base64;
import java.util.UUID;

@Testcontainers(disabledWithoutDocker = true)
@ActiveProfiles("test")
abstract class PostgresIntegrationTestSupport {

    @Autowired
    private AuthService authService;

    static final PostgreSQLContainer<?> POSTGRES =
            new PostgreSQLContainer<>("postgres:16-alpine");

    static {
        POSTGRES.start();
    }

    @DynamicPropertySource
    static void configureDatabase(DynamicPropertyRegistry properties) {
        properties.add("spring.datasource.url", POSTGRES::getJdbcUrl);
        properties.add("spring.datasource.username", POSTGRES::getUsername);
        properties.add("spring.datasource.password", POSTGRES::getPassword);
        properties.add("ai.enabled", () -> "false");
        properties.add("ai.provider", () -> "demo");
        properties.add("app.jwt.secret", () -> Base64.getEncoder().encodeToString(
                "integration-only-jwt-secret-material-32-bytes".getBytes()
        ));
    }

    protected Cookie authenticatedUserCookie() {
        AuthService.AuthenticatedSession session = authService.register(
                "integration-" + UUID.randomUUID() + "@example.test",
                "Integration User",
                "Correct-Horse-42!"
        );
        return new Cookie(SecurityConfiguration.ACCESS_COOKIE, session.token().value());
    }
}
