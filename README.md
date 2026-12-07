# AI Interview Preparation Platform

Full-stack app for practicing technical interviews: register/login with JWT, generate AI-powered multiple-choice questions for a role and difficulty, submit answers, and receive AI-generated feedback.

> Live demo: https://ai-powerd-interview-prep.vercel.app

## What It Does

- Register an account and log in with email + password (a valid account and JWT are required).
- Generate 1–20 AI-generated MCQ questions for a selected role (Java Backend, Frontend, DevOps) and difficulty (Beginner, Intermediate, Advanced).
- Answer questions in the browser and submit the quiz.
- Get a score plus structured AI feedback on strengths, gaps, skipped questions, and next steps.
- Health check endpoint for deployments.

## Architecture

```
┌───────────────────────────┐
│  React + Vite + MUI       │
│  (nginx in Docker :5173)  │
└─────────────┬─────────────┘
              │  /api/*  (Authorization: Bearer <JWT>)
              ▼
┌───────────────────────────┐        ┌──────────────────────┐
│  Spring Boot REST API     │───────▶│  AI Provider (LLM)   │
│  Security + Validation    │        │  chat completions    │
│  (:8080)                  │        └──────────────────────┘
└─────────────┬─────────────┘
              │ JPA / Hibernate
              ▼
┌───────────────────────────┐
│  PostgreSQL (:5432)       │
└───────────────────────────┘
```

In Docker Compose, nginx serves the built frontend and reverse-proxies `/api` to the backend, so the browser talks to a single origin.

## Tech Stack

**Frontend:** React 19, Vite, Material UI, React Router

**Backend:** Java 17, Spring Boot 3.5, Spring Security (JWT), Spring Data JPA, Bean Validation, springdoc OpenAPI (Swagger UI)

**Database:** PostgreSQL

**AI:** OpenAI-compatible chat completions API

**Infrastructure:** Docker, Docker Compose, nginx, GitHub Actions CI

## Setup

### Docker Compose (recommended)

1. Create your environment file and fill in the values:

   ```bash
   cp .env.example .env
   ```

   Set at minimum `JWT_SECRET` (32+ characters), `AI_API_URL`, and `AI_API_KEY`. `AI_MODEL` defaults to `openai/gpt-oss-120b` when unset.

2. Start everything:

   ```bash
   docker compose up --build
   ```

3. Open:
   - App: http://localhost:5173
   - Backend health: http://localhost:8080/api/health
   - Swagger UI: http://localhost:8080/swagger-ui.html

### Local Development

Prerequisites: Java 17, Node 20+, PostgreSQL.

Backend:

```bash
cd backend
# Provide config via environment variables (or an IDE run configuration)
export JWT_SECRET="your-very-long-secret-at-least-32-chars"
export AI_API_URL="https://your-ai-provider/v1/chat/completions"
export AI_API_KEY="your-api-key"
export AI_MODEL="openai/gpt-oss-120b"

export SPRING_DATASOURCE_URL="jdbc:postgresql://localhost:5432/interviewdb"
export SPRING_DATASOURCE_USERNAME="interview"
export SPRING_DATASOURCE_PASSWORD="interview"

./mvnw spring-boot:run
```

Frontend:

```bash
cd frontend
npm ci
# Create frontend/.env with the backend URL for local dev
echo "VITE_API_URL=http://localhost:8080" > .env
npm run dev
```

Open http://localhost:5173, register an account, then log in.

## Deployment

For a low-cost AWS EC2 deployment over plain HTTP, use the production Compose file:

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

Nginx serves the React build on port 80 and reverse-proxies `/api` to Spring Boot. PostgreSQL and the backend stay internal to the Docker network and are not published on the host, so only SSH (22) and HTTP (80) need to be reachable. See [docs/DEPLOY_AWS.md](docs/DEPLOY_AWS.md) for the full AWS EC2 Free Plan runbook.

## Environment Variables

| Variable | Description |
| --- | --- |
| `POSTGRES_PASSWORD` | PostgreSQL password used by `docker-compose.prod.yml`. Use a strong, unique value. |
| `JWT_SECRET` | JWT signing secret. Required, must be at least 32 characters. |
| `AI_API_URL` | OpenAI-compatible chat completions endpoint. |
| `AI_API_KEY` | API key for the AI provider. |
| `AI_MODEL` | Chat model name sent to the AI provider. Default: `openai/gpt-oss-120b`. |
| `VITE_API_URL` | Frontend API base URL. Leave empty in Docker (nginx proxies same-origin `/api`). Use `http://localhost:8080` for local dev. |
| `SPRING_DATASOURCE_URL` | JDBC URL. Docker default: `jdbc:postgresql://postgres:5432/interviewdb`. |
| `SPRING_DATASOURCE_USERNAME` | Database username. Docker default: `interview`. |
| `SPRING_DATASOURCE_PASSWORD` | Database password. Docker default: `interview`. |
| `SPRING_PROFILES_ACTIVE` | Set to `docker` in Compose to load `application-docker.yml`. |

Never commit real secrets. `.env` and `frontend/.env` are git-ignored; `.env.example` documents the required keys.

## API Examples

Register (password must be at least 6 characters; email must be valid):

```bash
curl -i -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"secret123"}'
```

Login and capture the JWT:

```bash
curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"secret123"}'
# => {"token":"<jwt>"}
```

Generate questions (JWT required):

```bash
curl -X POST http://localhost:8080/api/interview/questions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <jwt>" \
  -d '{"role":"Java Backend","difficulty":"Beginner","count":5}'
```

Submit answers (JWT required; `-1` means skipped):

```bash
curl -X POST http://localhost:8080/api/interview/submit \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <jwt>" \
  -d '{
    "role":"Java Backend",
    "difficulty":"Beginner",
    "questions":[{"question":"What is JVM?","options":["A","B","C","D"],"correctOptionIndex":2}],
    "answers":[2]
  }'
```

Health check (public):

```bash
curl http://localhost:8080/api/health
# => {"status":"Backend is running"}
```

## Running Tests

Backend tests are unit/smoke tests and do **not** require a running PostgreSQL instance:

```bash
cd backend
./mvnw -B verify
```

Frontend lint and production build:

```bash
cd frontend
npm ci
npm run lint
npm run build
```

CI runs both job sets on every push and pull request via `.github/workflows/ci.yml`.

## Known Limitations

- **Client-submitted answers are trusted:** the MCQ scoring endpoint evaluates the `questions` and `answers` payload sent by the client, so a modified client could inflate its score.
- **Free-tier AI latency:** the AI provider may experience cold starts and slow responses; generation and feedback can take several seconds and occasionally fail.
- **No JWT refresh tokens:** access tokens expire after 1 hour and users must log in again; there is no refresh-token rotation or revocation.
