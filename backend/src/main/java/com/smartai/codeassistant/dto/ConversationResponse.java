package com.smartai.codeassistant.dto;

import java.util.List;
import java.util.UUID;

public record ConversationResponse(UUID id, String title, List<ConversationMessageResponse> messages) {
}
