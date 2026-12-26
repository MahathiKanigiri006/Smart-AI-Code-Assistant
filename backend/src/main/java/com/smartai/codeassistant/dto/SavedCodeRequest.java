package com.smartai.codeassistant.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SavedCodeRequest(
        @NotBlank @Size(max = 200) String title,
        @NotBlank @Size(max = 32) String language,
        @NotBlank @Size(max = 50000) String sourceCode
) {
}
