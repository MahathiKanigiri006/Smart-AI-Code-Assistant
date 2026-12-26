package com.smartai.codeassistant.controller;

import com.smartai.codeassistant.dto.ConversationCreateRequest;
import com.smartai.codeassistant.dto.ConversationResponse;
import com.smartai.codeassistant.dto.ConversationSummaryResponse;
import com.smartai.codeassistant.service.ConversationService;
import com.smartai.codeassistant.service.auth.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/conversations")
public class ConversationController {

    private final ConversationService conversationService;
    private final CurrentUserService currentUserService;

    public ConversationController(
            ConversationService conversationService,
            CurrentUserService currentUserService
    ) {
        this.conversationService = conversationService;
        this.currentUserService = currentUserService;
    }

    @GetMapping
    public List<ConversationSummaryResponse> list() {
        return conversationService.list(currentUserService.userId());
    }

    @PostMapping
    @org.springframework.web.bind.annotation.ResponseStatus(HttpStatus.CREATED)
    public ConversationSummaryResponse create(@Valid @RequestBody ConversationCreateRequest request) {
        return conversationService.create(currentUserService.userId(), request.title());
    }

    @GetMapping("/{id}")
    public ConversationResponse get(@PathVariable UUID id) {
        return conversationService.get(currentUserService.userId(), id);
    }

    @DeleteMapping("/{id}")
    @org.springframework.web.bind.annotation.ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id) {
        conversationService.delete(currentUserService.userId(), id);
    }
}
