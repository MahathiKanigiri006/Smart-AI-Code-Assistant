package com.smartai.codeassistant.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "saved_code")
public class SavedCode {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private AppUser user;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 32)
    private String language;

    @Column(name = "source_code", nullable = false, columnDefinition = "text")
    private String sourceCode;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected SavedCode() {
    }

    public SavedCode(UUID id, AppUser user, String title, String language, String sourceCode) {
        this.id = id;
        this.user = user;
        this.title = title;
        this.language = language;
        this.sourceCode = sourceCode;
    }

    @PrePersist
    void setCreationTime() {
        Instant now = Instant.now();
        if (createdAt == null) {
            createdAt = now;
        }
        if (updatedAt == null) {
            updatedAt = now;
        }
    }

    @PreUpdate
    void setUpdateTime() { updatedAt = Instant.now(); }

    public UUID getId() { return id; }
    public AppUser getUser() { return user; }
    public String getTitle() { return title; }
    public String getLanguage() { return language; }
    public String getSourceCode() { return sourceCode; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void update(String title, String language, String sourceCode) {
        this.title = title;
        this.language = language;
        this.sourceCode = sourceCode;
        this.updatedAt = Instant.now();
    }
}
