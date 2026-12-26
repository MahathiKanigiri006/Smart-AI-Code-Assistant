package com.smartai.codeassistant.dto;

import java.time.Instant;
import java.util.UUID;

public record SavedCodeResponse(
        UUID id,
        String title,
        String language,
        String sourceCode,
        Instant createdAt,
        Instant updatedAt
) {
}
