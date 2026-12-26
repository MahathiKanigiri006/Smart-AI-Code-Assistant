package com.smartai.codeassistant;

import tools.jackson.databind.json.JsonMapper;
import com.smartai.codeassistant.dto.AnalysisRequest;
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
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class AnalysisControllerTest extends PostgresIntegrationTestSupport {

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
    @DisplayName("POST /api/analysis/explain should return valid explanation result")
    public void testExplainCode() throws Exception {
        AnalysisRequest request = new AnalysisRequest("java", "public class Main { public static void main(String[] args) {} }");

        mockMvc.perform(post("/api/analysis/explain")
                        .cookie(accessCookie)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.language").value("java"))
                .andExpect(jsonPath("$.analysisType").value("explain"))
                .andExpect(jsonPath("$.result.summary").exists());
    }

    @Test
    @DisplayName("POST /api/analysis/debug should return diagnosed issues")
    public void testDebugCode() throws Exception {
        AnalysisRequest request = new AnalysisRequest("python", "def divide(a, b): return a / b");

        mockMvc.perform(post("/api/analysis/debug")
                        .cookie(accessCookie)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.analysisType").value("debug"))
                .andExpect(jsonPath("$.result.issues").isArray());
    }

    @Test
    @DisplayName("POST /api/analysis/tests should return unit tests")
    public void testGenerateTests() throws Exception {
        AnalysisRequest request = new AnalysisRequest("javascript", "function add(a, b) { return a + b; }");

        mockMvc.perform(post("/api/analysis/tests")
                        .cookie(accessCookie)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.result.testCode").exists());
    }

    @Test
    @DisplayName("POST /api/analysis/explain should fail with 400 when code is blank")
    public void testValidationFailureOnEmptyCode() throws Exception {
        AnalysisRequest request = new AnalysisRequest("java", "");

        mockMvc.perform(post("/api/analysis/explain")
                        .cookie(accessCookie)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Validation Error"))
                .andExpect(jsonPath("$.details").isArray());
    }
}
