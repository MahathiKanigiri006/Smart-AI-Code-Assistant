package com.smartai.codeassistant.repository;

import com.smartai.codeassistant.model.AiRequestRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface AiRequestRepository extends JpaRepository<AiRequestRecord, UUID> {
    long countByUser_Id(UUID userId);
    List<AiRequestRecord> findTop5ByUser_IdOrderByCreatedAtDesc(UUID userId);
}
