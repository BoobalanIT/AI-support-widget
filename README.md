# AI Support Widget SaaS

A multi-tenant AI customer support SaaS platform powered by **Retrieval-Augmented Generation (RAG)** and local open-source AI models via **Ollama**.

> **Current Status:** Phase 1 Complete. The monorepo workspaces (`shared`, `api`, `dashboard`, `widget`, `demo-site`) are scaffolded, build cleanly, and pass Phase 1 verification. Next up is **Phase 2: Basic authentication and multi-tenancy**.

---

## What This Project Does

AI Support Widget SaaS lets any company create a custom AI support assistant trained on its own documentation:

1. A company registers on the platform and logs into the **Dashboard**.
2. They upload their knowledge base (PDFs, TXT files, and FAQs).
3. They configure their chatbot's name, welcome message, appearance, and behavior.
4. The platform generates a small JavaScript `<script>` installation snippet.
5. The company embeds that snippet on their own website.
6. Website visitors ask questions in the chat widget and receive answers grounded strictly in that company's uploaded documents.

## Real-World Use Case

Imagine a small software company or clinic (such as our **ABC Hospital** demo site) that receives dozens of repetitive support questions every day (*"What are visiting hours?"*, *"Which departments are available?"*, *"How do I contact billing?"*). Instead of building an AI search system from scratch, they sign up on this platform, upload their help documents and FAQs, paste one `<script>` tag onto their website, and offer a 24/7 AI support widget that answers from their documentation—while keeping their data isolated from every other company on the platform.

## Technologies Used

- **Monorepo:** npm Workspaces (`apps/*`, `packages/*`)
- **Frontend Dashboard:** Angular 22 (standalone architecture + routing)
- **Backend API:** NestJS 11 (TypeScript)
- **Embeddable Chat Widget:** TypeScript bundled with `esbuild`
- **Demo Website:** HTML/CSS served via Node.js built-in HTTP server
- **Database & Vector Search:** PostgreSQL 16 + `pgvector` (via Docker Compose; Prisma ORM added in Phase 2)
- **AI Runtime (future phase):** Ollama (open-source local chat & embedding models — no paid AI APIs)
- **Background Jobs (future phase):** BullMQ + Redis
- **Testing:** Jest / Supertest (`apps/api`) and Vitest (`apps/dashboard`)

## Overall Project Structure

```text
ai-support-widget/
├── apps/
│   ├── api/            # NestJS backend API (currently exposes GET /api/health)
│   ├── dashboard/      # Angular 22 standalone dashboard (home page placeholder)
│   ├── widget/         # TypeScript widget SDK bundled via esbuild -> dist/widget.js
│   └── demo-site/      # ABC Hospital demo website (HTML/CSS + Node static server)
├── packages/
│   └── shared/         # Shared TypeScript types and constants (@ai-support-widget/shared)
├── docs/
│   ├── AI_CONTEXT.md           # Current project state, decisions, and rules
│   ├── PROJECT_ROADMAP.md      # 12-phase step-by-step development plan
│   ├── ARCHITECTURE.md         # System design and communication flow
│   ├── DATABASE_DESIGN.md      # Planned database entities and phases
│   ├── DEVELOPMENT_GUIDELINES.md # Coding standards and workflow rules
│   └── LEARNING_NOTES.md       # Beginner-friendly explanations of concepts
├── docker-compose.yml  # Local PostgreSQL (pgvector) and Redis containers
├── .env.example        # Environment variable template (no real secrets)
├── .gitignore          # Files/folders excluded from Git
├── package.json        # Root npm Workspaces configuration & scripts
└── README.md           # Project overview and getting started guide
```

## How the Applications Will Work Together

1. **Company Dashboard (`apps/dashboard`)** will talk to the **NestJS API (`apps/api`)** over authenticated REST endpoints (JWT) so companies can manage documents, chatbots, and conversation history.
2. **NestJS API (`apps/api`)** will store company data and vector embeddings in **PostgreSQL + `pgvector`**, call **Ollama** locally to create embeddings and generate answers, and (in Phase 9) use **Redis + BullMQ** to process large documents in the background.
3. **Chat Widget (`apps/widget`)** will be loaded via a `<script>` tag inside customer websites (such as **`apps/demo-site`**). It will fetch public chatbot styling from the API and stream AI answers token-by-token using **Server-Sent Events (SSE)**.
4. **Shared Package (`packages/shared`)** holds shared TypeScript interfaces so the backend, dashboard, and widget stay in sync.

For a visual diagram, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Prerequisites

- **Node.js** `>= 22.22.3` or `>= 24.15.0` (tested with Node `v24.19.0`) and **npm** `>= 10`
- **Docker** & **Docker Compose** (for PostgreSQL + `pgvector` and Redis when starting database work)
- **Ollama** (required starting in Phase 4 for embeddings and Phase 6 for LLM responses)

## Setup & Running Locally

### 1. Create your local environment file

Copy `.env.example` to `.env` and adjust values if needed:

```powershell
Copy-Item .env.example .env
```

### 2. Install all workspace dependencies

From the repository root:

```powershell
npm install
```

### 3. Build all workspaces

```powershell
npm run build
```

This builds `packages/shared`, `apps/api`, `apps/dashboard`, and `apps/widget` in order.

### 4. Run individual applications

- **Backend API** (`http://localhost:3000/api/health`):
  ```powershell
  npm run dev:api
  ```
- **Angular Dashboard** (`http://localhost:4200`):
  ```powershell
  npm run dev:dashboard
  ```
- **ABC Hospital Demo Site** (`http://localhost:8080`):
  ```powershell
  npm run dev:demo
  ```
- **Widget Bundle** (builds `apps/widget/dist/widget.js`):
  ```powershell
  npm run build:widget
  ```

### 5. Run tests

```powershell
npm run test:api
npm run test:dashboard
```

### 6. Docker infrastructure (PostgreSQL + pgvector & Redis)

With Docker Desktop installed and running:

```powershell
docker compose config
npm run infra:up
npm run infra:ps
```

To stop the containers:

```powershell
npm run infra:down
```

## Current Development Status

- [x] **Initialization:** Workspace layout, npm Workspaces config, Docker Compose (Postgres + pgvector, Redis), environment template, and documentation.
- [x] **Phase 1:** Project foundation and monorepo setup (`shared`, `api`, `dashboard`, `widget`, `demo-site` scaffolded and verified; Docker Compose runtime check pending on a machine with Docker installed).
- [ ] **Phase 2:** Basic authentication and multi-tenancy *(Next up)*
- [ ] **Phases 3–12:** Document uploads, chunking & embeddings, RAG search, Ollama LLM, SSE streaming, widget SDK, BullMQ background jobs, dashboard completion, security/testing, and demo deployment.

See [docs/PROJECT_ROADMAP.md](docs/PROJECT_ROADMAP.md) for the full 12-phase breakdown.
