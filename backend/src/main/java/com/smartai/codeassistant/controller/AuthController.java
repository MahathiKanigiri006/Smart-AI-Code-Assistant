package com.smartai.codeassistant.controller;

import com.smartai.codeassistant.dto.LoginRequest;
import com.smartai.codeassistant.dto.ChangePasswordRequest;
import com.smartai.codeassistant.dto.RegisterRequest;
import com.smartai.codeassistant.dto.ProfileUpdateRequest;
import com.smartai.codeassistant.dto.UserProfileResponse;
import com.smartai.codeassistant.config.SecurityConfiguration;
import com.smartai.codeassistant.model.AppUser;
import com.smartai.codeassistant.service.auth.AuthService;
import com.smartai.codeassistant.service.auth.AuthService.AuthenticatedSession;
import com.smartai.codeassistant.service.auth.CurrentUserService;
import com.smartai.codeassistant.service.auth.JwtTokenService;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Duration;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final AuthService authService;
    private final JwtTokenService jwtTokenService;
    private final CurrentUserService currentUserService;
    private final boolean secureCookie;
    private final long accessTokenSeconds;

    public AuthController(
            AuthService authService,
            JwtTokenService jwtTokenService,
            CurrentUserService currentUserService,
            @Value("${app.auth.cookie-secure:false}") boolean secureCookie,
            @Value("${app.jwt.access-token-seconds:900}") long accessTokenSeconds
    ) {
        this.authService = authService;
        this.jwtTokenService = jwtTokenService;
        this.currentUserService = currentUserService;
        this.secureCookie = secureCookie;
        this.accessTokenSeconds = accessTokenSeconds;
    }

    @GetMapping("/auth/csrf")
    public Map<String, String> csrf(
            CsrfToken csrfToken,
            HttpServletResponse response
    ) {
        ResponseCookie csrfCookie = ResponseCookie.from("XSRF-TOKEN", csrfToken.getToken())
                .httpOnly(false)
                .secure(secureCookie)
                .sameSite("Strict")
                .path("/")
                .build();
        response.addHeader("Set-Cookie", csrfCookie.toString());
        return Map.of("token", csrfToken.getToken());
    }

    @PostMapping("/auth/register")
    public ResponseEntity<UserProfileResponse> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletResponse response
    ) {
        AuthenticatedSession session = authService.register(
                request.getEmail(),
                request.getDisplayName(),
                request.getPassword()
        );
        setAccessCookie(response, session.token());
        return ResponseEntity.status(201).body(toProfile(session.user()));
    }

    @PostMapping("/auth/login")
    public ResponseEntity<UserProfileResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response
    ) {
        AuthenticatedSession session = authService.login(request.getEmail(), request.getPassword());
        setAccessCookie(response, session.token());
        return ResponseEntity.ok(toProfile(session.user()));
    }

    @PostMapping("/auth/logout")
    public ResponseEntity<Void> logout(HttpServletResponse response) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String tokenId = null;
        if (authentication != null && authentication.getPrincipal() instanceof org.springframework.security.oauth2.jwt.Jwt jwt) {
            tokenId = jwt.getId();
        }
        UUID userId = currentUserService.userId();
        jwtTokenService.revoke(tokenId, userId);
        clearAccessCookie(response);
        SecurityContextHolder.clearContext();
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public UserProfileResponse currentProfile() {
        return toProfile(authService.requireUser(currentUserService.userId()));
    }

    @PutMapping("/me")
    public UserProfileResponse updateProfile(@Valid @RequestBody ProfileUpdateRequest request) {
        AppUser user = authService.updateProfile(
                currentUserService.userId(),
                request.email(),
                request.displayName()
        );
        return toProfile(user);
    }

    @PutMapping("/me/password")
    public ResponseEntity<Void> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String currentSessionId = authentication != null
                && authentication.getPrincipal() instanceof org.springframework.security.oauth2.jwt.Jwt jwt
                ? jwt.getId()
                : null;
        authService.changePassword(
                currentUserService.userId(),
                request.currentPassword(),
                request.newPassword(),
                currentSessionId
        );
        return ResponseEntity.noContent().build();
    }

    private void setAccessCookie(HttpServletResponse response, JwtTokenService.IssuedToken token) {
        response.addHeader("Set-Cookie", ResponseCookie.from(SecurityConfiguration.ACCESS_COOKIE, token.value())
                .httpOnly(true)
                .secure(secureCookie)
                .sameSite("Strict")
                .path("/api")
                .maxAge(Duration.ofSeconds(accessTokenSeconds))
                .build()
                .toString());
    }

    private void clearAccessCookie(HttpServletResponse response) {
        response.addHeader("Set-Cookie", ResponseCookie.from(SecurityConfiguration.ACCESS_COOKIE, "")
                .httpOnly(true)
                .secure(secureCookie)
                .sameSite("Strict")
                .path("/api")
                .maxAge(Duration.ZERO)
                .build()
                .toString());
    }

    private static UserProfileResponse toProfile(AppUser user) {
        return new UserProfileResponse(user.getId(), user.getEmail(), user.getDisplayName(), user.getCreatedAt());
    }
}
