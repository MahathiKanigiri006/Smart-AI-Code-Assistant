package com.smartai.codeassistant.service;

import com.smartai.codeassistant.dto.UserPreferencesRequest;
import com.smartai.codeassistant.dto.UserPreferencesResponse;
import com.smartai.codeassistant.model.UserPreference;
import com.smartai.codeassistant.repository.AppUserRepository;
import com.smartai.codeassistant.repository.UserPreferenceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class UserPreferencesService {

    private final UserPreferenceRepository preferenceRepository;
    private final AppUserRepository userRepository;

    public UserPreferencesService(
            UserPreferenceRepository preferenceRepository,
            AppUserRepository userRepository
    ) {
        this.preferenceRepository = preferenceRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public UserPreferencesResponse get(UUID userId) {
        UserPreference preferences = preferenceRepository.findByUser_Id(userId)
                .orElseGet(() -> preferenceRepository.save(defaultPreferences(userId)));
        return toResponse(preferences);
    }

    @Transactional
    public UserPreferencesResponse update(UUID userId, UserPreferencesRequest request) {
        UserPreference preferences = preferenceRepository.findByUser_Id(userId)
                .orElseGet(() -> defaultPreferences(userId));
        preferences.update(
                request.defaultLanguage().trim().toLowerCase(),
                request.theme().trim().toLowerCase(),
                request.autoSaveHistory()
        );
        return toResponse(preferenceRepository.save(preferences));
    }

    private UserPreference defaultPreferences(UUID userId) {
        return new UserPreference(
                UUID.randomUUID(),
                userRepository.getReferenceById(userId),
                "java",
                "dark",
                true
        );
    }

    private UserPreferencesResponse toResponse(UserPreference preferences) {
        return new UserPreferencesResponse(
                preferences.getDefaultLanguage(),
                preferences.getTheme(),
                preferences.isAutoSaveHistory(),
                preferences.getUpdatedAt()
        );
    }
}
