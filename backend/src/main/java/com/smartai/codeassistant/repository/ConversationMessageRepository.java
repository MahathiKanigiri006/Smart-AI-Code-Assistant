package com.smartai.codeassistant.repository;

import com.smartai.codeassistant.model.ConversationMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ConversationMessageRepository extends JpaRepository<ConversationMessage, UUID> {
    List<ConversationMessage> findAllByConversation_IdOrderByCreatedAtAsc(UUID conversationId);
    List<ConversationMessage> findTop20ByConversation_IdOrderByCreatedAtDesc(UUID conversationId);
    long countByConversation_User_IdAndRole(UUID userId, String role);
}
