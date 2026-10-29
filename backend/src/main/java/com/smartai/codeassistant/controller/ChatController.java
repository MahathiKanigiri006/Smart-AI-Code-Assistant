package com.smartai.codeassistant.controller;

import com.smartai.codeassistant.dto.ChatRequest;
import com.smartai.codeassistant.dto.ChatResponse;
import com.smartai.codeassistant.service.ai.AiServiceRouter;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final AiServiceRouter aiRouter;

    public ChatController(AiServiceRouter aiRouter) {
        this.aiRouter = aiRouter;
    }

    @PostMapping
    public ResponseEntity<ChatResponse> chat(@Valid @RequestBody ChatRequest request) {
        ChatResponse response = aiRouter.executeChat(request);
        return ResponseEntity.ok(response);
    }
}
