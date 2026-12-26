package com.smartai.codeassistant.dto;

import java.time.Instant;
import java.util.UUID;

public record ConversationMessageResponse(
        UUID id,
        String role,
        String content,
        String modelUsed,
        Instant createdAt
) {
}
