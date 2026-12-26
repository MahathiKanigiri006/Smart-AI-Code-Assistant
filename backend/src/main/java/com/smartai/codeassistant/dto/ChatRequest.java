package com.smartai.codeassistant.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.Map;
import java.util.UUID;

public class ChatRequest {

    @NotBlank(message = "Message must not be blank")
    @Size(max = 12000, message = "Message must not exceed 12000 characters")
    private String message;

    private List<Map<String, String>> history;
    @Size(max = 32, message = "Language must not exceed 32 characters")
    private String language;
    @Size(max = 50000, message = "Code context must not exceed 50000 characters")
    private String contextCode;
    private UUID conversationId;

    public ChatRequest() {}

    public ChatRequest(String message) {
        this.message = message;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public List<Map<String, String>> getHistory() {
        return history;
    }

    public void setHistory(List<Map<String, String>> history) {
        this.history = history;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public String getContextCode() {
        return contextCode;
    }

    public void setContextCode(String contextCode) {
        this.contextCode = contextCode;
    }

    public UUID getConversationId() {
        return conversationId;
    }

    public void setConversationId(UUID conversationId) {
        this.conversationId = conversationId;
    }
}
