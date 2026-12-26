package com.smartai.codeassistant.controller;

import com.smartai.codeassistant.dto.AnalysisHistoryResponse;
import com.smartai.codeassistant.service.AnalysisHistoryService;
import com.smartai.codeassistant.service.auth.CurrentUserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/history")
public class AnalysisHistoryController {

    private final AnalysisHistoryService historyService;
    private final CurrentUserService currentUserService;

    public AnalysisHistoryController(
            AnalysisHistoryService historyService,
            CurrentUserService currentUserService
    ) {
        this.historyService = historyService;
        this.currentUserService = currentUserService;
    }

    @GetMapping
    public List<AnalysisHistoryResponse> list() {
        return historyService.list(currentUserService.userId());
    }

    @DeleteMapping
    public ResponseEntity<Void> deleteAll() {
        historyService.deleteAll(currentUserService.userId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}")
    public AnalysisHistoryResponse get(@PathVariable UUID id) {
        return historyService.get(currentUserService.userId(), id);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable UUID id) {
        historyService.delete(currentUserService.userId(), id);
        return ResponseEntity.noContent().build();
    }
}
