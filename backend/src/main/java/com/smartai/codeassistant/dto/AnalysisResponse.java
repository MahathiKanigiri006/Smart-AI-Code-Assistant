package com.smartai.codeassistant.dto;

import java.time.Instant;

public class AnalysisResponse {

    private boolean success;
    private String language;
    private String analysisType;
    private boolean demoMode;
    private String modelUsed;
    private Object result;
    private String timestamp;

    public AnalysisResponse() {
        this.timestamp = Instant.now().toString();
    }

    public AnalysisResponse(boolean success, String language, String analysisType, boolean demoMode, String modelUsed, Object result) {
        this.success = success;
        this.language = language;
        this.analysisType = analysisType;
        this.demoMode = demoMode;
        this.modelUsed = modelUsed;
        this.result = result;
        this.timestamp = Instant.now().toString();
    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public String getAnalysisType() {
        return analysisType;
    }

    public void setAnalysisType(String analysisType) {
        this.analysisType = analysisType;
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

    public Object getResult() {
        return result;
    }

    public void setResult(Object result) {
        this.result = result;
    }

    public String getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(String timestamp) {
        this.timestamp = timestamp;
    }
}
