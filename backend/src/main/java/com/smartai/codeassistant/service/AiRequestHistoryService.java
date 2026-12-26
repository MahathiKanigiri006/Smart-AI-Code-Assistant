package com.smartai.codeassistant.service;

import com.smartai.codeassistant.dto.AiRequestResponse;
import com.smartai.codeassistant.model.AiRequestRecord;
import com.smartai.codeassistant.repository.AiRequestRepository;
import com.smartai.codeassistant.repository.AppUserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class AiRequestHistoryService {

    private final AiRequestRepository requestRepository;
    private final AppUserRepository userRepository;

    public AiRequestHistoryService(AiRequestRepository requestRepository, AppUserRepository userRepository) {
        this.requestRepository = requestRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void record(UUID userId, String requestType, String modelUsed) {
        requestRepository.save(new AiRequestRecord(
                UUID.randomUUID(),
                userRepository.getReferenceById(userId),
                requestType,
                modelUsed
        ));
    }

    @Transactional(readOnly = true)
    public List<AiRequestResponse> recent(UUID userId) {
        return requestRepository.findTop5ByUser_IdOrderByCreatedAtDesc(userId).stream()
                .map(request -> new AiRequestResponse(
                        request.getId(),
                        request.getRequestType(),
                        request.getModelUsed(),
                        request.getCreatedAt()
                ))
                .toList();
    }
}
