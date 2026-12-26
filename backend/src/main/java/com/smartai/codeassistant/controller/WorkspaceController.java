package com.smartai.codeassistant.controller;

import com.smartai.codeassistant.dto.WorkspaceRequest;
import com.smartai.codeassistant.dto.WorkspaceResponse;
import com.smartai.codeassistant.service.WorkspaceService;
import com.smartai.codeassistant.service.auth.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/workspace")
public class WorkspaceController {

    private final WorkspaceService workspaceService;
    private final CurrentUserService currentUserService;

    public WorkspaceController(WorkspaceService workspaceService, CurrentUserService currentUserService) {
        this.workspaceService = workspaceService;
        this.currentUserService = currentUserService;
    }

    @GetMapping
    public WorkspaceResponse get() {
        return workspaceService.get(currentUserService.userId());
    }

    @PutMapping
    public WorkspaceResponse update(@Valid @RequestBody WorkspaceRequest request) {
        return workspaceService.update(currentUserService.userId(), request);
    }
}
