package com.smartai.codeassistant.service;

import com.smartai.codeassistant.dto.DashboardResponse;
import com.smartai.codeassistant.repository.AnalysisHistoryRepository;
import com.smartai.codeassistant.repository.AiRequestRepository;
import com.smartai.codeassistant.repository.ConversationRepository;
import com.smartai.codeassistant.repository.SavedCodeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class DashboardService {

    private final AnalysisHistoryRepository historyRepository;
    private final AiRequestRepository aiRequestRepository;
    private final ConversationRepository conversationRepository;
    private final SavedCodeRepository savedCodeRepository;
    private final AnalysisHistoryService historyService;
    private final ConversationService conversationService;
    private final AiRequestHistoryService requestHistoryService;

    public DashboardService(
            AnalysisHistoryRepository historyRepository,
            AiRequestRepository aiRequestRepository,
            ConversationRepository conversationRepository,
            SavedCodeRepository savedCodeRepository,
            AnalysisHistoryService historyService,
            ConversationService conversationService,
            AiRequestHistoryService requestHistoryService
    ) {
        this.historyRepository = historyRepository;
        this.aiRequestRepository = aiRequestRepository;
        this.conversationRepository = conversationRepository;
        this.savedCodeRepository = savedCodeRepository;
        this.historyService = historyService;
        this.conversationService = conversationService;
        this.requestHistoryService = requestHistoryService;
    }

    @Transactional(readOnly = true)
    public DashboardResponse get(UUID userId) {
        return new DashboardResponse(
                aiRequestRepository.countByUser_Id(userId),
                historyRepository.countByUser_Id(userId),
                historyRepository.countByUser_IdAndTaskType(userId, "debug"),
                historyRepository.countByUser_IdAndTaskType(userId, "tests"),
                historyRepository.countByUser_IdAndTaskType(userId, "explain"),
                conversationRepository.countByUser_Id(userId),
                savedCodeRepository.countByUser_Id(userId),
                historyService.recent(userId),
                conversationService.recent(userId),
                requestHistoryService.recent(userId)
        );
    }
}
