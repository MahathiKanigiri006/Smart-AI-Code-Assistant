package com.smartai.codeassistant.service.ai;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import com.smartai.codeassistant.config.AiProperties;
import com.smartai.codeassistant.dto.AnalysisRequest;
import com.smartai.codeassistant.dto.AnalysisResponse;
import com.smartai.codeassistant.dto.ChatRequest;
import com.smartai.codeassistant.dto.ChatResponse;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;

import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.*;

class GroqAiServiceTest {

    private final JsonMapper objectMapper = JsonMapper.builder().build();
    private final AtomicReference<String> authorization = new AtomicReference<>();
    private final AtomicReference<String> requestBody = new AtomicReference<>();
    private final AtomicReference<String> responseContent =
            new AtomicReference<>("{\"summary\":\"actual Groq result\"}");
    private final AtomicInteger responseStatus = new AtomicInteger(200);
    private HttpServer server;
    private GroqAiService service;
    private AiProperties properties;

    @BeforeEach
    void setUp() throws Exception {
        authorization.set(null);
        requestBody.set(null);
        responseContent.set("{\"summary\":\"actual Groq result\"}");
        responseStatus.set(200);
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/chat/completions", exchange -> {
            authorization.set(exchange.getRequestHeaders().getFirst("Authorization"));
            requestBody.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            byte[] body = objectMapper.writeValueAsBytes(java.util.Map.of(
                    "choices",
                    java.util.List.of(java.util.Map.of(
                            "message",
                            java.util.Map.of("content", responseContent.get())
                    ))
            ));
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            exchange.sendResponseHeaders(responseStatus.get(), body.length);
            exchange.getResponseBody().write(body);
            exchange.close();
        });
        server.start();

        properties = new AiProperties();
        properties.setEnabled(true);
        properties.setProvider("groq");
        properties.setGroqApiKey("test-api-key");
        properties.setGroqModel("test-model");
        properties.setGroqApiUrl("http://127.0.0.1:" + server.getAddress().getPort() + "/chat/completions");
        service = new GroqAiService(properties);
    }

    @AfterEach
    void tearDown() {
        if (server != null) {
            server.stop(0);
        }
    }

    @Test
    void sendsAnalysisToGroqAndMapsItsResponse() throws Exception {
        AnalysisResponse response = service.analyze(
                "explain",
                new AnalysisRequest("java", "class Sample {}")
        );

        JsonNode payload = objectMapper.readTree(requestBody.get());
        assertEquals("Bearer test-api-key", authorization.get());
        assertEquals("test-model", payload.path("model").asText());
        assertTrue(payload.path("messages").get(1).path("content").asText().contains("class Sample {}"));
        assertTrue(response.isSuccess());
        assertFalse(response.isDemoMode());
        assertEquals("Groq (test-model)", response.getModelUsed());
        assertEquals("actual Groq result", ((java.util.Map<?, ?>) response.getResult()).get("summary"));
    }

    @Test
    void sendsChatToGroqAndMapsItsResponse() throws Exception {
        ChatResponse response = service.chat(new ChatRequest("Explain this code"));

        assertEquals("Bearer test-api-key", authorization.get());
        assertTrue(requestBody.get().contains("Explain this code"));
        assertTrue(response.isSuccess());
        assertFalse(response.isDemoMode());
        assertEquals("{\"summary\":\"actual Groq result\"}", response.getReply());
    }

    @Test
    void providerErrorsAreNotReplacedWithDemoResponses() {
        responseStatus.set(503);

        AiProviderException exception = assertThrows(
                AiProviderException.class,
                () -> service.chat(new ChatRequest("Explain this code"))
        );

        assertEquals(502, exception.getStatus().value());
    }

    @Test
    void mapsInvalidCredentialsAndRateLimitsToActionableErrors() {
        responseStatus.set(401);
        AiProviderException invalidKey = assertThrows(
                AiProviderException.class,
                () -> service.chat(new ChatRequest("Explain this code"))
        );
        assertEquals(502, invalidKey.getStatus().value());
        assertTrue(invalidKey.getMessage().contains("GROQ_API_KEY"));

        responseStatus.set(429);
        AiProviderException rateLimit = assertThrows(
                AiProviderException.class,
                () -> service.chat(new ChatRequest("Explain this code"))
        );
        assertEquals(429, rateLimit.getStatus().value());
        assertTrue(rateLimit.getMessage().contains("rate limiting"));
    }

    @Test
    void rejectsMalformedProviderAnalysisInsteadOfReturningFabricatedStructuredData() {
        responseContent.set("not valid JSON");

        AiProviderException exception = assertThrows(
                AiProviderException.class,
                () -> service.analyze("explain", new AnalysisRequest("java", "class Sample {}"))
        );

        assertEquals(502, exception.getStatus().value());
        assertTrue(exception.getMessage().contains("invalid analysis response"));
    }

    @Test
    @EnabledIfSystemProperty(named = "groq.live", matches = "true")
    void liveRequestUsesConfiguredGroqProvider() {
        String apiKey = System.getenv("GROQ_API_KEY");
        String model = System.getenv("GROQ_MODEL");
        assertNotNull(apiKey);
        assertFalse(apiKey.isBlank());
        assertNotNull(model);
        assertFalse(model.isBlank());

        properties.setGroqApiKey(apiKey);
        properties.setGroqModel(model);
        properties.setGroqApiUrl("https://api.groq.com/openai/v1/chat/completions");
        service = new GroqAiService(properties);

        ChatResponse response = service.chat(
                new ChatRequest("Reply with exactly GROQ_LIVE_VERIFIED and no other text.")
        );

        assertTrue(response.isSuccess());
        assertFalse(response.isDemoMode());
        assertEquals("Groq (" + model + ")", response.getModelUsed());
        assertTrue(response.getReply().contains("GROQ_LIVE_VERIFIED"));
    }
}
