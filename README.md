# Smart AI Code Assistant

> **A Next-Generation AI Developer Productivity & Code Intelligence Platform**  
> *Software Engineering Capstone College Project • Full-Stack Architecture*

[![Spring Boot](https://img.shields.io/badge/Spring_Boot-4.2.1-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18.3.1-blue.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4.16-38bdf8.svg)](https://tailwindcss.com/)
[![Java](https://img.shields.io/badge/Java-25-orange.svg)](https://openjdk.org/)
[![License](https://img.shields.io/badge/License-MIT-lightgrey.svg)](LICENSE)

---

## 1. Project Overview

**Smart AI Code Assistant** is an intelligent, developer-centric learning and productivity platform designed to bridge the gap between academic theory and enterprise-grade software development. Built with a high-performance **React + Vite** frontend and an enterprise **Java Spring Boot 4** REST API backend, the application assists developers and computer science students in comprehending unfamiliar codebases, diagnosing subtle logic and memory bugs, refactoring code according to clean code principles, synthesizing automated unit tests, profiling algorithmic Big-O complexity, and interacting via a conversational developer chat.

The platform uses server-side Groq by default and supports Google Gemini as an alternative. Provider failures are surfaced to the user; responses are never silently replaced with generated demo content. Deterministic responses are available only in the automated test profile.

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
4. **Honest Provider Availability**: Report missing credentials and upstream AI failures instead of presenting template output as a genuine model response.
5. **Account Data Isolation**: Persist users, AI history, conversations, saved code, workspaces, and preferences in PostgreSQL, scoped to the authenticated account.

---

## 4. Key Features

- **Integrated Source Code Editor**: Dark-themed editor with line numbers, syntax-aware line counters, custom tab indentation (2 spaces), character metrics, and sample snippet loaders.
- **Deep Code Explanation**: Dissects source code purpose, step-by-step logic, key functions and variables, anticipated runtime behavior, and potential hazards.
- **Intelligent Bug Diagnosis & Remediation**: Flags concurrency issues, memory leaks, resource mismanagement, and provides categorized severity indicators (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`) along with corrected drop-in code.
- **Automated Refactoring & Code Quality**: Re-engineers code for readability, type safety, modular boundaries, and performance optimization without altering business logic.
- **Automated Unit Test Generator**: Generates comprehensive, isolated test suites tailored to native testing frameworks: **JUnit 5** (Java), **pytest** (Python), and **Jest/Vitest** (JavaScript/TypeScript).
- **Algorithmic Complexity Profiler**: Formally derives Big-O asymptotic Time and Auxiliary Space bounds with mathematical justification.
- **Conversational Coding Chat**: Interactive question-answering assistant for concepts like memory management, asynchronous patterns, and testing patterns.
- **Persistent Analysis History**: Saves signed-in users' analysis runs to PostgreSQL with search filtering by type and language, detail review, and per-account deletion.
- **Secure Authentication**: Registration and login with BCrypt password hashing, JWT access cookies, CSRF protection, logout revocation, and private profile APIs.
- **Personal Data**: Server-side dashboard statistics, workspace, conversations, saved code, and preferences are isolated by authenticated user identity.

---

## 5. Technology Stack

### Frontend
- **Framework**: React 18.3.1 (Single Page Application)
- **Tooling & Bundler**: Vite 5.4.11
- **Routing**: React Router DOM 6.28.0
- **Styling**: Tailwind CSS 3.4.16 with dark-mode aesthetic, custom fonts (Inter & Fira Code), and glowing accents
- **Iconography**: Lucide React 0.460.0
- **Storage**: PostgreSQL-backed REST APIs; no account data is trusted from browser storage

### Backend
- **Language**: Java 25 (HotSpot 64-Bit Server VM)
- **Framework**: Spring Boot 4.2.1
- **Persistence**: Spring Data JPA, Hibernate, PostgreSQL, Flyway migrations
- **Security**: Spring Security, JWT, BCrypt, CSRF protection
- **Build System**: Apache Maven 3.9.16
- **Web Layer**: Spring Web (Spring MVC with embedded Apache Tomcat 10.1.31)
- **Validation**: Spring Boot Validation (Hibernate Validator 8.0.1 with Jakarta Validation)
- **HTTP Client**: Standard `java.net.http.HttpClient` (Asynchronous & Synchronous HTTP/2 support)
- **Serialization**: Jackson Databind 2.17.x

### AI & LLM Integration
- **Providers**: Groq OpenAI-compatible Chat Completions API and Google Gemini REST API
- **Credentials**: Read only by the backend from environment configuration
- **Test Provider**: Deterministic responses are restricted to automated tests and are unavailable in production

---

## 6. System Architecture

```
+-------------------------------------------------------------------------+
| CLIENT: React + Vite SPA | HttpOnly JWT cookie | CSRF token             |
| http://localhost:5173    | /api proxied to Spring Boot :8080            |
+------------------------------------+------------------------------------+
                                     |
                                     | Authenticated REST JSON
                                     v
+------------------------------------+------------------------------------+
| BACKEND: Spring Boot 4.2.1                                           |
| Auth/profile/dashboard | Analysis/history | Workspace/chat/saved code   |
| Spring Security | BCrypt | JWT session revocation | CSRF | validation   |
| JPA/Hibernate | additive Flyway migrations | PostgreSQL                 |
| Groq / Gemini provider router; explicit demo mode only                 |
+---------------------------+------------------------+--------------------+
                            |                        |
                            v                        v
                     PostgreSQL                 Groq / Gemini APIs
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
5. **Identity & Validation**: Spring Security validates the JWT and resolves the account ID from the authenticated principal; request-supplied user IDs are not used for ownership.
6. **AI Service Routing**: `AiServiceRouter` dispatches to the configured Groq or Gemini provider. Missing credentials or provider failures return explicit HTTP errors; deterministic output is unavailable outside automated tests.
7. **Persistence & Delivery**: Analysis results are saved to PostgreSQL when account auto-save is enabled. Dashboard totals and history are queried from the authenticated user's rows.

---

## 8. Database Design & Persistence Status

The backend uses PostgreSQL through Spring Data JPA/Hibernate. Versioned Flyway migrations create the schema additively; Hibernate runs with `ddl-auto=validate`, not schema recreation.

The schema contains:
- `app_users` and `auth_sessions` for BCrypt accounts and revocable JWT sessions.
- `analysis_history` for per-user analysis payloads and results.
- `ai_requests` for completed AI operations and recent dashboard activity; V2 backfills existing saved analyses and assistant replies.
- `conversations` and `conversation_messages` for persistent chat threads.
- `saved_code` and `workspaces` for private code records and editor state.
- `user_preferences` for per-user defaults and history auto-save settings.

Rows are linked to the owning user with foreign keys and ownership-scoped repository queries. Migrations add tables and indexes without dropping existing tables or data.

---

## 9. API Endpoint Documentation

### Base URL
`http://localhost:8080/api`

All endpoints other than `GET /health`, `GET /auth/csrf`, `POST /auth/register`, and `POST /auth/login` require the HttpOnly `SMART_AI_ACCESS` JWT cookie. Mutating requests to protected endpoints require the `XSRF-TOKEN` cookie and matching `X-XSRF-TOKEN` header. Response bodies below illustrate response shapes; live content is generated by the configured provider, and provider failures are returned as errors.

| Method | Path | Purpose |
|---|---|---|
| GET | `/auth/csrf` | Issue a CSRF token for browser mutations |
| POST | `/auth/register` | Register and start an authenticated session |
| POST | `/auth/login` | Authenticate and issue an access cookie |
| POST | `/auth/logout` | Revoke the active session and clear its cookie |
| GET / PUT | `/me` | Read/update the authenticated user's profile |
| GET | `/dashboard` | Read database-backed, user-specific metrics |
| POST | `/analysis/{explain,debug,improve,tests,complexity}` | Run analysis and optionally persist history |
| GET / DELETE | `/history` | List or clear the authenticated user's history |
| GET / DELETE | `/history/{id}` | Read or delete an owned history item |
| POST / GET / DELETE | `/conversations` | Create, list, or delete owned conversations |
| GET | `/conversations/{id}` | Read an owned conversation and its messages |
| POST | `/chat` | Send a message; conversation identity/history are server-managed |
| GET / PUT | `/workspace` | Read/update the authenticated user's workspace |
| GET / POST / PUT / DELETE | `/saved-code[/{id}]` | Manage the authenticated user's saved code |
| GET / PUT | `/preferences` | Read/update user preferences |

### 1. Health Check
- **Endpoint**: `GET /api/health`
- **Description**: Returns backend service health, AI connection state, and active model.
- **Response Example**:
```json
{
  "status": "UP",
  "aiConfigured": false,
  "aiProvider": "Google Gemini",
  "aiModel": "gemini-1.5-flash",
  "mode": "AI Unavailable",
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
  "demoMode": false,
  "modelUsed": "Groq (configured model)",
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
  "reply": "Example generated response from the configured AI provider.",
  "demoMode": false,
  "modelUsed": "Groq (configured model)"
}
```

---

## 10. Installation Prerequisites

- **Java Development Kit (JDK)**: Java 25 installed
- **Apache Maven**: Version 3.6.3 or later (no Maven wrapper is included)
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
2. Create a local `backend/.env` from `.env.example`. Set PostgreSQL credentials and a private Base64 JWT secret of at least 32 bytes. The schema is applied with Flyway at startup; existing tables are not recreated.
3. Select Java 25 and build/test:
   ```bash
   export JAVA_HOME=/path/to/jdk-25
   export PATH="$JAVA_HOME/bin:$PATH"
   mvn clean test
   ```
4. Start the Spring Boot application:
   ```bash
   mvn spring-boot:run
   ```
   *Or execute the packaged executable JAR:*
   ```bash
   java -jar target/smart-ai-code-assistant-backend-1.0.0.jar
   ```
5. The backend starts on: `http://localhost:8080`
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

## 12. AI Provider Configuration

Groq is the default provider. Configure credentials only in `backend/.env` or the backend runtime environment:

```properties
AI_ENABLED=true
AI_PROVIDER=groq
GROQ_API_KEY=your_server_side_key
GROQ_MODEL=llama-3.3-70b-versatile
```

To use Gemini instead, set `AI_PROVIDER=gemini`, `AI_API_KEY`, and `AI_MODEL`. Restart the backend after configuration. Never place provider credentials in a frontend `.env` file or commit a real key.

---

## 13. Environment Variables Reference

### Backend (`backend/.env`)

| Variable | Default Value | Description |
|---|---|---|
| `SERVER_PORT` | `8080` | Spring Boot HTTP server port |
| `DB_URL` | `jdbc:postgresql://localhost:5432/smart_code_assistant` | PostgreSQL JDBC URL |
| `DB_USERNAME`, `DB_PASSWORD` | *(required)* | PostgreSQL credentials |
| `JWT_SECRET` | *(required)* | Base64-encoded secret with at least 32 decoded bytes |
| `JWT_ISSUER` | `smart-ai-code-assistant` | JWT issuer claim |
| `JWT_ACCESS_TOKEN_SECONDS` | `900` | Access-token lifetime |
| `AUTH_COOKIE_SECURE` | `false` | Set `true` when served over HTTPS |
| `AUTH_ALLOWED_ORIGINS` | localhost frontend origins | Allowed browser origins |
| `AI_ENABLED` | `false` | Enables the selected live AI provider |
| `AI_PROVIDER` | `groq` | `groq` or `gemini` |
| `GROQ_API_KEY` | *(empty)* | Server-side Groq credential |
| `GROQ_MODEL` | `llama-3.3-70b-versatile` | Groq model identifier enabled for your account |
| `AI_API_KEY`, `AI_MODEL` | Gemini default model | Server-side Gemini credential and model |

### Frontend (`frontend/.env`)

| Variable | Default Value | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `/api` | Base REST API proxy URL |
| `VITE_APP_TITLE` | `Smart AI Code Assistant` | Application branding title |

> **Security Rule**: Never configure `AI_API_KEY` in frontend `.env` files. Client environment variables are exposed in compiled JavaScript bundles.

---

## 14. Container Deployment

The repository includes Dockerfiles for the Java 25 backend and Vite/Nginx frontend, a PostgreSQL-backed Compose stack, and a CI workflow. The Nginx container serves the SPA and reverse-proxies `/api` to the backend, keeping the browser and secure auth cookies on one origin.

1. Copy the root environment template and populate real secrets locally:
   ```bash
   cp .env.example .env
   ```
   Generate a JWT secret with `openssl rand -base64 48`, set a strong database password, and provide a valid Groq API key. Never commit `.env`.
2. Start the stack:
   ```bash
   docker compose up --build -d
   ```
3. Open `http://localhost:8080`. PostgreSQL data is stored in the named `postgres_data` volume; Flyway applies only additive migrations.
4. For HTTPS production hosting, set `AUTH_COOKIE_SECURE=true`, configure `AUTH_ALLOWED_ORIGINS` and `CORS_ALLOWED_ORIGINS` to the public origin, and terminate TLS at a trusted reverse proxy/platform. Restrict database networking to the application network and store secrets in the host's secret manager.

This repository cannot provision a public website by itself. A public URL requires a hosting account, domain/TLS configuration, and privately configured database/JWT/Groq secrets.

---

## 15. Testing & Verification Results

### Backend Automated Test Suite
- **Framework**: Spring Boot Test, JUnit 5, MockMvc, and PostgreSQL Testcontainers
- **Test Command**: `mvn -f backend/pom.xml clean verify`
- Requires Docker for PostgreSQL integration tests.
- Covers additive migration/replay, registration, password hashing/change, JWT login/logout, CSRF, provider request/error mapping, persistence, and cross-user ownership.

### Frontend Production Build
- **Bundler**: Vite 5.4.11
- **Command**: `npm run build`
- **Result**: `✓ built in 5.18s` (Zero compilation errors, chunk size optimized)

---

## 16. Current Limitations

1. **External Runtime Configuration**: The backend requires PostgreSQL credentials and a JWT signing secret before it starts. Live AI requests also require provider credentials and network access.
2. **Groq Live Call**: Automated tests validate the Groq HTTP contract locally; live provider calls require a valid, authorized API key and are not run by default.
3. **Single File Context**: The workspace currently analyzes single code snippets rather than multi-file git repositories.

---

## 17. Future Enhancements

- [ ] **Multi-File Project Analysis**: Upload zip archives or link GitHub repositories for inter-file reference tracking.
- [ ] **Containerized Sandboxed Code Execution**: Execute generated unit tests in ephemeral Docker containers to verify test passage dynamically.
- [x] **Spring Security + JWT Authentication**: Server-side registration, BCrypt password hashing, revocable JWT sessions, and account-scoped API access.
- [x] **PostgreSQL Persistence**: Flyway-managed schema for users, analysis history, conversations, saved code, workspace, and preferences.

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

**Smart AI Code Assistant** | *Java Spring Boot, React, Vite, PostgreSQL, Groq and Gemini APIs*
- Architected and built an AI-assisted developer productivity platform supporting code comprehension, bug remediation, automated test synthesis, and Big-O complexity profiling across 6 programming languages.
- Implemented a decoupled REST API using Java 25 and Spring Boot 4.2.1 with BCrypt/JWT authentication, CSRF protection, Flyway-managed PostgreSQL, and owner-scoped data access.
- Built a responsive React 18 single-page application with account-backed workspace, dashboard, analysis history, conversations, saved code, and preferences.
- Enforced strict security practices: 100% server-side credential isolation, zero client secret exposure, input size limits, and refusal of arbitrary remote code execution.

---

## 20. License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.


## 🚀 Live Demo

Try the deployed application:

🌐 **Live Application:** [Smart AI Code Assistant](https://smart-ai-code-assistant.vercel.app)

💻 **GitHub Repository:** [View Source Code](https://github.com/MahathiKanigiri006/Smart-AI-Code-Assistant)















