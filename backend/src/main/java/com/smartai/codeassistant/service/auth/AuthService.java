package com.smartai.codeassistant.service.auth;

import com.smartai.codeassistant.model.AppUser;
import com.smartai.codeassistant.model.UserPreference;
import com.smartai.codeassistant.model.Workspace;
import com.smartai.codeassistant.repository.AppUserRepository;
import com.smartai.codeassistant.repository.AuthSessionRepository;
import com.smartai.codeassistant.repository.UserPreferenceRepository;
import com.smartai.codeassistant.repository.WorkspaceRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.UUID;

@Service
public class AuthService {

    private final AppUserRepository appUserRepository;
    private final WorkspaceRepository workspaceRepository;
    private final UserPreferenceRepository userPreferenceRepository;
    private final AuthSessionRepository authSessionRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenService jwtTokenService;

    public AuthService(
            AppUserRepository appUserRepository,
            AuthSessionRepository authSessionRepository,
            WorkspaceRepository workspaceRepository,
            UserPreferenceRepository userPreferenceRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenService jwtTokenService
    ) {
        this.appUserRepository = appUserRepository;
        this.authSessionRepository = authSessionRepository;
        this.workspaceRepository = workspaceRepository;
        this.userPreferenceRepository = userPreferenceRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenService = jwtTokenService;
    }

    @Transactional
    public AuthenticatedSession register(String email, String displayName, String password) {
        String normalizedEmail = normalizeEmail(email);
        if (appUserRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new AuthException(HttpStatus.CONFLICT, "An account with that email already exists");
        }

        AppUser user = new AppUser(
                UUID.randomUUID(),
                normalizedEmail,
                displayName.trim(),
                passwordEncoder.encode(password)
        );
        try {
            appUserRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException ex) {
            throw new AuthException(HttpStatus.CONFLICT, "An account with that email already exists");
        }

        workspaceRepository.save(new Workspace(
                UUID.randomUUID(),
                user,
                "My Workspace",
                "java",
                ""
        ));
        userPreferenceRepository.save(new UserPreference(
                UUID.randomUUID(),
                user,
                "java",
                "dark",
                true
        ));
        return new AuthenticatedSession(user, jwtTokenService.issue(user));
    }

    @Transactional
    public AuthenticatedSession login(String email, String password) {
        AppUser user = appUserRepository.findByEmailIgnoreCase(normalizeEmail(email))
                .orElseThrow(() -> new AuthException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect"));
        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new AuthException(HttpStatus.UNAUTHORIZED, "Email or password is incorrect");
        }
        return new AuthenticatedSession(user, jwtTokenService.issue(user));
    }

    @Transactional(readOnly = true)
    public AppUser requireUser(UUID userId) {
        return appUserRepository.findById(userId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "User profile was not found"));
    }

    @Transactional
    public AppUser updateProfile(UUID userId, String email, String displayName) {
        AppUser user = requireUser(userId);
        String normalizedEmail = normalizeEmail(email);
        appUserRepository.findByEmailIgnoreCase(normalizedEmail)
                .filter(existing -> !existing.getId().equals(userId))
                .ifPresent(existing -> {
                    throw new AuthException(HttpStatus.CONFLICT, "An account with that email already exists");
                });
        user.updateProfile(normalizedEmail, displayName.trim());
        try {
            return appUserRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException ex) {
            throw new AuthException(HttpStatus.CONFLICT, "An account with that email already exists");
        }
    }

    @Transactional
    public void changePassword(UUID userId, String currentPassword, String newPassword, String currentSessionId) {
        AppUser user = requireUser(userId);
        if (!passwordEncoder.matches(currentPassword, user.getPasswordHash())) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }
        user.updatePasswordHash(passwordEncoder.encode(newPassword));
        appUserRepository.save(user);
        authSessionRepository.revokeOtherUserSessions(currentSessionId, userId, java.time.Instant.now());
    }

    static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    public record AuthenticatedSession(AppUser user, JwtTokenService.IssuedToken token) {
    }
}
