package com.smartai.codeassistant.service.auth;

import com.smartai.codeassistant.model.AppUser;
import com.smartai.codeassistant.model.AuthSession;
import com.smartai.codeassistant.repository.AuthSessionRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Service
public class JwtTokenService {

    private final JwtEncoder jwtEncoder;
    private final AuthSessionRepository authSessionRepository;
    private final String issuer;
    private final long accessTokenSeconds;

    public JwtTokenService(
            JwtEncoder jwtEncoder,
            AuthSessionRepository authSessionRepository,
            @Value("${app.jwt.issuer}") String issuer,
            @Value("${app.jwt.access-token-seconds:900}") long accessTokenSeconds
    ) {
        this.jwtEncoder = jwtEncoder;
        this.authSessionRepository = authSessionRepository;
        this.issuer = issuer;
        this.accessTokenSeconds = accessTokenSeconds;
    }

    @Transactional
    public IssuedToken issue(AppUser user) {
        Instant issuedAt = Instant.now();
        Instant expiresAt = issuedAt.plus(accessTokenSeconds, ChronoUnit.SECONDS);
        String tokenId = UUID.randomUUID().toString();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(issuer)
                .subject(user.getId().toString())
                .issuedAt(issuedAt)
                .expiresAt(expiresAt)
                .id(tokenId)
                .build();
        String value = jwtEncoder.encode(JwtEncoderParameters.from(
                JwsHeader.with(MacAlgorithm.HS256).build(),
                claims
        )).getTokenValue();
        authSessionRepository.save(new AuthSession(tokenId, user, expiresAt));
        return new IssuedToken(value, expiresAt);
    }

    @Transactional
    public void revoke(String tokenId, UUID userId) {
        if (tokenId != null && !tokenId.isBlank()) {
            authSessionRepository.revokeOwnedSession(tokenId, userId, Instant.now());
        }
    }

    public record IssuedToken(String value, Instant expiresAt) {
    }
}
