package com.smartai.codeassistant.dto;

import com.smartai.codeassistant.dto.ConversationSummaryResponse;

import java.util.List;
public record DashboardResponse(
        long totalAiRequests,
        long totalAnalyses,
        long bugsReviewed,
        long testsGenerated,
        long explanationsRun,
        long conversations,
        long savedCodeItems,
        List<AnalysisHistoryResponse> recentHistory,
        List<ConversationSummaryResponse> recentConversations,
        List<AiRequestResponse> recentAiRequests
) {
}
