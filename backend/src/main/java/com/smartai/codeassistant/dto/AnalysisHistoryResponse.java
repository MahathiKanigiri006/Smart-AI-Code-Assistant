package com.smartai.codeassistant.dto;

import tools.jackson.databind.JsonNode;

import java.time.Instant;
import java.util.UUID;

public record AnalysisHistoryResponse(
        UUID id,
        String type,
        String language,
        String code,
        String summary,
        JsonNode result,
        boolean isDemo,
        String modelUsed,
        Instant timestamp
) {
}
