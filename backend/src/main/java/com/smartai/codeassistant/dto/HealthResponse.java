package com.smartai.codeassistant.dto;

import java.time.Instant;

public class HealthResponse {

    private String status;
    private boolean aiConfigured;
    private String aiProvider;
    private String aiModel;
    private String mode;
    private String timestamp;

    public HealthResponse() {
        this.timestamp = Instant.now().toString();
    }

    public HealthResponse(String status, boolean aiConfigured, String aiProvider, String aiModel, String mode) {
        this.status = status;
        this.aiConfigured = aiConfigured;
        this.aiProvider = aiProvider;
        this.aiModel = aiModel;
        this.mode = mode;
        this.timestamp = Instant.now().toString();
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public boolean isAiConfigured() {
        return aiConfigured;
    }

    public void setAiConfigured(boolean aiConfigured) {
        this.aiConfigured = aiConfigured;
    }

    public String getAiProvider() {
        return aiProvider;
    }

    public void setAiProvider(String aiProvider) {
        this.aiProvider = aiProvider;
    }

    public String getAiModel() {
        return aiModel;
    }

    public void setAiModel(String aiModel) {
        this.aiModel = aiModel;
    }

    public String getMode() {
        return mode;
    }

    public void setMode(String mode) {
        this.mode = mode;
    }

    public String getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(String timestamp) {
        this.timestamp = timestamp;
    }
}
