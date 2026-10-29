package com.smartai.codeassistant.controller;

import com.smartai.codeassistant.dto.AnalysisRequest;
import com.smartai.codeassistant.dto.AnalysisResponse;
import com.smartai.codeassistant.service.ai.AiServiceRouter;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analysis")
public class AnalysisController {

    private final AiServiceRouter aiRouter;

    public AnalysisController(AiServiceRouter aiRouter) {
        this.aiRouter = aiRouter;
    }

    @PostMapping("/explain")
    public ResponseEntity<AnalysisResponse> explainCode(@Valid @RequestBody AnalysisRequest request) {
        AnalysisResponse response = aiRouter.executeAnalysis("explain", request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/debug")
    public ResponseEntity<AnalysisResponse> debugCode(@Valid @RequestBody AnalysisRequest request) {
        AnalysisResponse response = aiRouter.executeAnalysis("debug", request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/improve")
    public ResponseEntity<AnalysisResponse> improveCode(@Valid @RequestBody AnalysisRequest request) {
        AnalysisResponse response = aiRouter.executeAnalysis("improve", request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/tests")
    public ResponseEntity<AnalysisResponse> generateTests(@Valid @RequestBody AnalysisRequest request) {
        AnalysisResponse response = aiRouter.executeAnalysis("tests", request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/complexity")
    public ResponseEntity<AnalysisResponse> analyzeComplexity(@Valid @RequestBody AnalysisRequest request) {
        AnalysisResponse response = aiRouter.executeAnalysis("complexity", request);
        return ResponseEntity.ok(response);
    }
}
