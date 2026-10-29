package com.smartai.codeassistant.service.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartai.codeassistant.config.AiProperties;
import com.smartai.codeassistant.dto.AnalysisRequest;
import com.smartai.codeassistant.dto.AnalysisResponse;
import com.smartai.codeassistant.dto.ChatRequest;
import com.smartai.codeassistant.dto.ChatResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;

@Service("geminiAiService")
public class GeminiAiService implements AiProviderService {

    private static final Logger logger = LoggerFactory.getLogger(GeminiAiService.class);
    private static final String GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/";

    private final AiProperties aiProperties;
    private final DeterministicDemoAiService demoFallback;
    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    public GeminiAiService(AiProperties aiProperties, DeterministicDemoAiService demoFallback) {
        this.aiProperties = aiProperties;
        this.demoFallback = demoFallback;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
        this.objectMapper = new ObjectMapper();
    }

    @Override
    public boolean isAvailable() {
        return aiProperties.isConfigured();
    }

    @Override
    public String getProviderName() {
        return "Google Gemini";
    }

    @Override
    public String getModelName() {
        return aiProperties.getModel();
    }

    @Override
    public AnalysisResponse analyze(String taskType, AnalysisRequest request) {
        if (!isAvailable()) {
            logger.info("Gemini AI is not configured or disabled. Delegating to demo fallback.");
            return demoFallback.analyze(taskType, request);
        }

        try {
            String prompt = buildAnalysisPrompt(taskType, request.getLanguage(), request.getCode());
            String rawAiText = callGeminiApi(prompt);

            // Attempt to parse AI response into structured map
            Map<String, Object> parsedResult = parseAiResponse(rawAiText, taskType, request.getLanguage(), request.getCode());

            return new AnalysisResponse(
                    true,
                    request.getLanguage(),
                    taskType,
                    false, // Real AI response!
                    "Google Gemini (" + aiProperties.getModel() + ")",
                    parsedResult
            );

        } catch (Exception e) {
            logger.error("Failed to execute Gemini AI call: {}. Falling back to demo mode.", e.getMessage());
            AnalysisResponse fallback = demoFallback.analyze(taskType, request);
            fallback.setModelUsed("Demo Mode (Fallback after provider error: " + e.getMessage() + ")");
            return fallback;
        }
    }

    @Override
    public ChatResponse chat(ChatRequest request) {
        if (!isAvailable()) {
            return demoFallback.chat(request);
        }

        try {
            String prompt = buildChatPrompt(request);
            String rawAiText = callGeminiApi(prompt);

            return new ChatResponse(
                    true,
                    rawAiText,
                    false, // Real AI response!
                    "Google Gemini (" + aiProperties.getModel() + ")"
            );

        } catch (Exception e) {
            logger.error("Failed to execute Gemini chat call: {}. Falling back to demo mode.", e.getMessage());
            ChatResponse fallback = demoFallback.chat(request);
            fallback.setModelUsed("Demo Mode (Fallback after provider error: " + e.getMessage() + ")");
            return fallback;
        }
    }

    private String callGeminiApi(String promptText) throws Exception {
        String endpoint = GEMINI_API_URL + aiProperties.getModel() + ":generateContent?key=" + aiProperties.getApiKey();

        // Construct Gemini REST Request Body
        Map<String, Object> textPart = Map.of("text", promptText);
        Map<String, Object> parts = Map.of("parts", List.of(textPart));
        Map<String, Object> contents = Map.of("contents", List.of(parts));

        Map<String, Object> generationConfig = Map.of(
                "temperature", aiProperties.getTemperature(),
                "maxOutputTokens", aiProperties.getMaxTokens()
        );

        Map<String, Object> requestPayload = Map.of(
                "contents", List.of(parts),
                "generationConfig", generationConfig
        );

        String jsonBody = objectMapper.writeValueAsString(requestPayload);

        HttpRequest httpRequest = HttpRequest.newBuilder()
                .uri(URI.create(endpoint))
                .header("Content-Type", "application/json")
                .timeout(Duration.ofSeconds(25))
                .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                .build();

        HttpResponse<String> httpResponse = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());

        if (httpResponse.statusCode() != 200) {
            throw new RuntimeException("Gemini API returned HTTP " + httpResponse.statusCode() + ": " + httpResponse.body());
        }

        JsonNode rootNode = objectMapper.readTree(httpResponse.body());
        JsonNode candidates = rootNode.path("candidates");
        if (candidates.isArray() && !candidates.isEmpty()) {
            JsonNode textNode = candidates.get(0).path("content").path("parts").get(0).path("text");
            if (!textNode.isMissingNode()) {
                return textNode.asText();
            }
        }

        throw new RuntimeException("Unexpected Gemini API response structure: " + httpResponse.body());
    }

    private String buildAnalysisPrompt(String taskType, String language, String code) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are an expert software engineer and code assistant.\n");
        sb.append("Task: ").append(taskType.toUpperCase()).append("\n");
        sb.append("Programming Language: ").append(language).append("\n\n");
        sb.append("Source Code to analyze:\n```").append(language).append("\n").append(code).append("\n```\n\n");

        sb.append("Please respond in clean JSON format according to the task:\n");
        switch (taskType.toLowerCase()) {
            case "explain":
                sb.append("JSON schema: {\"summary\": \"...\", \"purpose\": \"...\", \"stepByStep\": [\"...\"], \"functionsAndVariables\": [\"...\"], \"expectedBehavior\": \"...\", \"edgeCases\": [\"...\"], \"complexity\": {\"timeComplexity\": \"...\", \"spaceComplexity\": \"...\"}}");
                break;
            case "debug":
                sb.append("JSON schema: {\"summary\": \"...\", \"issues\": [{\"severity\": \"CRITICAL|HIGH|MEDIUM|LOW\", \"title\": \"...\", \"location\": \"...\", \"explanation\": \"...\", \"suggestedFix\": \"...\"}], \"correctedCode\": \"...\", \"remainingUncertainty\": \"...\"}");
                break;
            case "improve":
                sb.append("JSON schema: {\"summary\": \"...\", \"refactoredCode\": \"...\", \"changes\": [\"...\"]}");
                break;
            case "tests":
                sb.append("JSON schema: {\"summary\": \"...\", \"framework\": \"...\", \"testCode\": \"...\"}");
                break;
            case "complexity":
                sb.append("JSON schema: {\"summary\": \"...\", \"timeComplexity\": \"...\", \"spaceComplexity\": \"...\", \"notes\": \"...\"}");
                break;
            default:
                sb.append("JSON schema: {\"summary\": \"...\", \"details\": \"...\"}");
                break;
        }
        sb.append("\nReturn ONLY the JSON object, without backticks or markdown fences.");
        return sb.toString();
    }

    private String buildChatPrompt(ChatRequest request) {
        StringBuilder sb = new StringBuilder();
        sb.append("You are Smart AI Code Assistant, an expert developer companion.\n");
        if (request.getContextCode() != null && !request.getContextCode().isBlank()) {
            sb.append("User is currently working on this code context in ")
              .append(request.getLanguage() != null ? request.getLanguage() : "code")
              .append(":\n```\n")
              .append(request.getContextCode())
              .append("\n```\n\n");
        }
        sb.append("User Question: ").append(request.getMessage()).append("\n\n");
        sb.append("Answer helpfully with clear markdown explanations and code examples where appropriate.");
        return sb.toString();
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> parseAiResponse(String rawText, String taskType, String language, String code) {
        try {
            // Strip potential markdown ```json ... ``` wrapper
            String clean = rawText.trim();
            if (clean.startsWith("```json")) {
                clean = clean.substring(7);
            } else if (clean.startsWith("```")) {
                clean = clean.substring(3);
            }
            if (clean.endsWith("```")) {
                clean = clean.substring(0, clean.length() - 3);
            }
            clean = clean.trim();

            return objectMapper.readValue(clean, Map.class);
        } catch (Exception e) {
            logger.warn("Could not parse AI output as strict JSON, wrapping in standard structure: {}", e.getMessage());
            Map<String, Object> fallbackMap = new LinkedHashMap<>();
            fallbackMap.put("summary", "AI Generated " + taskType.toUpperCase() + " Analysis");
            fallbackMap.put("content", rawText);
            if (taskType.equalsIgnoreCase("improve")) {
                fallbackMap.put("refactoredCode", rawText);
            } else if (taskType.equalsIgnoreCase("tests")) {
                fallbackMap.put("testCode", rawText);
            }
            return fallbackMap;
        }
    }
}
