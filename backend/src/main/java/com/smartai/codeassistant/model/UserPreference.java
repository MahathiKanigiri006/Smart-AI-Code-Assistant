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
@Table(name = "user_preferences")
public class UserPreference {

    @Id
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private AppUser user;

    @Column(name = "default_language", nullable = false, length = 32)
    private String defaultLanguage;

    @Column(nullable = false, length = 32)
    private String theme;

    @Column(name = "auto_save_history", nullable = false)
    private boolean autoSaveHistory;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected UserPreference() {
    }

    public UserPreference(UUID id, AppUser user, String defaultLanguage, String theme, boolean autoSaveHistory) {
        this.id = id;
        this.user = user;
        this.defaultLanguage = defaultLanguage;
        this.theme = theme;
        this.autoSaveHistory = autoSaveHistory;
    }

    @PrePersist
    @PreUpdate
    void setUpdateTime() { updatedAt = Instant.now(); }

    public UUID getId() { return id; }
    public AppUser getUser() { return user; }
    public String getDefaultLanguage() { return defaultLanguage; }
    public String getTheme() { return theme; }
    public boolean isAutoSaveHistory() { return autoSaveHistory; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void update(String defaultLanguage, String theme, boolean autoSaveHistory) {
        this.defaultLanguage = defaultLanguage;
        this.theme = theme;
        this.autoSaveHistory = autoSaveHistory;
    }
}
