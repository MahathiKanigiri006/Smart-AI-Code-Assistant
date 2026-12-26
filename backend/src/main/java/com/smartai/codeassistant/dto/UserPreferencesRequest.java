package com.smartai.codeassistant.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UserPreferencesRequest(
        @NotBlank @Size(max = 32) String defaultLanguage,
        @NotBlank @Size(max = 32) String theme,
        boolean autoSaveHistory
) {
}
