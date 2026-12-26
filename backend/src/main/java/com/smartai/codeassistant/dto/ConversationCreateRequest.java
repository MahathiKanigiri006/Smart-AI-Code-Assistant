package com.smartai.codeassistant.dto;

import jakarta.validation.constraints.Size;

public record ConversationCreateRequest(@Size(max = 200) String title) {
}
