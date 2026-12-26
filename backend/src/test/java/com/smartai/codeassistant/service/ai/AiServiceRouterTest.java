package com.smartai.codeassistant.service.ai;

import com.smartai.codeassistant.config.AiProperties;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class AiServiceRouterTest {

    private final GeminiAiService gemini = new GeminiAiService(new AiProperties());
    private final GroqAiService groq = new GroqAiService(new AiProperties());
    private final DeterministicDemoAiService demo = new DeterministicDemoAiService();

    @Test
    void routesExplicitGroqProviderToGroqWithoutRequiringGeminiKey() {
        AiProperties properties = new AiProperties();
        properties.setEnabled(true);
        properties.setProvider("groq");
        properties.setGroqApiKey("configured");
        properties.setGroqModel("model");

        AiServiceRouter router = new AiServiceRouter(properties, gemini, groq, demo);

        assertSame(groq, router.getActiveService());
        assertTrue(router.isAiConfigured());
    }

    @Test
    void defaultsToGroqWhenNoProviderIsSpecified() {
        AiProperties properties = new AiProperties();
        properties.setEnabled(true);
        properties.setGroqApiKey("configured");
        properties.setGroqModel("model");

        AiServiceRouter router = new AiServiceRouter(properties, gemini, groq, demo);

        assertEquals("groq", properties.getProvider());
        assertSame(groq, router.getActiveService());
    }

    @Test
    void routesGeminiWhenItIsExplicitlySelected() {
        AiProperties properties = new AiProperties();
        properties.setEnabled(true);
        properties.setProvider("gemini");
        properties.setApiKey("configured");

        AiServiceRouter router = new AiServiceRouter(properties, gemini, groq, demo);

        assertSame(gemini, router.getActiveService());
        assertTrue(router.isAiConfigured());
    }

    @Test
    void explicitDemoModeRequiresTestProfileProvider() {
        AiProperties properties = new AiProperties();
        properties.setProvider("demo");
        AiServiceRouter router = new AiServiceRouter(
                properties, gemini, groq, (DeterministicDemoAiService) null);

        assertThrows(IllegalStateException.class, router::getActiveService);
    }

    @Test
    void groqCanBeSelectedWithoutGeminiCredentials() {
        AiProperties properties = new AiProperties();
        properties.setEnabled(true);
        properties.setGroqApiKey("configured");
        properties.setGroqModel("model");

        AiServiceRouter router = new AiServiceRouter(properties, gemini, groq, demo);

        assertEquals("groq", properties.getProvider());
        assertSame(groq, router.getActiveService());
    }

    @Test
    void rejectsUnknownProvidersInsteadOfSilentlyReturningDemoData() {
        AiProperties properties = new AiProperties();
        properties.setEnabled(true);
        properties.setProvider("unknown");
        AiServiceRouter router = new AiServiceRouter(properties, gemini, groq, demo);

        assertThrows(IllegalStateException.class, router::getActiveService);
    }

    @Test
    void disabledLiveProviderDoesNotSilentlyRouteToDemo() {
        AiProperties properties = new AiProperties();
        AiServiceRouter router = new AiServiceRouter(properties, gemini, groq, demo);

        assertSame(groq, router.getActiveService());
        assertFalse(router.isAiConfigured());
        assertFalse(router.isDemoMode());
        assertThrows(AiProviderException.class, () ->
                router.executeAnalysis("explain", new com.smartai.codeassistant.dto.AnalysisRequest()));
    }

    @Test
    void onlyExplicitDemoProviderSelectsDeterministicResponses() {
        AiProperties properties = new AiProperties();
        properties.setProvider("demo");
        AiServiceRouter router = new AiServiceRouter(properties, gemini, groq, demo);

        assertSame(demo, router.getActiveService());
        assertTrue(router.isDemoMode());
    }
}
