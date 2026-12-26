package com.smartai.codeassistant;

import tools.jackson.databind.json.JsonMapper;
import com.smartai.codeassistant.dto.ChatRequest;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;

@SpringBootTest
@AutoConfigureMockMvc
public class ChatControllerTest extends PostgresIntegrationTestSupport {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JsonMapper objectMapper;

    private Cookie accessCookie;

    @BeforeEach
    void authenticate() {
        accessCookie = authenticatedUserCookie();
    }

    @Test
    @DisplayName("POST /api/chat should reply to user programming question")
    public void testChatEndpoint() throws Exception {
        ChatRequest request = new ChatRequest("Explain memory leaks in Java");
        request.setLanguage("java");

        mockMvc.perform(post("/api/chat")
                        .cookie(accessCookie)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.reply").exists());
    }

    @Test
    @DisplayName("POST /api/chat should return 400 Bad Request on blank message")
    public void testChatValidation() throws Exception {
        ChatRequest request = new ChatRequest("   ");

        mockMvc.perform(post("/api/chat")
                        .cookie(accessCookie)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Validation Error"));
    }
}
