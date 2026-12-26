package com.smartai.codeassistant.controller;

import com.smartai.codeassistant.dto.ChatRequest;
import com.smartai.codeassistant.dto.ChatResponse;
import com.smartai.codeassistant.service.ai.AiServiceRouter;
import com.smartai.codeassistant.service.ConversationService;
import com.smartai.codeassistant.service.AiRequestHistoryService;
import com.smartai.codeassistant.service.auth.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;
import java.util.List;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final AiServiceRouter aiRouter;
    private final ConversationService conversationService;
    private final AiRequestHistoryService aiRequestHistoryService;
    private final CurrentUserService currentUserService;

    public ChatController(
            AiServiceRouter aiRouter,
            ConversationService conversationService,
            AiRequestHistoryService aiRequestHistoryService,
            CurrentUserService currentUserService
    ) {
        this.aiRouter = aiRouter;
        this.conversationService = conversationService;
        this.aiRequestHistoryService = aiRequestHistoryService;
        this.currentUserService = currentUserService;
    }

    @PostMapping
    public ResponseEntity<ChatResponse> chat(@Valid @RequestBody ChatRequest request) {
        UUID userId = currentUserService.userId();
        UUID conversationId = request.getConversationId();
        request.setHistory(conversationId == null
                ? List.of()
                : conversationService.promptHistory(userId, conversationId));
        ChatResponse response = aiRouter.executeChat(request);
        if (conversationId == null) {
            conversationId = conversationService.create(userId, null).id();
        }
        conversationService.appendExchange(
                userId, conversationId, request.getMessage(), response.getReply(), response.getModelUsed());
        aiRequestHistoryService.record(userId, "chat", response.getModelUsed());
        response.setConversationId(conversationId);
        return ResponseEntity.ok(response);
    }
}
