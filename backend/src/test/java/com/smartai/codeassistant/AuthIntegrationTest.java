package com.smartai.codeassistant;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import com.smartai.codeassistant.model.AppUser;
import com.smartai.codeassistant.repository.AppUserRepository;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class AuthIntegrationTest extends PostgresIntegrationTestSupport {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JsonMapper objectMapper;

    @Autowired
    private AppUserRepository appUserRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void registrationStoresBcryptHashAndLoginIssuesHttpOnlyJwtCookie() throws Exception {
        String body = """
                {"email":"owner@example.test","displayName":"Workspace Owner","password":"Correct-Horse-42!"}
                """;
        MvcResult registration = mockMvc.perform(post("/api/auth/register")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value("owner@example.test"))
                .andExpect(jsonPath("$.displayName").value("Workspace Owner"))
                .andExpect(jsonPath("$.password").doesNotExist())
                .andReturn();

        JsonNode response = objectMapper.readTree(registration.getResponse().getContentAsString());
        AppUser user = appUserRepository.findByEmailIgnoreCase("owner@example.test").orElseThrow();
        assertTrue(passwordEncoder.matches("Correct-Horse-42!", user.getPasswordHash()));
        assertNotEquals("Correct-Horse-42!", user.getPasswordHash());
        assertNotNull(registration.getResponse().getCookie("SMART_AI_ACCESS"));

        MvcResult login = mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"owner@example.test","password":"Correct-Horse-42!"}
                                """))
                .andExpect(status().isOk())
                .andReturn();
        Cookie cookie = login.getResponse().getCookie("SMART_AI_ACCESS");
        assertNotNull(cookie);
        assertTrue(login.getResponse().getHeader("Set-Cookie").contains("HttpOnly"));
        assertTrue(login.getResponse().getHeader("Set-Cookie").contains("SameSite=Strict"));
        assertEquals(response.path("id").asText(), user.getId().toString());

        mockMvc.perform(get("/api/me").cookie(cookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("owner@example.test"));
    }

    @Test
    void logoutRevokesJwtAndRequiresAuthenticationForPrivateApi() throws Exception {
        MvcResult registration = mockMvc.perform(post("/api/auth/register")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"logout@example.test","displayName":"Logout User","password":"Correct-Horse-42!"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        Cookie cookie = registration.getResponse().getCookie("SMART_AI_ACCESS");
        assertNotNull(cookie);

        mockMvc.perform(post("/api/auth/logout").cookie(cookie).with(csrf()))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/me").cookie(cookie))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void duplicateRegistrationAndBadPasswordAreRejected() throws Exception {
        String body = """
                {"email":"duplicate@example.test","displayName":"Duplicate User","password":"Correct-Horse-42!"}
                """;
        mockMvc.perform(post("/api/auth/register")
                        .with(csrf()).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated());
        mockMvc.perform(post("/api/auth/register")
                        .with(csrf()).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isConflict());
        mockMvc.perform(post("/api/auth/login")
                        .with(csrf()).contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"duplicate@example.test","password":"wrong-password"}
                                """))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void privateProfileEndpointRejectsUnauthenticatedRequests() throws Exception {
        mockMvc.perform(get("/api/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void passwordChangeRequiresCurrentPasswordAndRevokesOtherSessions() throws Exception {
        String registrationBody = """
                {"email":"password-change@example.test","displayName":"Password User","password":"Correct-Horse-42!"}
                """;
        Cookie currentSession = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registrationBody))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getCookie("SMART_AI_ACCESS");
        assertNotNull(currentSession);

        Cookie otherSession = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"password-change@example.test","password":"Correct-Horse-42!"}
                                """))
                .andExpect(status().isOk())
                .andReturn().getResponse().getCookie("SMART_AI_ACCESS");
        assertNotNull(otherSession);

        mockMvc.perform(put("/api/me/password")
                        .cookie(currentSession)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"currentPassword":"wrong-password","newPassword":"New-Correct-Horse-43!"}
                                """))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/me/password")
                        .cookie(currentSession)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"currentPassword":"Correct-Horse-42!","newPassword":"New-Correct-Horse-43!"}
                                """))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/me").cookie(currentSession))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/me").cookie(otherSession))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"password-change@example.test","password":"New-Correct-Horse-43!"}
                                """))
                .andExpect(status().isOk());
    }

    @Test
    void csrfCookieAndHeaderSupportBrowserMutations() throws Exception {
        MvcResult csrf = mockMvc.perform(get("/api/auth/csrf"))
                .andExpect(status().isOk())
                .andReturn();
        String token = objectMapper.readTree(csrf.getResponse().getContentAsString()).path("token").asText();
        String csrfCookieHeader = csrf.getResponse().getHeader("Set-Cookie");
        assertTrue(csrfCookieHeader != null && csrfCookieHeader.contains("XSRF-TOKEN=" + token));
        assertFalse(token.isBlank());

        mockMvc.perform(post("/api/auth/register")
                        .cookie(new Cookie("XSRF-TOKEN", token))
                        .header("X-XSRF-TOKEN", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"csrf-browser@example.test","displayName":"Browser User","password":"Correct-Horse-42!"}
                                """))
                .andExpect(status().isCreated());
    }

    @Test
    void analysisHistoryDashboardWorkspaceConversationsAndSavedCodeAreUserScoped() throws Exception {
        RegisteredAccount owner = registerAccount("Owner");
        RegisteredAccount other = registerAccount("Other");

        MvcResult analysis = mockMvc.perform(post("/api/analysis/explain")
                        .cookie(owner.cookie())
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"language":"java","code":"class Example { }"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.demoMode").value(true))
                .andReturn();
        MvcResult historyList = mockMvc.perform(get("/api/history").cookie(owner.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andReturn();
        String historyId = objectMapper.readTree(historyList.getResponse().getContentAsString())
                .get(0).path("id").asText();

        mockMvc.perform(get("/api/dashboard").cookie(owner.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalAnalyses").value(1))
                .andExpect(jsonPath("$.totalAiRequests").value(1))
                .andExpect(jsonPath("$.explanationsRun").value(1));
        mockMvc.perform(get("/api/dashboard").cookie(other.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalAiRequests").value(0))
                .andExpect(jsonPath("$.totalAnalyses").value(0))
                .andExpect(jsonPath("$.savedCodeItems").value(0));

        mockMvc.perform(get("/api/history/" + historyId).cookie(other.cookie()))
                .andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/history/" + historyId).cookie(other.cookie()).with(csrf()))
                .andExpect(status().isNotFound());
        mockMvc.perform(get("/api/history/" + historyId).cookie(owner.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("class Example { }"));

        mockMvc.perform(put("/api/workspace")
                        .cookie(owner.cookie())
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Owner workspace","language":"java","sourceCode":"owner-secret"}
                                """))
                .andExpect(status().isOk());
        mockMvc.perform(put("/api/workspace")
                        .cookie(other.cookie())
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"userId":"%s","title":"Other workspace","language":"java","sourceCode":"other-code"}
                                """.formatted(owner.id())))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/workspace").cookie(owner.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sourceCode").value("owner-secret"));
        mockMvc.perform(get("/api/workspace").cookie(other.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sourceCode").value("other-code"));

        mockMvc.perform(get("/api/preferences").cookie(owner.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.defaultLanguage").value("java"));
        mockMvc.perform(put("/api/preferences")
                        .cookie(owner.cookie())
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"defaultLanguage":"python","theme":"midnight","autoSaveHistory":false}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.autoSaveHistory").value(false));
        mockMvc.perform(get("/api/preferences").cookie(other.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.defaultLanguage").value("java"))
                .andExpect(jsonPath("$.autoSaveHistory").value(true));
        mockMvc.perform(put("/api/me")
                        .cookie(owner.cookie())
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"updated-owner@example.test","displayName":"Updated Owner"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("updated-owner@example.test"))
                .andExpect(jsonPath("$.displayName").value("Updated Owner"));
        mockMvc.perform(get("/api/me").cookie(other.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(other.email()));

        MvcResult savedCode = mockMvc.perform(post("/api/saved-code")
                        .cookie(owner.cookie())
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Private sample","language":"java","sourceCode":"private code"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String savedCodeId = objectMapper.readTree(savedCode.getResponse().getContentAsString())
                .path("id").asText();
        mockMvc.perform(get("/api/saved-code").cookie(other.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
        mockMvc.perform(put("/api/saved-code/" + savedCodeId)
                        .cookie(other.cookie())
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Hijacked","language":"java","sourceCode":"changed"}
                                """))
                .andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/saved-code/" + savedCodeId).cookie(other.cookie()).with(csrf()))
                .andExpect(status().isNotFound());
        mockMvc.perform(put("/api/saved-code/" + savedCodeId)
                        .cookie(owner.cookie())
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Updated private sample","language":"java","sourceCode":"private code"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Updated private sample"));
        mockMvc.perform(get("/api/saved-code").cookie(owner.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].sourceCode").value("private code"));

        MvcResult conversation = mockMvc.perform(post("/api/conversations")
                        .cookie(owner.cookie())
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Private conversation"}
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        String conversationId = objectMapper.readTree(conversation.getResponse().getContentAsString())
                .path("id").asText();
        mockMvc.perform(post("/api/chat")
                        .cookie(owner.cookie())
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"conversationId":"%s","message":"Explain this code"}
                                """.formatted(conversationId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conversationId").value(conversationId));
        mockMvc.perform(get("/api/conversations/" + conversationId).cookie(other.cookie()))
                .andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/conversations/" + conversationId).cookie(other.cookie()).with(csrf()))
                .andExpect(status().isNotFound());
        mockMvc.perform(get("/api/conversations/" + conversationId).cookie(owner.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.messages.length()").value(2));
        mockMvc.perform(get("/api/conversations").cookie(other.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
        mockMvc.perform(get("/api/dashboard").cookie(owner.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalAiRequests").value(2))
                .andExpect(jsonPath("$.recentAiRequests.length()").value(2))
                .andExpect(jsonPath("$.savedCodeItems").value(1))
                .andExpect(jsonPath("$.conversations").value(1));
        mockMvc.perform(get("/api/dashboard").cookie(other.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalAiRequests").value(0))
                .andExpect(jsonPath("$.recentAiRequests.length()").value(0));

        mockMvc.perform(post("/api/analysis/explain")
                        .cookie(owner.cookie())
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"language":"java","code":"class NotSaved { }"}
                                """))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/history").cookie(owner.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
        mockMvc.perform(delete("/api/history").cookie(other.cookie()).with(csrf()))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/history").cookie(owner.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
        mockMvc.perform(delete("/api/history").cookie(owner.cookie()).with(csrf()))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/dashboard").cookie(owner.cookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalAiRequests").value(3))
                .andExpect(jsonPath("$.totalAnalyses").value(0));
    }

    private RegisteredAccount registerAccount(String label) throws Exception {
        String email = label.toLowerCase() + "-" + UUID.randomUUID() + "@example.test";
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s","displayName":"%s","password":"Correct-Horse-42!"}
                                """.formatted(email, label)))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode profile = objectMapper.readTree(result.getResponse().getContentAsString());
        return new RegisteredAccount(
                UUID.fromString(profile.path("id").asText()),
                email,
                result.getResponse().getCookie("SMART_AI_ACCESS")
        );
    }

    private record RegisteredAccount(UUID id, String email, Cookie cookie) {
    }
}
