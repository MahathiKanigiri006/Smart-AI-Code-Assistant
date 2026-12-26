package com.smartai.codeassistant.service;

import com.smartai.codeassistant.dto.WorkspaceRequest;
import com.smartai.codeassistant.dto.WorkspaceResponse;
import com.smartai.codeassistant.model.Workspace;
import com.smartai.codeassistant.repository.AppUserRepository;
import com.smartai.codeassistant.repository.WorkspaceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class WorkspaceService {

    private final WorkspaceRepository workspaceRepository;
    private final AppUserRepository userRepository;

    public WorkspaceService(WorkspaceRepository workspaceRepository, AppUserRepository userRepository) {
        this.workspaceRepository = workspaceRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public WorkspaceResponse get(UUID userId) {
        Workspace workspace = workspaceRepository.findByUser_Id(userId)
                .orElseGet(() -> workspaceRepository.save(new Workspace(
                        UUID.randomUUID(),
                        userRepository.getReferenceById(userId),
                        "My Workspace",
                        "java",
                        ""
                )));
        return toResponse(workspace);
    }

    @Transactional
    public WorkspaceResponse update(UUID userId, WorkspaceRequest request) {
        Workspace workspace = workspaceRepository.findByUser_Id(userId).orElse(null);
        if (workspace == null) {
            workspace = new Workspace(
                        UUID.randomUUID(),
                        userRepository.getReferenceById(userId),
                        request.title().trim(),
                        request.language().trim().toLowerCase(),
                        request.sourceCode() == null ? "" : request.sourceCode()
            );
        } else {
            workspace.update(
                    request.title().trim(),
                    request.language().trim().toLowerCase(),
                    request.sourceCode() == null ? "" : request.sourceCode()
            );
        }
        return toResponse(workspaceRepository.save(workspace));
    }

    private WorkspaceResponse toResponse(Workspace workspace) {
        return new WorkspaceResponse(
                workspace.getId(),
                workspace.getTitle(),
                workspace.getLanguage(),
                workspace.getSourceCode(),
                workspace.getUpdatedAt()
        );
    }
}
