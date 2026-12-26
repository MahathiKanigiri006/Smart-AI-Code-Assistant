package com.smartai.codeassistant.service;

import com.smartai.codeassistant.dto.SavedCodeRequest;
import com.smartai.codeassistant.dto.SavedCodeResponse;
import com.smartai.codeassistant.model.SavedCode;
import com.smartai.codeassistant.repository.AppUserRepository;
import com.smartai.codeassistant.repository.SavedCodeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
public class SavedCodeService {

    private final SavedCodeRepository savedCodeRepository;
    private final AppUserRepository userRepository;

    public SavedCodeService(SavedCodeRepository savedCodeRepository, AppUserRepository userRepository) {
        this.savedCodeRepository = savedCodeRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<SavedCodeResponse> list(UUID userId) {
        return savedCodeRepository.findAllByUser_IdOrderByUpdatedAtDesc(userId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public SavedCodeResponse create(UUID userId, SavedCodeRequest request) {
        SavedCode savedCode = savedCodeRepository.save(new SavedCode(
                UUID.randomUUID(),
                userRepository.getReferenceById(userId),
                request.title().trim(),
                request.language().trim().toLowerCase(),
                request.sourceCode()
        ));
        return toResponse(savedCode);
    }

    @Transactional
    public SavedCodeResponse update(UUID userId, UUID id, SavedCodeRequest request) {
        SavedCode savedCode = requireOwned(userId, id);
        savedCode.update(request.title().trim(), request.language().trim().toLowerCase(), request.sourceCode());
        return toResponse(savedCodeRepository.save(savedCode));
    }

    @Transactional
    public void delete(UUID userId, UUID id) {
        if (savedCodeRepository.deleteByIdAndUser_Id(id, userId) == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Saved code item was not found");
        }
    }

    private SavedCode requireOwned(UUID userId, UUID id) {
        return savedCodeRepository.findByIdAndUser_Id(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Saved code item was not found"));
    }

    private SavedCodeResponse toResponse(SavedCode savedCode) {
        return new SavedCodeResponse(
                savedCode.getId(),
                savedCode.getTitle(),
                savedCode.getLanguage(),
                savedCode.getSourceCode(),
                savedCode.getCreatedAt(),
                savedCode.getUpdatedAt()
        );
    }
}
