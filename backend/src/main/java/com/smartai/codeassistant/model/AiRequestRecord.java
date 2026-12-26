package com.smartai.codeassistant.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "ai_requests")
public class AiRequestRecord {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    @Column(name = "request_type", nullable = false, length = 32)
    private String requestType;

    @Column(name = "model_used", nullable = false, length = 160)
    private String modelUsed;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected AiRequestRecord() {
    }

    public AiRequestRecord(UUID id, AppUser user, String requestType, String modelUsed) {
        this.id = id;
        this.user = user;
        this.requestType = requestType;
        this.modelUsed = modelUsed;
    }

    @PrePersist
    void setCreationTime() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    public UUID getId() { return id; }
    public String getRequestType() { return requestType; }
    public String getModelUsed() { return modelUsed; }
    public Instant getCreatedAt() { return createdAt; }
}
