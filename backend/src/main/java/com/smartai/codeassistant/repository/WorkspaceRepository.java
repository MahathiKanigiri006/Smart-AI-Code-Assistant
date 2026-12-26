package com.smartai.codeassistant.repository;

import com.smartai.codeassistant.model.Workspace;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface WorkspaceRepository extends JpaRepository<Workspace, UUID> {
    Optional<Workspace> findByUser_Id(UUID userId);
}
