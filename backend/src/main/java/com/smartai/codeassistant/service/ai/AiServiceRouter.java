package com.smartai.codeassistant.service.ai;

import com.smartai.codeassistant.config.AiProperties;
import com.smartai.codeassistant.dto.AnalysisRequest;
import com.smartai.codeassistant.dto.AnalysisResponse;
import com.smartai.codeassistant.dto.ChatRequest;
import com.smartai.codeassistant.dto.ChatResponse;
import org.springframework.stereotype.Service;

@Service
public class AiServiceRouter {

    private final AiProperties aiProperties;
    private final GeminiAiService geminiAiService;
    private final DeterministicDemoAiService demoAiService;

    public AiServiceRouter(AiProperties aiProperties, GeminiAiService geminiAiService, DeterministicDemoAiService demoAiService) {
        this.aiProperties = aiProperties;
        this.geminiAiService = geminiAiService;
        this.demoAiService = demoAiService;
    }

    public AiProviderService getActiveService() {
        if (aiProperties.isConfigured()) {
            return geminiAiService;
        }
        return demoAiService;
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

    public String getActiveProviderName() {
        return getActiveService().getProviderName();
    }

    public String getActiveModelName() {
        return getActiveService().getModelName();
    }
}
