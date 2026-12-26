package com.smartai.codeassistant.service.ai;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.core.JacksonException;
import com.smartai.codeassistant.config.AiProperties;
import com.smartai.codeassistant.dto.AnalysisRequest;
import com.smartai.codeassistant.dto.AnalysisResponse;
import com.smartai.codeassistant.dto.ChatRequest;
import com.smartai.codeassistant.dto.ChatResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.io.IOException;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service("groqAiService")
public class GroqAiService implements AiProviderService {

    private static final Logger logger = LoggerFactory.getLogger(GroqAiService.class);

    private final AiProperties aiProperties;
    private final HttpClient httpClient;
    private final JsonMapper objectMapper;

    public GroqAiService(AiProperties aiProperties) {
        this.aiProperties = aiProperties;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
        this.objectMapper = JsonMapper.builder().build();
    }

    @Override
    public boolean isAvailable() {
        return aiProperties.isGroqConfigured();
    }

    @Override
    public String getProviderName() {
        return "Groq";
    }

    @Override
    public String getModelName() {
        return aiProperties.getGroqModel();
    }

    @Override
    public AnalysisResponse analyze(String taskType, AnalysisRequest request) {
        String rawText = requestCompletion(
                buildAnalysisMessages(taskType, request.getLanguage(), request.getCode())
        );
        return new AnalysisResponse(
                true,
                request.getLanguage(),
                taskType,
                false,
                getProviderName() + " (" + getModelName() + ")",
                parseAiResponse(rawText)
        );
    }

    @Override
    public ChatResponse chat(ChatRequest request) {
        String rawText = requestCompletion(buildChatMessages(request));
        return new ChatResponse(
                true,
                rawText,
                false,
                getProviderName() + " (" + getModelName() + ")"
        );
    }

    private String requestCompletion(List<Map<String, String>> messages) {
        if (!isAvailable()) {
            throw new AiProviderException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Groq is selected but AI_ENABLED, GROQ_API_KEY, or GROQ_MODEL is not configured"
            );
        }

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("model", aiProperties.getGroqModel());
        payload.put("messages", messages);
        payload.put("temperature", aiProperties.getTemperature());
        payload.put("max_tokens", aiProperties.getMaxTokens());

        try {
            String json = objectMapper.writeValueAsString(payload);
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(aiProperties.getGroqApiUrl()))
                    .header("Authorization", "Bearer " + aiProperties.getGroqApiKey())
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(30))
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                logger.warn("Groq returned HTTP {}", response.statusCode());
                if (response.statusCode() == 401 || response.statusCode() == 403) {
                    throw new AiProviderException(
                            HttpStatus.BAD_GATEWAY,
                            "Groq rejected the configured credentials. Check GROQ_API_KEY on the server."
                    );
                }
                if (response.statusCode() == 429) {
                    throw new AiProviderException(
                            HttpStatus.TOO_MANY_REQUESTS,
                            "Groq is rate limiting requests. Please wait and try again."
                    );
                }
                throw new AiProviderException(
                        HttpStatus.BAD_GATEWAY,
                        "Groq could not complete the request. Please try again shortly."
                );
            }

            JsonNode content = objectMapper.readTree(response.body())
                    .path("choices").path(0).path("message").path("content");
            if (!content.isTextual() || content.asText().isBlank()) {
                throw new AiProviderException(
                        HttpStatus.BAD_GATEWAY,
                        "Groq returned an empty or unsupported response"
                );
            }
            return content.asText();
        } catch (AiProviderException ex) {
            throw ex;
        } catch (HttpTimeoutException ex) {
            throw new AiProviderException(HttpStatus.GATEWAY_TIMEOUT, "Groq took too long to respond. Please retry.");
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new AiProviderException(HttpStatus.BAD_GATEWAY, "Groq request was interrupted");
        } catch (IOException | IllegalArgumentException ex) {
            logger.warn("Groq request failed: {}", ex.getClass().getSimpleName());
            throw new AiProviderException(HttpStatus.BAD_GATEWAY, "Groq request failed");
        }
    }

    private List<Map<String, String>> buildAnalysisMessages(String taskType, String language, String code) {
        StringBuilder prompt = new StringBuilder()
                .append("Task: ").append(taskType.toUpperCase()).append('\n')
                .append("Programming language: ").append(language).append("\n\n")
                .append("Analyze the following source code without executing it:\n```")
                .append(language).append('\n').append(code).append("\n```\n\n")
                .append("Return only a JSON object matching this task:\n");

        switch (taskType.toLowerCase()) {
            case "explain" -> prompt.append("{\"summary\":\"...\",\"purpose\":\"...\",\"stepByStep\":[\"...\"],\"functionsAndVariables\":[\"...\"],\"expectedBehavior\":\"...\",\"edgeCases\":[\"...\"],\"complexity\":{\"timeComplexity\":\"...\",\"spaceComplexity\":\"...\"}}");
            case "debug" -> prompt.append("{\"summary\":\"...\",\"issues\":[{\"severity\":\"CRITICAL|HIGH|MEDIUM|LOW\",\"title\":\"...\",\"location\":\"...\",\"explanation\":\"...\",\"suggestedFix\":\"...\"}],\"correctedCode\":\"...\",\"remainingUncertainty\":\"...\"}");
            case "improve" -> prompt.append("{\"summary\":\"...\",\"refactoredCode\":\"...\",\"changes\":[\"...\"]}");
            case "tests" -> prompt.append("{\"summary\":\"...\",\"framework\":\"...\",\"testCode\":\"...\"}");
            case "complexity" -> prompt.append("{\"summary\":\"...\",\"timeComplexity\":\"...\",\"spaceComplexity\":\"...\",\"notes\":\"...\"}");
            default -> prompt.append("{\"summary\":\"...\",\"details\":\"...\"}");
        }

        return List.of(
                Map.of("role", "system", "content", "You are an expert software engineer. Return valid JSON only."),
                Map.of("role", "user", "content", prompt.toString())
        );
    }

    private List<Map<String, String>> buildChatMessages(ChatRequest request) {
        List<Map<String, String>> messages = new ArrayList<>();
        messages.add(Map.of(
                "role", "system",
                "content", "You are Smart AI Code Assistant, an expert developer companion. Answer accurately and clearly."
        ));
        if (request.getHistory() != null) {
            request.getHistory().stream()
                    .filter(item -> item != null && item.get("content") != null)
                    .filter(item -> "user".equals(item.get("role")) || "assistant".equals(item.get("role")))
                    .forEach(item -> messages.add(Map.of(
                            "role", item.get("role"),
                            "content", item.get("content")
                    )));
        }

        String content = request.getMessage();
        if (request.getContextCode() != null && !request.getContextCode().isBlank()) {
            content += "\n\nCode context (" + safeLanguage(request.getLanguage()) + "):\n```\n"
                    + request.getContextCode() + "\n```";
        }
        messages.add(Map.of("role", "user", "content", content));
        return messages;
    }

    private Map<String, Object> parseAiResponse(String rawText) {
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

        try {
            return objectMapper.readValue(clean, objectMapper.getTypeFactory()
                    .constructMapType(LinkedHashMap.class, String.class, Object.class));
        } catch (JacksonException ex) {
            logger.warn("Groq returned a response that was not valid JSON");
            throw new AiProviderException(
                    HttpStatus.BAD_GATEWAY,
                    "Groq returned an invalid analysis response. Please retry."
            );
        }
    }

    private static String safeLanguage(String language) {
        return language == null || language.isBlank() ? "code" : language;
    }
}
