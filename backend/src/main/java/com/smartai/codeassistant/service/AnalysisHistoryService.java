package com.smartai.codeassistant.service;

import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import com.smartai.codeassistant.dto.AnalysisHistoryResponse;
import com.smartai.codeassistant.dto.AnalysisRequest;
import com.smartai.codeassistant.dto.AnalysisResponse;
import com.smartai.codeassistant.model.AnalysisHistoryEntry;
import com.smartai.codeassistant.repository.AnalysisHistoryRepository;
import com.smartai.codeassistant.repository.AppUserRepository;
import com.smartai.codeassistant.repository.UserPreferenceRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class AnalysisHistoryService {

    private final AnalysisHistoryRepository historyRepository;
    private final AppUserRepository userRepository;
    private final UserPreferenceRepository preferenceRepository;
    private final JsonMapper objectMapper;

    public AnalysisHistoryService(
            AnalysisHistoryRepository historyRepository,
            AppUserRepository userRepository,
            UserPreferenceRepository preferenceRepository,
            JsonMapper objectMapper
    ) {
        this.historyRepository = historyRepository;
        this.userRepository = userRepository;
        this.preferenceRepository = preferenceRepository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public void save(UUID userId, String taskType, AnalysisRequest request, AnalysisResponse response) {
        boolean autoSave = preferenceRepository.findByUser_Id(userId)
                .map(preference -> preference.isAutoSaveHistory())
                .orElse(true);
        if (!autoSave) {
            return;
        }
        String resultJson;
        try {
            resultJson = objectMapper.writeValueAsString(response.getResult());
        } catch (JacksonException ex) {
            throw new IllegalStateException("Unable to serialize analysis result", ex);
        }
        String summary = "Analysis result";
        if (response.getResult() instanceof Map<?, ?> result && result.get("summary") instanceof String value) {
            summary = value;
        }
        historyRepository.save(new AnalysisHistoryEntry(
                UUID.randomUUID(),
                userRepository.getReferenceById(userId),
                taskType,
                request.getLanguage(),
                request.getCode(),
                resultJson,
                summary,
                response.isDemoMode(),
                response.getModelUsed() == null ? "Unknown" : response.getModelUsed()
        ));
    }

    @Transactional(readOnly = true)
    public List<AnalysisHistoryResponse> list(UUID userId) {
        return historyRepository.findAllByUser_IdOrderByCreatedAtDesc(userId, PageRequest.of(0, 100))
                .map(this::toResponse)
                .getContent();
    }

    @Transactional(readOnly = true)
    public AnalysisHistoryResponse get(UUID userId, UUID entryId) {
        AnalysisHistoryEntry entry = historyRepository.findByIdAndUser_Id(entryId, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "History item was not found"));
        return toResponse(entry);
    }

    @Transactional
    public void delete(UUID userId, UUID entryId) {
        if (historyRepository.deleteByIdAndUser_Id(entryId, userId) == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "History item was not found");
        }
    }

    @Transactional
    public void deleteAll(UUID userId) {
        historyRepository.deleteAllByUser_Id(userId);
    }

    @Transactional(readOnly = true)
    public List<AnalysisHistoryResponse> recent(UUID userId) {
        return historyRepository.findTop5ByUser_IdOrderByCreatedAtDesc(userId).stream()
                .map(this::toResponse)
                .toList();
    }

    private AnalysisHistoryResponse toResponse(AnalysisHistoryEntry entry) {
        JsonNode result;
        try {
            result = objectMapper.readTree(entry.getResultJson());
        } catch (JacksonException ex) {
            throw new IllegalStateException("Stored analysis result is invalid", ex);
        }
        return new AnalysisHistoryResponse(
                entry.getId(),
                entry.getTaskType(),
                entry.getLanguage(),
                entry.getSourceCode(),
                entry.getSummary(),
                result,
                entry.isDemoMode(),
                entry.getModelUsed(),
                entry.getCreatedAt()
        );
    }
}
