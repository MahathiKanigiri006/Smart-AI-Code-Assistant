package com.smartai.codeassistant.dto;

import java.time.Instant;
import java.util.UUID;

public record WorkspaceResponse(UUID id, String title, String language, String sourceCode, Instant updatedAt) {
}
