package com.smartai.codeassistant.controller;

import com.smartai.codeassistant.dto.UserPreferencesRequest;
import com.smartai.codeassistant.dto.UserPreferencesResponse;
import com.smartai.codeassistant.service.UserPreferencesService;
import com.smartai.codeassistant.service.auth.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/preferences")
public class UserPreferencesController {

    private final UserPreferencesService preferencesService;
    private final CurrentUserService currentUserService;

    public UserPreferencesController(
            UserPreferencesService preferencesService,
            CurrentUserService currentUserService
    ) {
        this.preferencesService = preferencesService;
        this.currentUserService = currentUserService;
    }

    @GetMapping
    public UserPreferencesResponse get() {
        return preferencesService.get(currentUserService.userId());
    }

    @PutMapping
    public UserPreferencesResponse update(@Valid @RequestBody UserPreferencesRequest request) {
        return preferencesService.update(currentUserService.userId(), request);
    }
}
