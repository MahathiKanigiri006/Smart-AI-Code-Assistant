# Smart AI Code Assistant

> **A Next-Generation AI Developer Productivity & Code Intelligence Platform**  
> *Software Engineering Capstone College Project • Full-Stack Architecture*

[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.3.5-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18.3.1-blue.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4.16-38bdf8.svg)](https://tailwindcss.com/)
[![Java](https://img.shields.io/badge/Java-21%20%2F%2023-orange.svg)](https://openjdk.org/)
[![License](https://img.shields.io/badge/License-MIT-lightgrey.svg)](LICENSE)

---

## 1. Project Overview

**Smart AI Code Assistant** is an intelligent, developer-centric learning and productivity platform designed to bridge the gap between academic theory and enterprise-grade software development. Built with a high-performance **React + Vite** frontend and an enterprise **Java Spring Boot 3** REST API backend, the application assists developers and computer science students in comprehending unfamiliar codebases, diagnosing subtle logic and memory bugs, refactoring code according to clean code principles, synthesizing automated unit tests, profiling algorithmic Big-O complexity, and interacting via a conversational developer chat.

The platform provides dual operational modes:
1. **Live Generative AI Mode**: Powered by a server-side Google Gemini API integration (credentials stored securely on the server; never exposed to the client).
2. **Deterministic Demo Mode**: A zero-configuration fallback featuring deterministic, verified analyses across Java, Python, JavaScript, TypeScript, C, and C++ to ensure uninterrupted demonstrations even in offline or credential-restricted presentation environments.

---

## 2. Problem Statement

Modern software engineering education and industry onboarding present critical hurdles:
- **Steep Codebase Learning Curves**: Students and junior engineers frequently struggle to mentally parse large, unfamiliar code routines and implicit side-effects.
- **Subtle Bug Diagnosis**: Vulnerabilities like unbounded static collections (memory leaks), race conditions, null pointer dereferences, and buffer overflows often escape manual inspection and standard IDE linters.
- **Unit Testing Deficits**: Writing thorough unit tests for edge conditions, boundary values, and negative cases is often neglected due to time pressure.
- **Algorithmic Opacity**: Connecting asymptotic Big-O notations to practical source code implementations remains challenging for students.
- **Unsafe AI Exposure**: Many naive AI web tools expose API keys on the frontend or blindly execute submitted code on application servers, introducing severe security vulnerabilities.

---

## 3. Project Objectives

1. **Security-First Architecture**: Isolate all API credentials server-side within the Java Spring Boot service. Ensure user code is analyzed statically via heuristics and LLM reasoning—**never** executed arbitrarily on the host.
2. **True Full-Stack Decoupling**: Build a modern, reactive single-page application (SPA) in React backed by robust Spring Boot REST endpoints with input validation, DTO encapsulation, and consistent error handling.
3. **Multi-Language Adaptability**: Provide first-class static inspection for six major languages: **Java, Python, JavaScript, TypeScript, C, and C++**.
4. **Reliable Demonstration Continuity**: Guarantee that the platform is 100% demonstrable in any academic review without crashing if external network access or paid AI API keys are unavailable.
5. **Session & History Persistence**: Store analysis history locally in browser storage for instant retrieval, inspection, and review.

---

## 4. Key Features

- **Integrated Source Code Editor**: Dark-themed editor with line numbers, syntax-aware line counters, custom tab indentation (2 spaces), character metrics, and sample snippet loaders.
- **Deep Code Explanation**: Dissects source code purpose, step-by-step logic, key functions and variables, anticipated runtime behavior, and potential hazards.
- **Intelligent Bug Diagnosis & Remediation**: Flags concurrency issues, memory leaks, resource mismanagement, and provides categorized severity indicators (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`) along with corrected drop-in code.
- **Automated Refactoring & Code Quality**: Re-engineers code for readability, type safety, modular boundaries, and performance optimization without altering business logic.
- **Automated Unit Test Generator**: Generates comprehensive, isolated test suites tailored to native testing frameworks: **JUnit 5** (Java), **pytest** (Python), and **Jest/Vitest** (JavaScript/TypeScript).
- **Algorithmic Complexity Profiler**: Formally derives Big-O asymptotic Time and Auxiliary Space bounds with mathematical justification.
- **Conversational Coding Chat**: Interactive question-answering assistant for concepts like memory management, asynchronous patterns, and testing patterns.
- **Persistent Analysis History**: Automatically saves analysis runs to `localStorage` with search filtering by type and language, modal review, one-click code copy, and delete management.
- **Authentication-Ready Architecture**: Built-in developer session interface detailing future Spring Security JWT migration contracts.

---

## 5. Technology Stack

### Frontend
- **Framework**: React 18.3.1 (Single Page Application)
- **Tooling & Bundler**: Vite 5.4.11
- **Routing**: React Router DOM 6.28.0
- **Styling**: Tailwind CSS 3.4.16 with dark-mode aesthetic, custom fonts (Inter & Fira Code), and glowing accents
- **Iconography**: Lucide React 0.460.0
- **Storage**: Browser LocalStorage API

### Backend
- **Language**: Java 21 / Java 23 (HotSpot 64-Bit Server VM)
- **Framework**: Spring Boot 3.3.5
- **Build System**: Apache Maven 3.9.16
- **Web Layer**: Spring Web (Spring MVC with embedded Apache Tomcat 10.1.31)
- **Validation**: Spring Boot Validation (Hibernate Validator 8.0.1 with Jakarta Validation)
- **HTTP Client**: Standard `java.net.http.HttpClient` (Asynchronous & Synchronous HTTP/2 support)
- **Serialization**: Jackson Databind 2.17.x

### AI & LLM Integration
- **Primary Provider**: Google Gemini REST API (`gemini-1.5-flash`, `gemini-1.5-pro`, `gemini-2.0-flash`)
- **Fallback Engine**: Built-in Deterministic Demo Service (zero dependencies, 100% offline uptime)

---

## 6. System Architecture

```
+-------------------------------------------------------------------------+
|                              CLIENT TIER                                |
|   React 18 + Vite SPA  |  Tailwind CSS  |  Lucide Icons  |  LocalStorage|
|   (Runs on http://localhost:5173 - Proxy /api requests to 8080)         |
+------------------------------------+------------------------------------+
                                     |
                                     | REST JSON (HTTP POST/GET)
                                     v
+------------------------------------+------------------------------------+
|                             BACKEND TIER                                |
|                   Spring Boot 3.3.5 REST API Service                    |
|                        (Runs on http://localhost:8080)                  |
|                                                                         |
|   [ Controllers ]                                                       |
|     * HealthController      (/api/health)                               |
|     * AnalysisController    (/api/analysis/*)                           |
|     * ChatController        (/api/chat)                                 |
|                                                                         |
|   [ Security & Validation ]                                             |
|     * GlobalExceptionHandler (400 Bad Request, 500 Internal Error)       |
|     * Jakarta Bean Validation (@NotBlank, @Size(max=50000))             |
|     * CorsConfig (CORS allowed origins: localhost:5173)                 |
|                                                                         |
|   [ Service Router ]                                                    |
|     * AiServiceRouter                                                   |
|          |                                                              |
|          +---> (If AI_ENABLED=true & key present)                       |
|          |         └──> GeminiAiService (Google Gemini API)             |
|          |                                                              |
|          +---> (If AI_ENABLED=false or fallback)                        |
|                    └──> DeterministicDemoAiService                      |
+------------------------------------+------------------------------------+
                                     |
                                     | Secure Server-Side HTTPS (API Key)
                                     v
+------------------------------------+------------------------------------+
|                            EXTERNAL AI                                  |
|            Google Gemini API (generativelanguage.googleapis.com)        |
+-------------------------------------------------------------------------+
```

---

## 7. Request-Response Lifecycle Flow

1. **User Action**: The user writes or pastes code into the React Code Editor, selects the language (e.g., `Java`), and clicks **Debug Code**.
2. **Client Validation**: The frontend validates that the editor content is non-empty and displays an interactive loading skeleton.
3. **API Dispatch**: `src/services/api.js` dispatches a `POST` request to `/api/analysis/debug`.
4. **Backend Ingestion**:
   - `AnalysisController` receives `AnalysisRequest`.
   - Jakarta Validation verifies `@NotBlank` and character length bounds (`<= 50,000`).
   - If invalid, `GlobalExceptionHandler` immediately returns HTTP 400 with a detailed field error payload.
5. **AI Service Routing**:
   - `AiServiceRouter` checks `AiProperties.isConfigured()`.
   - If enabled and `AI_API_KEY` is present, `GeminiAiService` constructs the structured prompt and calls Gemini API via `java.net.http.HttpClient`.
   - If credentials are unconfigured or the external provider fails/times out, `DeterministicDemoAiService` intercepts the request and generates a deterministic verified analysis.
6. **Response Delivery**: The structured `AnalysisResponse` containing summary, issues list, and corrected code is returned as JSON to the React client.
7. **Client Persistence & Rendering**: The frontend renders `AnalysisResultCard`, saves the record into `localStorage`, and updates the dashboard metric counter.

---

## 8. Database Design & Persistence Status

### Current MVP Implementation
- **Client-Side Persistence**: Browser `localStorage` (`smart_ai_code_assistant_history`) manages persistent analysis history across page refreshes and browser restarts.
- **Non-Blocking Operation**: The application starts immediately without requiring external database server installation or credentials.

### Target PostgreSQL Schema (Prepared for Production Persistence)

```sql
-- User Account Table
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Analysis Session Table
CREATE TABLE analysis_sessions (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) REFERENCES users(id) ON DELETE SET NULL,
    analysis_type VARCHAR(50) NOT NULL,
    language VARCHAR(30) NOT NULL,
    source_code TEXT NOT NULL,
    summary TEXT,
    result_json JSONB NOT NULL,
    model_used VARCHAR(100),
    is_demo BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_analysis_user ON analysis_sessions(user_id);
CREATE INDEX idx_analysis_type ON analysis_sessions(analysis_type);
CREATE INDEX idx_analysis_created ON analysis_sessions(created_at DESC);
```

---

## 9. API Endpoint Documentation

### Base URL
`http://localhost:8080/api`

### 1. Health Check
- **Endpoint**: `GET /api/health`
- **Description**: Returns backend service health, AI connection state, and active model.
- **Response Example**:
```json
{
  "status": "UP",
  "aiConfigured": false,
  "aiProvider": "Deterministic Demo Provider",
  "aiModel": "Deterministic Template Engine (v1.0)",
  "mode": "Demo Mode",
  "timestamp": "2026-10-29T04:30:31.053289696Z"
}
```

### 2. Code Explanation
- **Endpoint**: `POST /api/analysis/explain`
- **Request Body**:
```json
{
  "language": "java",
  "code": "public class UserSessionManager { private static final List<String> activeSessions = new ArrayList<>(); public void registerSession(String userId) { activeSessions.add(userId); } }"
}
```
- **Response Example**:
```json
{
  "success": true,
  "language": "java",
  "analysisType": "explain",
  "demoMode": true,
  "modelUsed": "Deterministic Demo Provider",
  "result": {
    "summary": "Source code implementation in JAVA performing data processing and algorithmic operations.",
    "purpose": "Encapsulates logic to manipulate domain collections and control flow.",
    "stepByStep": [
      "Initializes method signatures and accepts parameters into the local execution frame.",
      "Validates preconditions and checks for boundary or empty state values."
    ],
    "expectedBehavior": "Correctly handles standard inputs under nominal runtime conditions.",
    "edgeCases": [
      "Null or undefined argument input.",
      "Potential memory allocation issues if input scale grows unbounded."
    ],
    "complexity": {
      "timeComplexity": "O(N) linear time",
      "spaceComplexity": "O(1) constant auxiliary space"
    }
  },
  "timestamp": "2026-10-29T04:30:53.997106445Z"
}
```

### 3. Debug Code
- **Endpoint**: `POST /api/analysis/debug`
- **Request Body**:
```json
{
  "language": "python",
  "code": "def divide(a, b): return a / b"
}
```
- **Response Example**:
```json
{
  "success": true,
  "language": "python",
  "analysisType": "debug",
  "demoMode": true,
  "result": {
    "summary": "Static analysis identified potential issues in the submitted PYTHON code.",
    "issues": [
      {
        "severity": "HIGH",
        "title": "Missing Boundary & Null Guard Validation",
        "location": "Input parameter handling",
        "explanation": "Method arguments are dereferenced without asserting non-null constraints.",
        "suggestedFix": "Add defensive guards at the start of the method."
      }
    ],
    "correctedCode": "// Corrected PYTHON code with defensive guards\n..."
  }
}
```

### 4. Improve Code
- **Endpoint**: `POST /api/analysis/improve`
- **Description**: Generates refactored, idiomatic code with architectural explanation.

### 5. Generate Tests
- **Endpoint**: `POST /api/analysis/tests`
- **Description**: Produces JUnit 5, pytest, or Jest/Vitest unit test suites.

### 6. Analyze Complexity
- **Endpoint**: `POST /api/analysis/complexity`
- **Description**: Evaluates Big-O asymptotic Time and Auxiliary Space complexity bounds.

### 7. Conversational Chat
- **Endpoint**: `POST /api/chat`
- **Request Body**:
```json
{
  "message": "What causes memory leaks in Java?",
  "language": "java"
}
```
- **Response Example**:
```json
{
  "success": true,
  "reply": "In **JAVA**, memory leaks typically occur when references are retained by static fields, unbounded collections, or unclosed file descriptors...\n\n*Note: Running in Demo Mode.*",
  "demoMode": true,
  "modelUsed": "Deterministic Demo Provider"
}
```

---

## 10. Installation Prerequisites

- **Java Development Kit (JDK)**: Java 21 or Java 23 installed
- **Apache Maven**: Version 3.8+ (Maven wrapper pre-configured in project)
- **Node.js**: Version 18.0.0 or higher (v20+ recommended)
- **npm**: Version 9.0.0 or higher
- **Web Browser**: Modern Chromium, Firefox, or Safari browser

---

## 11. Running the Application

### Running the Backend (Spring Boot)

1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Build the application and run unit tests:
   ```bash
   mvn clean test
   ```
3. Start the Spring Boot application:
   ```bash
   mvn spring-boot:run
   ```
   *Or execute the packaged executable JAR:*
   ```bash
   java -jar target/smart-ai-code-assistant-backend-1.0.0.jar
   ```
4. The backend starts on: `http://localhost:8080`
   Verify health:
   ```bash
   curl http://localhost:8080/api/health
   ```

### Running the Frontend (React + Vite)

1. Open a second terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies (if not already installed):
   ```bash
   npm install
   ```
3. Launch the development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to:
   ```
   http://localhost:5173
   ```

---

## 12. AI Provider Configuration (Google Gemini)

To switch the application from **Demo Mode** to **Live AI Mode**:

1. Visit [Google AI Studio](https://aistudio.google.com/) and generate an API key.
2. In the `backend/` directory, create a `.env` file or export environment variables:
   ```bash
   export AI_ENABLED=true
   export AI_PROVIDER=gemini
   export AI_API_KEY=AIzaSy...YourActualGeminiKey
   export AI_MODEL=gemini-1.5-flash
   ```
3. Restart the Spring Boot backend:
   ```bash
   java -jar target/smart-ai-code-assistant-backend-1.0.0.jar
   ```
4. Refresh `http://localhost:5173`. The connection pill will display:
   `Live AI (gemini-1.5-flash)`.

---

## 13. Environment Variables Reference

### Backend (`backend/.env`)

| Variable | Default Value | Description |
|---|---|---|
| `PORT` | `8080` | Spring Boot HTTP server port |
| `AI_ENABLED` | `false` | Enables external generative AI API calls |
| `AI_PROVIDER` | `gemini` | AI provider adapter (`gemini`) |
| `AI_API_KEY` | *(empty)* | Secret API key for Google Gemini |
| `AI_MODEL` | `gemini-1.5-flash` | Model identifier (`gemini-1.5-flash`, `gemini-1.5-pro`) |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Allowed frontend origins for CORS |

### Frontend (`frontend/.env`)

| Variable | Default Value | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `/api` | Base REST API proxy URL |
| `VITE_APP_TITLE` | `Smart AI Code Assistant` | Application branding title |

> **Security Rule**: Never configure `AI_API_KEY` in frontend `.env` files. Client environment variables are exposed in compiled JavaScript bundles.

---

## 14. Demo Mode Instructions

If you are demonstrating this project without an internet connection or without an AI API key:
1. Ensure `AI_ENABLED=false` or simply leave `AI_API_KEY` unset.
2. The application automatically initializes in **Demo Mode**.
3. In the Code Workspace, click **Load Sample** and choose any language (Java, Python, JavaScript, TypeScript, C, C++).
4. Click **Explain Code**, **Debug Code**, **Improve Code**, **Generate Tests**, or **Analyze Complexity**.
5. The system serves deterministic, verified analyses labeled with transparent **Demo Output** badges.

---

## 15. Testing & Verification Results

### Backend Automated Test Suite
- **Framework**: Spring Boot Test with JUnit 5 and MockMvc
- **Test Command**: `mvn clean test`
- **Results**:
  - `HealthControllerTest`: Passed (1/1 tests)
  - `AnalysisControllerTest`: Passed (4/4 tests including validation constraints)
  - `ChatControllerTest`: Passed (2/2 tests including bad request handling)
  - **Total**: **7 tests run, 0 failures, 0 errors, 0 skipped**

### Frontend Production Build
- **Bundler**: Vite 5.4.11
- **Command**: `npm run build`
- **Result**: `✓ built in 5.18s` (Zero compilation errors, chunk size optimized)

---

## 16. Current Limitations

1. **Static Analysis Only**: For strict security compliance, submitted source code is analyzed statically through AST heuristic rules and LLM reasoning. The server deliberately does not execute arbitrary submitted code.
2. **Local Session Scope**: In the current MVP phase, user authentication runs in local developer mode and analysis history is persisted in browser `localStorage`.
3. **Single File Context**: The workspace currently analyzes single code snippets rather than multi-file git repositories.

---

## 17. Future Enhancements

- [ ] **Multi-File Project Analysis**: Upload zip archives or link GitHub repositories for inter-file reference tracking.
- [ ] **Containerized Sandboxed Code Execution**: Execute generated unit tests in ephemeral Docker containers to verify test passage dynamically.
- [ ] **Spring Security + JWT Authentication**: Full server-side user registration, password hashing with BCrypt, and token-based API authentication.
- [ ] **PostgreSQL Persistence**: Migrate analysis history to persistent PostgreSQL storage using Spring Data JPA.

---

## 18. Screenshots Guide

To include screenshots in this repository for GitHub and portfolio presentation:
1. Capture screenshots of:
   - `landing-page.png`: Hero section and interactive code preview.
   - `workspace-dual-pane.png`: Code editor with diagnosis and refactored code.
   - `debug-findings.png`: Categorized bug list with severity tags.
   - `chat-interface.png`: Conversational assistant dialogue.
   - `analysis-history.png`: Filterable saved sessions list.
2. Place image files in `docs/screenshots/`.
3. Reference them using standard Markdown: `![Workspace](docs/screenshots/workspace-dual-pane.png)`.

---

## 19. Resume & GitHub Project Summary

**Smart AI Code Assistant** | *Java Spring Boot, React, Vite, Tailwind CSS, Google Gemini API*
- Architected and built an AI-assisted developer productivity platform supporting code comprehension, bug remediation, automated test synthesis, and Big-O complexity profiling across 6 programming languages.
- Implemented a decoupled REST API using Java 21 and Spring Boot 3.3.5 with custom DTO validation, structured exception handling, and configurable AI provider adapters with zero-fail demo fallback.
- Built a responsive single-page application in React 18 featuring custom line-number code editors, tab-indentation handling, real-time status diagnostics, and persistent local storage caching.
- Enforced strict security practices: 100% server-side credential isolation, zero client secret exposure, input size limits, and refusal of arbitrary remote code execution.

---

## 20. License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
