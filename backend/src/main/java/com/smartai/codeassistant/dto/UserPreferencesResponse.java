package com.smartai.codeassistant.dto;

import java.time.Instant;

public record UserPreferencesResponse(
        String defaultLanguage,
        String theme,
        boolean autoSaveHistory,
        Instant updatedAt
) {
}
