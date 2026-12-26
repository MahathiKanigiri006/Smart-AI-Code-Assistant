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
@Table(name = "analysis_history")
public class AnalysisHistoryEntry {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    @Column(name = "task_type", nullable = false, length = 32)
    private String taskType;

    @Column(nullable = false, length = 32)
    private String language;

    @Column(name = "source_code", nullable = false, columnDefinition = "text")
    private String sourceCode;

    @Column(name = "result_json", nullable = false, columnDefinition = "text")
    private String resultJson;

    @Column(nullable = false, columnDefinition = "text")
    private String summary;

    @Column(name = "demo_mode", nullable = false)
    private boolean demoMode;

    @Column(name = "model_used", nullable = false, length = 160)
    private String modelUsed;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected AnalysisHistoryEntry() {
    }

    public AnalysisHistoryEntry(
            UUID id,
            AppUser user,
            String taskType,
            String language,
            String sourceCode,
            String resultJson,
            String summary,
            boolean demoMode,
            String modelUsed
    ) {
        this.id = id;
        this.user = user;
        this.taskType = taskType;
        this.language = language;
        this.sourceCode = sourceCode;
        this.resultJson = resultJson;
        this.summary = summary;
        this.demoMode = demoMode;
        this.modelUsed = modelUsed;
    }

    @PrePersist
    void setCreationTime() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    public UUID getId() { return id; }
    public AppUser getUser() { return user; }
    public String getTaskType() { return taskType; }
    public String getLanguage() { return language; }
    public String getSourceCode() { return sourceCode; }
    public String getResultJson() { return resultJson; }
    public String getSummary() { return summary; }
    public boolean isDemoMode() { return demoMode; }
    public String getModelUsed() { return modelUsed; }
    public Instant getCreatedAt() { return createdAt; }
}
