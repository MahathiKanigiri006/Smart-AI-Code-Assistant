package com.smartai.codeassistant.repository;

import com.smartai.codeassistant.model.SavedCode;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SavedCodeRepository extends JpaRepository<SavedCode, UUID> {
    List<SavedCode> findAllByUser_IdOrderByUpdatedAtDesc(UUID userId);
    long countByUser_Id(UUID userId);
    Optional<SavedCode> findByIdAndUser_Id(UUID id, UUID userId);
    long deleteByIdAndUser_Id(UUID id, UUID userId);
}
