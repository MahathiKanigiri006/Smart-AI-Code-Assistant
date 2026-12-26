package com.smartai.codeassistant.controller;

import com.smartai.codeassistant.dto.SavedCodeRequest;
import com.smartai.codeassistant.dto.SavedCodeResponse;
import com.smartai.codeassistant.service.SavedCodeService;
import com.smartai.codeassistant.service.auth.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/saved-code")
public class SavedCodeController {

    private final SavedCodeService savedCodeService;
    private final CurrentUserService currentUserService;

    public SavedCodeController(SavedCodeService savedCodeService, CurrentUserService currentUserService) {
        this.savedCodeService = savedCodeService;
        this.currentUserService = currentUserService;
    }

    @GetMapping
    public List<SavedCodeResponse> list() {
        return savedCodeService.list(currentUserService.userId());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SavedCodeResponse create(@Valid @RequestBody SavedCodeRequest request) {
        return savedCodeService.create(currentUserService.userId(), request);
    }

    @PutMapping("/{id}")
    public SavedCodeResponse update(@PathVariable UUID id, @Valid @RequestBody SavedCodeRequest request) {
        return savedCodeService.update(currentUserService.userId(), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id) {
        savedCodeService.delete(currentUserService.userId(), id);
    }
}
