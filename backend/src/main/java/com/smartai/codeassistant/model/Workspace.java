package com.smartai.codeassistant.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "workspaces")
public class Workspace {

    @Id
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private AppUser user;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 32)
    private String language;

    @Column(name = "source_code", nullable = false, columnDefinition = "text")
    private String sourceCode;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Workspace() {
    }

    public Workspace(UUID id, AppUser user, String title, String language, String sourceCode) {
        this.id = id;
        this.user = user;
        this.title = title;
        this.language = language;
        this.sourceCode = sourceCode;
    }

    @PrePersist
    @PreUpdate
    void setUpdateTime() { updatedAt = Instant.now(); }

    public UUID getId() { return id; }
    public AppUser getUser() { return user; }
    public String getTitle() { return title; }
    public String getLanguage() { return language; }
    public String getSourceCode() { return sourceCode; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void update(String title, String language, String sourceCode) {
        this.title = title;
        this.language = language;
        this.sourceCode = sourceCode;
    }
}
