package com.smartai.codeassistant.dto;

import java.time.Instant;
import java.util.UUID;

public record AiRequestResponse(
        UUID id,
        String requestType,
        String modelUsed,
        Instant createdAt
) {
}
