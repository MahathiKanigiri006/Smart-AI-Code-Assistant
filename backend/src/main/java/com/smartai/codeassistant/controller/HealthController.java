package com.smartai.codeassistant.controller;

import com.smartai.codeassistant.dto.HealthResponse;
import com.smartai.codeassistant.service.ai.AiServiceRouter;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class HealthController {

    private final AiServiceRouter aiRouter;

    public HealthController(AiServiceRouter aiRouter) {
        this.aiRouter = aiRouter;
    }

    @GetMapping("/health")
    public ResponseEntity<HealthResponse> checkHealth() {
        boolean configured = aiRouter.isAiConfigured();
        String mode = aiRouter.isDemoMode() ? "Demo Mode" : configured ? "Live AI" : "AI Unavailable";
        HealthResponse response = new HealthResponse(
                "UP",
                configured,
                aiRouter.getActiveProviderName(),
                aiRouter.getActiveModelName(),
                mode
        );
        return ResponseEntity.ok(response);
    }
}
