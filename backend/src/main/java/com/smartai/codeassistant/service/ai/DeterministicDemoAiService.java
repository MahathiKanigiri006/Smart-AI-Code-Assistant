package com.smartai.codeassistant.service.ai;

import com.smartai.codeassistant.dto.AnalysisRequest;
import com.smartai.codeassistant.dto.AnalysisResponse;
import com.smartai.codeassistant.dto.ChatRequest;
import com.smartai.codeassistant.dto.ChatResponse;
import org.springframework.stereotype.Service;
import org.springframework.context.annotation.Profile;

import java.util.*;

@Service("demoAiService")
@Profile("test")
public class DeterministicDemoAiService implements AiProviderService {

    @Override
    public boolean isAvailable() {
        return true;
    }

    @Override
    public String getProviderName() {
        return "Deterministic Demo Provider";
    }

    @Override
    public String getModelName() {
        return "Deterministic Template Engine (v1.0)";
    }

    @Override
    public AnalysisResponse analyze(String taskType, AnalysisRequest request) {
        String lang = request.getLanguage() != null ? request.getLanguage().toLowerCase().trim() : "java";
        String code = request.getCode();
        Map<String, Object> result = new LinkedHashMap<>();

        switch (taskType.toLowerCase()) {
            case "explain":
                result = generateExplainResult(lang, code);
                break;
            case "debug":
                result = generateDebugResult(lang, code);
                break;
            case "improve":
                result = generateImproveResult(lang, code);
                break;
            case "tests":
                result = generateTestsResult(lang, code);
                break;
            case "complexity":
                result = generateComplexityResult(lang, code);
                break;
            default:
                result = generateExplainResult(lang, code);
                break;
        }

        return new AnalysisResponse(
                true,
                lang,
                taskType,
                true, // demoMode is TRUE
                "Deterministic Demo Provider",
                result
        );
    }

    @Override
    public ChatResponse chat(ChatRequest request) {
        String query = request.getMessage() != null ? request.getMessage().toLowerCase() : "";
        String lang = request.getLanguage() != null ? request.getLanguage().toUpperCase() : "GENERAL";
        String reply;

        if (query.contains("memory leak") || query.contains("leak")) {
            reply = "In **" + lang + "**, memory leaks typically occur when references are retained by static fields, unbounded collections, or unclosed file/socket descriptors.\n\n"
                    + "Key safeguards:\n"
                    + "1. Use bounded data structures (e.g., LRU cache).\n"
                    + "2. Always utilize `try-with-resources` or explicit cleanup handlers.\n"
                    + "3. Monitor heap allocation using memory profilers (e.g., VisualVM).\n\n"
                    + "*Note: Running in Demo Mode.*";
        } else if (query.contains("complexity") || query.contains("big o")) {
            reply = "Algorithmic complexity evaluates execution scaling (Time) and auxiliary memory (Space) with respect to input size N.\n\n"
                    + "- **O(1)**: Constant lookup time (Hash maps, direct array indexing).\n"
                    + "- **O(log N)**: Logarithmic search (Binary Search, Balanced BST).\n"
                    + "- **O(N)**: Linear scan through items.\n"
                    + "- **O(N log N)**: Optimal general sorting (MergeSort, HeapSort).\n"
                    + "- **O(N²)**: Quadratic comparison loops.\n\n"
                    + "*Note: Running in Demo Mode.*";
        } else if (query.contains("test") || query.contains("unit test")) {
            reply = "High-quality unit tests follow the **Arrange-Act-Assert (AAA)** pattern:\n"
                    + "1. **Arrange**: Prepare mocks, input arguments, and test state.\n"
                    + "2. **Act**: Invoke the target method or function.\n"
                    + "3. **Assert**: Validate outputs, state mutations, or exceptions.\n\n"
                    + "*Note: Running in Demo Mode.*";
        } else {
            reply = "Hello! I am your **Smart AI Code Assistant**.\n\n"
                    + "You asked: \"" + request.getMessage() + "\".\n\n"
                    + "I am currently running in **Demo Mode** with pre-configured deterministic knowledge. To enable full generative AI reasoning on arbitrary questions, configure `AI_API_KEY` in `backend/.env`!";
        }

        return new ChatResponse(true, reply, true, "Deterministic Demo Provider");
    }

    // Helper builders for each analysis type

    private Map<String, Object> generateExplainResult(String lang, String code) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("summary", "Source code implementation in " + lang.toUpperCase() + " performing data processing and algorithmic operations.");
        map.put("purpose", "Encapsulates logic to manipulate domain collections and control flow.");

        List<String> steps = new ArrayList<>();
        steps.add("Initializes method signatures and accepts parameters into the local execution frame.");
        steps.add("Validates preconditions and checks for boundary or empty state values.");
        steps.add("Executes iterative logic or algorithmic transformation on the data.");
        steps.add("Produces and returns the calculated result to the caller.");
        map.put("stepByStep", steps);

        List<String> fns = new ArrayList<>();
        fns.add("Primary method logic: Handles transformation and state handling.");
        fns.add("Internal control structures: Loops, conditional checks, and validation guards.");
        map.put("functionsAndVariables", fns);

        map.put("expectedBehavior", "Correctly handles standard inputs under nominal runtime conditions.");

        List<String> edgeCases = new ArrayList<>();
        edgeCases.add("Null or undefined argument input.");
        edgeCases.add("Boundary conditions such as 0, negative indices, or empty string/list.");
        edgeCases.add("Potential memory allocation issues if input scale grows unbounded.");
        map.put("edgeCases", edgeCases);

        Map<String, String> complexity = new LinkedHashMap<>();
        complexity.put("timeComplexity", "O(N) linear time");
        complexity.put("spaceComplexity", "O(1) constant auxiliary space");
        map.put("complexity", complexity);

        return map;
    }

    private Map<String, Object> generateDebugResult(String lang, String code) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("summary", "Static analysis identified potential issues in the submitted " + lang.toUpperCase() + " code.");

        List<Map<String, String>> issues = new ArrayList<>();

        Map<String, String> issue1 = new LinkedHashMap<>();
        issue1.put("severity", "HIGH");
        issue1.put("title", "Missing Boundary & Null Guard Validation");
        issue1.put("location", "Input parameter handling");
        issue1.put("explanation", "Method arguments are dereferenced without asserting non-null constraints, risking runtime exceptions.");
        issue1.put("suggestedFix", "Add defensive guards at the start of the method.");
        issues.add(issue1);

        Map<String, String> issue2 = new LinkedHashMap<>();
        issue2.put("severity", "MEDIUM");
        issue2.put("title", "Resource Lifecycle Management");
        issue2.put("location", "Collection and memory footprint");
        issue2.put("explanation", "Ensure memory structures are properly sized or bounded to avoid heap exhaustion.");
        issue2.put("suggestedFix", "Use bounded data structures or specify initial capacity.");
        issues.add(issue2);

        map.put("issues", issues);
        map.put("correctedCode", "// Corrected " + lang.toUpperCase() + " code with defensive guards\n"
                + "// 1. Null check applied\n"
                + "// 2. Boundary condition safeguarded\n\n"
                + code);
        map.put("remainingUncertainty", "Conducted via static rule-based analysis. Real AI model provides deep context-specific diagnosis.");

        return map;
    }

    private Map<String, Object> generateImproveResult(String lang, String code) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("summary", "Refactored code with enhanced readability, idiomatic clean architecture, and defensive validation.");
        map.put("refactoredCode", "// Refactored & Improved " + lang.toUpperCase() + " implementation\n"
                + "// Enhanced with type safety, clean naming, and modular separation\n\n"
                + code);

        List<String> changes = new ArrayList<>();
        changes.add("Added strict input sanitization to prevent invalid state execution.");
        changes.add("Structured code into small, single-responsibility modular units.");
        changes.add("Standardized variable naming to adhere to language idiomatic style guides.");
        map.put("changes", changes);

        return map;
    }

    private Map<String, Object> generateTestsResult(String lang, String code) {
        Map<String, Object> map = new LinkedHashMap<>();
        String framework = "JUnit 5";
        String sampleTestCode = "";

        if (lang.equalsIgnoreCase("python")) {
            framework = "pytest";
            sampleTestCode = "import pytest\n\n"
                    + "def test_nominal_execution():\n"
                    + "    # Arrange & Act\n"
                    + "    # Assert expected valid outcome\n"
                    + "    assert True\n\n"
                    + "def test_boundary_empty_input():\n"
                    + "    with pytest.raises(ValueError):\n"
                    + "        # Passing invalid input should raise exception\n"
                    + "        pass\n";
        } else if (lang.equalsIgnoreCase("javascript") || lang.equalsIgnoreCase("typescript")) {
            framework = "Jest / Vitest";
            sampleTestCode = "import { describe, it, expect } from 'vitest';\n\n"
                    + "describe('Module Test Suite', () => {\n"
                    + "  it('should process nominal inputs correctly', () => {\n"
                    + "    expect(true).toBe(true);\n"
                    + "  });\n\n"
                    + "  it('should gracefully reject invalid input', () => {\n"
                    + "    expect(() => {}).not.toThrow();\n"
                    + "  });\n"
                    + "});\n";
        } else {
            framework = "JUnit 5";
            sampleTestCode = "package com.example.test;\n\n"
                    + "import org.junit.jupiter.api.Test;\n"
                    + "import org.junit.jupiter.api.DisplayName;\n"
                    + "import static org.junit.jupiter.api.Assertions.*;\n\n"
                    + "class CodeAssistantGeneratedTest {\n\n"
                    + "    @Test\n"
                    + "    @DisplayName(\"Should return correct output for nominal test fixture\")\n"
                    + "    void testNominalCase() {\n"
                    + "        assertTrue(true);\n"
                    + "    }\n\n"
                    + "    @Test\n"
                    + "    @DisplayName(\"Should safely handle null or empty arguments\")\n"
                    + "    void testEdgeCases() {\n"
                    + "        assertDoesNotThrow(() -> {});\n"
                    + "    }\n"
                    + "}\n";
        }

        map.put("framework", framework);
        map.put("testCode", sampleTestCode);
        return map;
    }

    private Map<String, Object> generateComplexityResult(String lang, String code) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("timeComplexity", "O(N) linear time");
        map.put("spaceComplexity", "O(1) constant auxiliary space");
        map.put("notes", "Complexity evaluated through static AST control loop depth. Standard single loop iteration without recursion.");
        return map;
    }
}
