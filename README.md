# CareerSync

CareerSync is a full-stack placement management platform with student and admin workspaces, live job pipelines, and an AI Coach for recommendations and application-status guidance.

## Highlights

- Student workspace: jobs, applications, companies, bookmarks, resume vault
- Admin workspace: jobs, applications, companies, students, analytics
- Real-time activity feed with SSE
- Notifications (in-app + email hook integration)
- Market feed ingestion pipeline for realistic company/job data
- AI Coach (secure backend integration) with:
  - Job recommendation explanations
  - Live application status explanations from prompt intent
  - Deterministic scoring logic (AI is explanation-only)
- Light/Dark theme with system default and persistence

## Security-first AI Design

- API keys are backend-only (`.env`)
- Frontend never calls model providers directly
- AI endpoint: `POST /api/ai/recommendations`
- Deterministic business logic stays in backend
- Graceful fallback if provider fails/quota is hit

## Tech Stack

### Frontend
- React + Vite
- Tailwind CSS
- Framer Motion
- Axios

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT auth + bcryptjs
- Google Generative AI SDK (Gemini)
- Groq SDK

## Monorepo Structure

```text
CareerSync/
  backend/
    config/
    controllers/
    models/
    routes/
    services/
    utils/
    scripts/
    data/
    server.js
  frontend/
    src/
      components/
      context/
      hooks/
      pages/
      services/
```

## Prerequisites

- Node.js 18+
- npm
- MongoDB instance (Atlas or local)

## Setup

### 1) Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=your_mongo_uri
JWT_SECRET=your_jwt_secret
NODE_ENV=development

# AI provider switch: gemini | groq
AI_PROVIDER=groq

# Gemini (optional if provider=groq)
GEMINI_API_KEY=your_gemini_key
GEMINI_MODEL=gemini-1.5-flash

# Groq (optional if provider=gemini)
GROQ_API_KEY=your_groq_key
GROQ_MODEL=llama-3.1-8b-instant

# Optional email delivery hook for notifications
EMAIL_WEBHOOK_URL=
```

### 2) Frontend

```bash
cd frontend
npm install
```

## Run

From two terminals:

```bash
cd backend
npm run dev
```

```bash
cd frontend
npm run dev
```

- Backend: `http://localhost:5000`
- Frontend: `http://localhost:5173`

## Seed / Ingestion

### Seed baseline data

```bash
cd backend
node seed.js
```

### Run market ingestion sync

```bash
cd backend
npm run ingest
```

## Core API Modules

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PUT /api/auth/resume`
- `DELETE /api/auth/resume`
- `GET /api/auth/students/:id/resume` (admin)

### Jobs
- `GET /api/jobs`
- `POST /api/jobs` (admin)
- `PUT /api/jobs/:id` (admin)
- `PUT /api/jobs/bulk-status` (admin)
- `DELETE /api/jobs/:id` (admin)

### Applications
- `GET /api/applications`
- `POST /api/applications`
- `PUT /api/applications/:id` (admin)
- `POST /api/applications/:id/notes` (admin)
- `PUT /api/applications/bulk-status` (admin)
- `GET /api/applications/students` (admin)
- `GET /api/applications/analytics` (admin)

### Companies
- `GET /api/companies`
- `GET /api/companies/discovery`
- `GET /api/companies/:id/profile`
- `POST /api/companies` (admin)
- `PUT /api/companies/:id` (admin)
- `DELETE /api/companies/:id` (admin)

### AI Coach
- `POST /api/ai/recommendations`

Request:

```json
{ "question": "What jobs can I apply for?" }
```

Response modes:
- `mode: "recommendations"`
- `mode: "application_status"`

## Notes

- If model provider quota is exceeded, API returns fallback explanation plus raw structured data.
- For production, store resume files in object storage instead of DB data URLs.
- Rotate any API keys that were ever shared in plaintext.
