package com.smartai.codeassistant.dto;

import java.time.Instant;
import java.util.UUID;

public class ChatResponse {

    private boolean success;
    private String reply;
    private boolean demoMode;
    private String modelUsed;
    private String timestamp;
    private UUID conversationId;

    public ChatResponse() {
        this.timestamp = Instant.now().toString();
    }

    public ChatResponse(boolean success, String reply, boolean demoMode, String modelUsed) {
        this.success = success;
        this.reply = reply;
        this.demoMode = demoMode;
        this.modelUsed = modelUsed;
        this.timestamp = Instant.now().toString();
    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public String getReply() {
        return reply;
    }

    public void setReply(String reply) {
        this.reply = reply;
    }

    public boolean isDemoMode() {
        return demoMode;
    }

    public void setDemoMode(boolean demoMode) {
        this.demoMode = demoMode;
    }

    public String getModelUsed() {
        return modelUsed;
    }

    public void setModelUsed(String modelUsed) {
        this.modelUsed = modelUsed;
    }

    public String getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(String timestamp) {
        this.timestamp = timestamp;
    }

    public UUID getConversationId() {
        return conversationId;
    }

    public void setConversationId(UUID conversationId) {
        this.conversationId = conversationId;
    }
}
