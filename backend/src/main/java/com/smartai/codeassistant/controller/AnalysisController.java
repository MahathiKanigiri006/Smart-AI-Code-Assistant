package com.smartai.codeassistant.controller;

import com.smartai.codeassistant.dto.AnalysisRequest;
import com.smartai.codeassistant.dto.AnalysisResponse;
import com.smartai.codeassistant.service.ai.AiServiceRouter;
import com.smartai.codeassistant.service.AnalysisHistoryService;
import com.smartai.codeassistant.service.AiRequestHistoryService;
import com.smartai.codeassistant.service.auth.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/analysis")
public class AnalysisController {

    private final AiServiceRouter aiRouter;
    private final AnalysisHistoryService historyService;
    private final AiRequestHistoryService aiRequestHistoryService;
    private final CurrentUserService currentUserService;

    public AnalysisController(
            AiServiceRouter aiRouter,
            AnalysisHistoryService historyService,
            AiRequestHistoryService aiRequestHistoryService,
            CurrentUserService currentUserService
    ) {
        this.aiRouter = aiRouter;
        this.historyService = historyService;
        this.aiRequestHistoryService = aiRequestHistoryService;
        this.currentUserService = currentUserService;
    }

    @PostMapping("/explain")
    public ResponseEntity<AnalysisResponse> explainCode(@Valid @RequestBody AnalysisRequest request) {
        AnalysisResponse response = aiRouter.executeAnalysis("explain", request);
        UUID userId = currentUserService.userId();
        aiRequestHistoryService.record(userId, "explain", response.getModelUsed());
        historyService.save(userId, "explain", request, response);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/debug")
    public ResponseEntity<AnalysisResponse> debugCode(@Valid @RequestBody AnalysisRequest request) {
        AnalysisResponse response = aiRouter.executeAnalysis("debug", request);
        UUID userId = currentUserService.userId();
        aiRequestHistoryService.record(userId, "debug", response.getModelUsed());
        historyService.save(userId, "debug", request, response);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/improve")
    public ResponseEntity<AnalysisResponse> improveCode(@Valid @RequestBody AnalysisRequest request) {
        AnalysisResponse response = aiRouter.executeAnalysis("improve", request);
        UUID userId = currentUserService.userId();
        aiRequestHistoryService.record(userId, "improve", response.getModelUsed());
        historyService.save(userId, "improve", request, response);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/tests")
    public ResponseEntity<AnalysisResponse> generateTests(@Valid @RequestBody AnalysisRequest request) {
        AnalysisResponse response = aiRouter.executeAnalysis("tests", request);
        UUID userId = currentUserService.userId();
        aiRequestHistoryService.record(userId, "tests", response.getModelUsed());
        historyService.save(userId, "tests", request, response);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/complexity")
    public ResponseEntity<AnalysisResponse> analyzeComplexity(@Valid @RequestBody AnalysisRequest request) {
        AnalysisResponse response = aiRouter.executeAnalysis("complexity", request);
        UUID userId = currentUserService.userId();
        aiRequestHistoryService.record(userId, "complexity", response.getModelUsed());
        historyService.save(userId, "complexity", request, response);
        return ResponseEntity.ok(response);
    }
}
