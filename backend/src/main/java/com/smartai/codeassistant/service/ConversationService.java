package com.smartai.codeassistant.service;

import com.smartai.codeassistant.dto.ConversationMessageResponse;
import com.smartai.codeassistant.dto.ConversationResponse;
import com.smartai.codeassistant.dto.ConversationSummaryResponse;
import com.smartai.codeassistant.model.AppUser;
import com.smartai.codeassistant.model.Conversation;
import com.smartai.codeassistant.model.ConversationMessage;
import com.smartai.codeassistant.repository.AppUserRepository;
import com.smartai.codeassistant.repository.ConversationMessageRepository;
import com.smartai.codeassistant.repository.ConversationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.ArrayList;
import java.util.Collections;

@Service
public class ConversationService {

    private final ConversationRepository conversationRepository;
    private final ConversationMessageRepository messageRepository;
    private final AppUserRepository userRepository;

    public ConversationService(
            ConversationRepository conversationRepository,
            ConversationMessageRepository messageRepository,
            AppUserRepository userRepository
    ) {
        this.conversationRepository = conversationRepository;
        this.messageRepository = messageRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ConversationSummaryResponse create(UUID userId, String requestedTitle) {
        String title = requestedTitle == null || requestedTitle.isBlank() ? "New conversation" : requestedTitle.trim();
        Conversation conversation = conversationRepository.save(new Conversation(
                UUID.randomUUID(),
                userRepository.getReferenceById(userId),
                title
        ));
        return toSummary(conversation);
    }

    @Transactional(readOnly = true)
    public List<ConversationSummaryResponse> list(UUID userId) {
        return conversationRepository.findAllByUser_IdOrderByUpdatedAtDesc(userId).stream()
                .map(this::toSummary)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ConversationSummaryResponse> recent(UUID userId) {
        return conversationRepository.findTop5ByUser_IdOrderByUpdatedAtDesc(userId).stream()
                .map(this::toSummary)
                .toList();
    }

    @Transactional(readOnly = true)
    public ConversationResponse get(UUID userId, UUID conversationId) {
        Conversation conversation = requireOwned(userId, conversationId);
        List<ConversationMessageResponse> messages = messageRepository
                .findAllByConversation_IdOrderByCreatedAtAsc(conversationId)
                .stream()
                .map(this::toMessage)
                .toList();
        return new ConversationResponse(conversation.getId(), conversation.getTitle(), messages);
    }

    @Transactional(readOnly = true)
    public List<Map<String, String>> promptHistory(UUID userId, UUID conversationId) {
        requireOwned(userId, conversationId);
        List<Map<String, String>> history = new ArrayList<>(messageRepository
                .findTop20ByConversation_IdOrderByCreatedAtDesc(conversationId).stream()
                .map(message -> Map.of("role", message.getRole(), "content", message.getContent()))
                .toList());
        Collections.reverse(history);
        return history;
    }

    @Transactional
    public void appendExchange(
            UUID userId,
            UUID conversationId,
            String userMessage,
            String assistantMessage,
            String modelUsed
    ) {
        Conversation conversation = requireOwned(userId, conversationId);
        if ("New conversation".equals(conversation.getTitle())) {
            conversation.updateTitle(titleFrom(userMessage));
        }
        conversation.addMessage(new ConversationMessage(UUID.randomUUID(), "user", userMessage, null));
        conversation.addMessage(new ConversationMessage(UUID.randomUUID(), "assistant", assistantMessage, modelUsed));
        conversationRepository.save(conversation);
    }

    @Transactional
    public void delete(UUID userId, UUID conversationId) {
        if (conversationRepository.deleteByIdAndUser_Id(conversationId, userId) == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Conversation was not found");
        }
    }

    private Conversation requireOwned(UUID userId, UUID conversationId) {
        return conversationRepository.findByIdAndUser_Id(conversationId, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Conversation was not found"));
    }

    private ConversationSummaryResponse toSummary(Conversation conversation) {
        return new ConversationSummaryResponse(
                conversation.getId(),
                conversation.getTitle(),
                conversation.getCreatedAt(),
                conversation.getUpdatedAt()
        );
    }

    private ConversationMessageResponse toMessage(ConversationMessage message) {
        return new ConversationMessageResponse(
                message.getId(),
                message.getRole(),
                message.getContent(),
                message.getModelUsed(),
                message.getCreatedAt()
        );
    }

    private static String titleFrom(String content) {
        String title = content.replaceAll("\\s+", " ").trim();
        return title.length() <= 200 ? title : title.substring(0, 197) + "...";
    }
}
