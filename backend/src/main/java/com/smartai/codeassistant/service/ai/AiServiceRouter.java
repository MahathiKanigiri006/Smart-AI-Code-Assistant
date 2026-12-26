package com.smartai.codeassistant.service.ai;

import com.smartai.codeassistant.config.AiProperties;
import com.smartai.codeassistant.dto.AnalysisRequest;
import com.smartai.codeassistant.dto.AnalysisResponse;
import com.smartai.codeassistant.dto.ChatRequest;
import com.smartai.codeassistant.dto.ChatResponse;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

@Service
public class AiServiceRouter {

    private final AiProperties aiProperties;
    private final GeminiAiService geminiAiService;
    private final GroqAiService groqAiService;
    private final DeterministicDemoAiService demoAiService;

    @Autowired
    public AiServiceRouter(
            AiProperties aiProperties,
            GeminiAiService geminiAiService,
            GroqAiService groqAiService,
            ObjectProvider<DeterministicDemoAiService> demoAiService
    ) {
        this.aiProperties = aiProperties;
        this.geminiAiService = geminiAiService;
        this.groqAiService = groqAiService;
        this.demoAiService = demoAiService.getIfAvailable();
    }

    public AiServiceRouter(
            AiProperties aiProperties,
            GeminiAiService geminiAiService,
            GroqAiService groqAiService,
            DeterministicDemoAiService demoAiService
    ) {
        this.aiProperties = aiProperties;
        this.geminiAiService = geminiAiService;
        this.groqAiService = groqAiService;
        this.demoAiService = demoAiService;
    }

    public AiProviderService getActiveService() {
        return switch (aiProperties.getProvider()) {
            case "gemini" -> geminiAiService;
            case "groq" -> groqAiService;
            case "demo" -> {
                if (demoAiService == null) {
                    throw new IllegalStateException("Demo AI provider is available only in the test profile");
                }
                yield demoAiService;
            }
            default -> throw new IllegalStateException("Unsupported AI provider configured");
        };
    }

    public AnalysisResponse executeAnalysis(String taskType, AnalysisRequest request) {
        return getActiveService().analyze(taskType, request);
    }

    public ChatResponse executeChat(ChatRequest request) {
        return getActiveService().chat(request);
    }

    public boolean isAiConfigured() {
        return aiProperties.isConfigured();
    }

    public boolean isDemoMode() {
        return "demo".equals(aiProperties.getProvider());
    }

    public String getActiveProviderName() {
        return getActiveService().getProviderName();
    }

    public String getActiveModelName() {
        return getActiveService().getModelName();
    }
}
