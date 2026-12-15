# AI Support Widget SaaS

A multi-tenant AI customer support SaaS platform powered by **Retrieval-Augmented Generation (RAG)** and local open-source AI models via **Ollama**.

> **Current Status:** Project Initialization Complete (Pre-Phase 1). Directory structure, npm Workspaces root config, Docker infrastructure (`PostgreSQL + pgvector` and `Redis`), and planning documentation are in place. Application scaffolding begins in **Phase 1**.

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

Imagine a small software company or online store that receives dozens of repetitive support questions every day (*"How do I reset my password?"*, *"What is your refund policy?"*, *"How do I integrate your API?"*). Instead of building an AI search system from scratch, they sign up on this platform, upload their help center PDFs and FAQs, paste one `<script>` tag onto their website, and immediately offer a 24/7 AI support widget that answers from their documentation—while keeping their data isolated from every other company on the platform.

## Technologies Used

- **Monorepo:** npm Workspaces (`apps/*`, `packages/*`)
- **Frontend Dashboard:** Angular
- **Backend API:** NestJS (REST + Server-Sent Events in a later phase)
- **Embeddable Chat Widget:** Vanilla JavaScript / TypeScript (Shadow DOM)
- **Database & Vector Search:** PostgreSQL 16 + `pgvector`
- **ORM:** Prisma
- **AI Runtime:** Ollama (open-source local chat & embedding models — no paid AI APIs)
- **Background Jobs (future phase):** BullMQ + Redis
- **Infrastructure:** Docker Compose
- **Testing:** Jest & Angular testing tools

## Overall Project Structure

```text
ai-support-widget/
├── apps/
│   ├── api/            # NestJS backend API (REST, SSE, Prisma, RAG, Ollama)
│   ├── dashboard/      # Angular SaaS dashboard for companies
│   ├── widget/         # Lightweight embeddable JavaScript chat widget SDK
│   └── demo-site/      # Sample website demonstrating the embedded widget
├── packages/
│   └── shared/         # Shared TypeScript types, DTOs, and constants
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
├── package.json        # Root npm Workspaces configuration
└── README.md           # Project overview and getting started guide
```

## How the Applications Will Work Together

1. **Company Dashboard (`apps/dashboard`)** talks to the **NestJS API (`apps/api`)** over authenticated REST endpoints (JWT) so companies can manage documents, chatbots, and conversation history.
2. **NestJS API (`apps/api`)** stores company data and vector embeddings in **PostgreSQL + `pgvector`**, calls **Ollama** locally to create embeddings and generate answers, and (in Phase 9) uses **Redis + BullMQ** to process large documents in the background.
3. **Chat Widget (`apps/widget`)** is loaded via a `<script>` tag inside customer websites (such as **`apps/demo-site`**). It fetches public chatbot styling from the API and streams AI answers token-by-token using **Server-Sent Events (SSE)**.
4. **Shared Package (`packages/shared`)** holds shared TypeScript interfaces so the backend, dashboard, and widget stay in sync.

For a visual diagram, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Prerequisites

- **Node.js** `>= 20` (tested with Node `v24.19.0`) and **npm** `>= 10`
- **Docker** & **Docker Compose** (for PostgreSQL + `pgvector` and Redis)
- **Ollama** (will be required starting in Phase 4 for embeddings and Phase 6 for LLM responses)

## Setup & Running Locally

### 1. Create your local environment file

Copy `.env.example` to `.env` and adjust values if needed:

```bash
cp .env.example .env
```

*(On Windows PowerShell: `Copy-Item .env.example .env`)*

### 2. Install root workspace dependencies

```bash
npm install
```

*(At this initialization stage, individual apps in `apps/` and `packages/shared` have not been scaffolded yet. App-specific dependencies and dev scripts will be added starting in Phase 1.)*

### 3. Start local database & Redis infrastructure

```bash
npm run infra:up
```

To check container status or stop them:

```bash
npm run infra:ps
npm run infra:down
```

## Current Development Status

- [x] **Initialization:** Workspace layout, npm Workspaces config, Docker Compose (Postgres + pgvector, Redis), environment template, and documentation.
- [ ] **Phase 1:** Project foundation and monorepo setup *(Next up)*
- [ ] **Phases 2–12:** Auth & multi-tenancy, document uploads, chunking & embeddings, RAG search, Ollama LLM, SSE streaming, widget SDK, BullMQ background jobs, dashboard completion, security/testing, and demo deployment.

See [docs/PROJECT_ROADMAP.md](docs/PROJECT_ROADMAP.md) for the full 12-phase breakdown.
