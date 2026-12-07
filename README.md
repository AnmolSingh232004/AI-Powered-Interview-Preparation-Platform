# AI-Powered Interview Preparation Platform (InterviewAI)

A full-stack technical interview practice platform built with **Java 17, Spring Boot, Spring Security (JWT), PostgreSQL, and React**. Users can select a role or custom topic, configure difficulty and question count (`1–20`), take timed or untimed multiple-choice assessments generated dynamically by an LLM, and receive automated scoring with structured AI feedback.

**Live Deployment:** [https://interview-ai-anmol.duckdns.org](https://interview-ai-anmol.duckdns.org) *(AWS EC2 Ubuntu + Docker Compose + Nginx + Caddy HTTPS)*  
*(Note: The legacy v1 Vercel/Render demo on `main` has been superseded by this modernized architecture on `modernize`.)*

---

## Features

- **Stateless JWT Authentication & Demo Mode:** Secure user registration and login backed by BCrypt password hashing and signed JWTs (`Authorization: Bearer <token>`), plus a one-click **Continue with Demo Account** option (`demo@interviewai.dev`) for instant evaluation.
- **Dynamic AI Question Generation:** Generates role- and difficulty-tailored MCQs (`1–20` questions) across 19+ grouped engineering topics or any custom topic using an OpenAI-compatible Chat Completions API.
- **Interactive Assessment Experience:**
  - Keyboard shortcuts (`1–4` / `A–D` to select options, `F` to flag questions, `0` to clear).
  - Optional **Timed Mode** (`1 minute per question` countdown with auto-submit at `00:00`).
  - Automatic in-progress quiz state persistence in `sessionStorage` to prevent accidental progress loss on mobile refreshes.
  - Post-submission answer review with `All` / `Incorrect` / `Flagged` filters, **Retry Missed** mode, and clipboard score sharing.
- **Resilient Backend Engineering:**
  - Jakarta Bean Validation (`@Valid`, `@NotBlank`, `@Email`, `@Size`, `@Min`/`@Max`) on all request DTOs.
  - Centralized `@RestControllerAdvice` exception handling mapping errors cleanly to `400`, `401`, `409`, and `502` JSON responses without leaking stack traces.
  - Markdown code-fence sanitization before Jackson JSON deserialization and `RestTemplate` connect/read timeouts (`5s` / `60s`).
- **Interactive API Docs:** Built-in Swagger UI available at `/swagger-ui.html`.

---

## Architecture

```text
Internet (HTTPS :443 / HTTP :80)
      │
      ▼
┌──────────────────────────────────────────────────────────┐
│  Caddy Reverse Proxy (Ubuntu Host)                       │
│  • Automatic Let's Encrypt TLS certificate renewal       │
│  • Terminates HTTPS for interview-ai-anmol.duckdns.org   │
└───────────────────────────┬──────────────────────────────┘
                            │ HTTP (127.0.0.1:8080)
                            ▼
┌──────────────────────────────────────────────────────────┐
│  Frontend Container (Nginx)                              │
│  • Serves compiled React + Vite static assets            │
│  • Proxies /api/* requests to backend:8080 (same-origin) │
└───────────────────────────┬──────────────────────────────┘
                            │ Docker Internal Network
                            ▼
┌──────────────────────────────────────────────────────────┐
│  Backend Container (Spring Boot 3 / Java 17)             │
│  • Stateless JWT security filter & REST controllers      │
│  • Calls external LLM API (OpenAI-compatible endpoint)   │
└───────────────────────────┬──────────────────────────────┘
                            │ Docker Internal Network (:5432)
                            ▼
┌──────────────────────────────────────────────────────────┐
│  Database Container (PostgreSQL 18)                      │
│  • Isolated on internal bridge network (no host ports)   │
│  • Persisted via Docker named volume (postgres_data)     │
└──────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Java 17, Spring Boot, Spring Security (Stateless JWT), Spring Data JPA, Hibernate, Jakarta Validation, Springdoc OpenAPI (Swagger UI) |
| **Frontend** | React 18, Vite, Material UI (MUI), React Router |
| **Database** | PostgreSQL 18 |
| **AI Integration** | OpenAI-compatible Chat Completions API (`RestTemplate` + Jackson) |
| **Testing & CI** | JUnit 5, Mockito, ESLint, GitHub Actions CI |
| **Infrastructure** | Docker, Docker Compose, Nginx, Caddy (Let's Encrypt HTTPS), AWS EC2 (Ubuntu) |

---

## Getting Started

### Prerequisites
- **Docker & Docker Compose** (recommended for single-command startup)
- Or for local development without Docker: **Java 17+**, **Node.js 20+**, and **PostgreSQL**
- An API key for an OpenAI-compatible LLM provider (e.g., Groq, OpenAI, OpenRouter)

### 1. Run with Docker Compose (Recommended)

1. **Clone the repository:**
   ```bash
   git clone -b modernize https://github.com/AnmolSingh232004/AI-Powered-Interview-Preparation-Platform.git
   cd AI-Powered-Interview-Preparation-Platform
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Generate a strong JWT secret (`openssl rand -base64 48`) and populate `.env`:
   ```env
   POSTGRES_PASSWORD=your_secure_db_password
   JWT_SECRET=your_base64_encoded_secret_key
   AI_API_URL=https://api.groq.com/openai/v1/chat/completions
   AI_API_KEY=your_llm_api_key
   AI_MODEL=openai/gpt-oss-120b
   VITE_API_URL=
   ```
   *(Leave `VITE_API_URL=` empty when running behind Nginx so API calls use same-origin `/api` routing.)*

3. **Build and launch all services:**
   ```bash
   docker compose -f docker-compose.prod.yml up -d --build
   ```

4. **Verify health:**
   ```bash
   curl http://localhost/api/health
   # Expected: {"status":"Backend is running"}
   ```

### 2. Run Locally (Without Docker)

1. **Start PostgreSQL** and create a database named `interview_db`.
2. **Start the Spring Boot backend:**
   ```bash
   cd backend
   export JWT_SECRET=$(openssl rand -base64 48)
   export AI_API_URL=https://api.groq.com/openai/v1/chat/completions
   export AI_API_KEY=your_llm_api_key
   ./mvnw spring-boot:run
   ```
   Backend runs on `http://localhost:8080` (Swagger UI: `http://localhost:8080/swagger-ui.html`).

3. **Start the React frontend:**
   ```bash
   cd frontend
   npm install
   VITE_API_URL=http://localhost:8080 npm run dev
   ```
   Frontend runs on `http://localhost:5173`.

---

## Environment Variables

| Variable | Required | Description |
| :--- | :---: | :--- |
| `JWT_SECRET` | Yes | Secret key used by Spring Security to sign and verify JWTs (application fails fast if unset). |
| `AI_API_URL` | Yes | OpenAI-compatible chat completions endpoint URL. |
| `AI_API_KEY` | Yes | Bearer API key for the upstream LLM provider. |
| `AI_MODEL` | No | Model identifier passed to the LLM endpoint (defaults to `openai/gpt-oss-120b`). |
| `POSTGRES_PASSWORD` | Yes (Prod) | Database password used by `docker-compose.prod.yml`. |
| `VITE_API_URL` | No | Backend base URL for local dev (`http://localhost:8080`); leave empty in Docker/Nginx builds. |

---

## API Examples

### Health Check
```bash
curl http://localhost:8080/api/health
```

### Register a User
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Anmol","email":"anmol@example.com","password":"password123"}'
```

### Login & Capture JWT
```bash
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"anmol@example.com","password":"password123"}' | jq -r '.token')
```

### Generate Interview Questions (Authenticated)
```bash
curl -X POST http://localhost:8080/api/interview/questions \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"role":"Java & Spring Boot","difficulty":"Intermediate","count":5}'
```

---

## Running Tests & CI

Every push and pull request runs automated verification via **GitHub Actions** (`.github/workflows/ci.yml`):

```bash
# Backend unit tests (JUnit 5 + Mockito — runs without external DB or LLM calls)
cd backend && ./mvnw -B verify

# Frontend lint & production bundle check
cd frontend && npm ci && npm run lint && npm run build
```

---

## Cloud Deployment (AWS EC2)

The production stack is deployed on an **AWS EC2 Ubuntu** instance:
- **Network Isolation:** `docker-compose.prod.yml` exposes zero host ports for PostgreSQL (`5432`) or Spring Boot (`8080`). Only `22` (SSH), `80` (HTTP), and `443` (HTTPS) are open in the EC2 Security Group.
- **HTTPS Termination:** **Caddy** runs on the host to automatically provision and renew Let's Encrypt TLS certificates for `interview-ai-anmol.duckdns.org`, forwarding traffic to Nginx on `127.0.0.1:8080`.
- Full step-by-step setup instructions are documented in [`docs/DEPLOY_AWS.md`](docs/DEPLOY_AWS.md).

---

## Known Trade-Offs & Scope Boundaries

To keep the architecture lightweight and appropriate for a single-user practice tool, several deliberate trade-offs were made:
1. **Stateless Quiz Scoring:** During test submission, the frontend sends the question list alongside the user's selected answer indices for scoring rather than persisting active quiz sessions and hidden answer keys in PostgreSQL or Redis.
2. **No Redis Caching:** Because each quiz generation request intentionally asks the LLM for fresh, varied questions rather than serving repeated read-heavy queries, adding Redis would introduce memory overhead without improving latency or variety.
3. **Short-Lived Stateless JWTs Only:** Authentication uses stateless access tokens without refresh token rotation.
4. **Shared Free-Tier LLM Quota:** Question generation and feedback depend on an external LLM provider's rate limits and response times.
