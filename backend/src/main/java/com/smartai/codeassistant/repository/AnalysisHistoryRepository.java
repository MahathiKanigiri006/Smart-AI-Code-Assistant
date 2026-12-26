package com.smartai.codeassistant.repository;

import com.smartai.codeassistant.model.AnalysisHistoryEntry;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AnalysisHistoryRepository extends JpaRepository<AnalysisHistoryEntry, UUID> {
    Page<AnalysisHistoryEntry> findAllByUser_IdOrderByCreatedAtDesc(UUID userId, Pageable pageable);
    List<AnalysisHistoryEntry> findTop5ByUser_IdOrderByCreatedAtDesc(UUID userId);
    long countByUser_Id(UUID userId);
    long countByUser_IdAndTaskType(UUID userId, String taskType);
    Optional<AnalysisHistoryEntry> findByIdAndUser_Id(UUID id, UUID userId);
    long deleteByIdAndUser_Id(UUID id, UUID userId);
    long deleteAllByUser_Id(UUID userId);
}
