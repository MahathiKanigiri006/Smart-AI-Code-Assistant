package com.smartai.codeassistant.repository;

import com.smartai.codeassistant.model.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ConversationRepository extends JpaRepository<Conversation, UUID> {
    List<Conversation> findAllByUser_IdOrderByUpdatedAtDesc(UUID userId);
    List<Conversation> findTop5ByUser_IdOrderByUpdatedAtDesc(UUID userId);
    Optional<Conversation> findByIdAndUser_Id(UUID id, UUID userId);
    long deleteByIdAndUser_Id(UUID id, UUID userId);
    long countByUser_Id(UUID userId);
}
