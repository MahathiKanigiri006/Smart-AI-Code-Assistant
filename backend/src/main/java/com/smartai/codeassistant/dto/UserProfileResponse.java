package com.smartai.codeassistant.dto;

import java.time.Instant;
import java.util.UUID;

public record UserProfileResponse(UUID id, String email, String displayName, Instant createdAt) {
}
