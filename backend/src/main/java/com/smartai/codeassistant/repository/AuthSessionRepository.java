package com.smartai.codeassistant.repository;

import com.smartai.codeassistant.model.AuthSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.UUID;

public interface AuthSessionRepository extends JpaRepository<AuthSession, String> {

    boolean existsByIdAndUser_IdAndRevokedAtIsNullAndExpiresAtAfter(String id, UUID userId, Instant now);

    @Modifying
    @Query("""
            update AuthSession session
            set session.revokedAt = :now
            where session.id = :sessionId
              and session.user.id = :userId
              and session.revokedAt is null
            """)
    int revokeOwnedSession(
            @Param("sessionId") String sessionId,
            @Param("userId") UUID userId,
            @Param("now") Instant now
    );

    @Modifying
    @Query("""
            update AuthSession session
            set session.revokedAt = :now
            where session.user.id = :userId
              and session.id <> :currentSessionId
              and session.revokedAt is null
            """)
    int revokeOtherUserSessions(
            @Param("currentSessionId") String currentSessionId,
            @Param("userId") UUID userId,
            @Param("now") Instant now
    );
}
