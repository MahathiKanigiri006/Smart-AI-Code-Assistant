package com.smartai.codeassistant.service.ai;

import com.smartai.codeassistant.dto.AnalysisRequest;
import com.smartai.codeassistant.dto.AnalysisResponse;
import com.smartai.codeassistant.dto.ChatRequest;
import com.smartai.codeassistant.dto.ChatResponse;

/**
 * Common service interface for AI providers (Google Gemini, OpenAI, Claude, or Demo Mode).
 */
public interface AiProviderService {

    /**
     * Executes code analysis task (explain, debug, improve, tests, complexity).
     */
    AnalysisResponse analyze(String taskType, AnalysisRequest request);

    /**
     * Executes conversational developer chat.
     */
    ChatResponse chat(ChatRequest request);

    /**
     * Returns true if provider is active and credentials are valid.
     */
    boolean isAvailable();

    /**
     * Provider identification name (e.g., "gemini", "demo").
     */
    String getProviderName();

    /**
     * Configured model identifier (e.g., "gemini-1.5-flash").
     */
    String getModelName();
}
