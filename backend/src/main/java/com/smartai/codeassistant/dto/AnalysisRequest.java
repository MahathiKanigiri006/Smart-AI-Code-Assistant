package com.smartai.codeassistant.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AnalysisRequest {

    @NotBlank(message = "Programming language is required (e.g., java, python, javascript, c, cpp)")
    private String language;

    @NotBlank(message = "Source code must not be empty")
    @Size(max = 50000, message = "Source code length exceeds maximum limit of 50,000 characters")
    private String code;

    private String task;

    public AnalysisRequest() {}

    public AnalysisRequest(String language, String code) {
        this.language = language;
        this.code = code;
    }

    public AnalysisRequest(String language, String code, String task) {
        this.language = language;
        this.code = code;
        this.task = task;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getTask() {
        return task;
    }

    public void setTask(String task) {
        this.task = task;
    }
}
