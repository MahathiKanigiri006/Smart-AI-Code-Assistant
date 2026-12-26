package com.smartai.codeassistant.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "ai")
public class AiProperties {

    private String provider = "groq";
    private String apiKey = "";
    private String model = "gemini-1.5-flash";
    private String groqApiKey = "";
    private String groqModel = "llama-3.3-70b-versatile";
    private String groqApiUrl = "https://api.groq.com/openai/v1/chat/completions";
    private boolean enabled = false;
    private double temperature = 0.2;
    private int maxTokens = 2048;

    public String getProvider() {
        if (provider != null && !provider.isBlank()) {
            return provider.trim().toLowerCase(java.util.Locale.ROOT);
        }
        return "groq";
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }

    public String getApiKey() {
        return apiKey;
    }

    public void setApiKey(String apiKey) {
        this.apiKey = apiKey;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public String getGroqApiKey() {
        return groqApiKey;
    }

    public void setGroqApiKey(String groqApiKey) {
        this.groqApiKey = groqApiKey;
    }

    public String getGroqModel() {
        return groqModel;
    }

    public void setGroqModel(String groqModel) {
        this.groqModel = groqModel;
    }

    public String getGroqApiUrl() {
        return groqApiUrl;
    }

    public void setGroqApiUrl(String groqApiUrl) {
        this.groqApiUrl = groqApiUrl;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public double getTemperature() {
        return temperature;
    }

    public void setTemperature(double temperature) {
        this.temperature = temperature;
    }

    public int getMaxTokens() {
        return maxTokens;
    }

    public void setMaxTokens(int maxTokens) {
        this.maxTokens = maxTokens;
    }

    public boolean isConfigured() {
        if (!enabled) {
            return false;
        }
        return switch (getProvider()) {
            case "gemini" -> isGeminiConfigured();
            case "groq" -> isGroqConfigured();
            default -> false;
        };
    }

    public boolean isGeminiConfigured() {
        return enabled && hasCredential(apiKey) && !apiKey.equalsIgnoreCase("your_gemini_api_key_here");
    }

    public boolean isGroqConfigured() {
        return enabled && hasCredential(groqApiKey) && hasCredential(groqModel);
    }

    private static boolean hasCredential(String value) {
        return value != null && !value.isBlank();
    }
}
