package com.smartai.codeassistant;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartai.codeassistant.dto.AnalysisRequest;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class AnalysisControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    @DisplayName("POST /api/analysis/explain should return valid explanation result")
    public void testExplainCode() throws Exception {
        AnalysisRequest request = new AnalysisRequest("java", "public class Main { public static void main(String[] args) {} }");

        mockMvc.perform(post("/api/analysis/explain")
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
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Validation Error"))
                .andExpect(jsonPath("$.details").isArray());
    }
}
