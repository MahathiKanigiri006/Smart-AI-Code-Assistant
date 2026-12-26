package com.smartai.codeassistant.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record WorkspaceRequest(
        @NotBlank @Size(max = 200) String title,
        @NotBlank @Size(max = 32) String language,
        @Size(max = 50000) String sourceCode
) {
}
