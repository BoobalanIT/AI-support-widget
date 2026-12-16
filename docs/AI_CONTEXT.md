# AI Context — AI Support Widget SaaS

This is the primary context file for the project. Read this before starting any new task, and update it whenever an important architecture decision or phase status changes.

## Project Overview

**AI Support Widget SaaS** is a multi-tenant AI customer support platform. Companies can register on the platform, upload their own knowledge documents (PDF, TXT, and FAQs), configure an AI chatbot, copy a JavaScript embed snippet, and place the chat widget on their websites so visitors can ask questions and receive answers grounded in the company's documents via RAG (Retrieval-Augmented Generation).

## Main Objective

Build a clean, portfolio-grade, well-documented SaaS application step by step using open-source tools and locally hosted AI models (Ollama), while keeping the codebase easy to understand for a developer with foundational Angular and NestJS knowledge.

## Technology Stack

- **Monorepo:** npm Workspaces (`apps/*`, `packages/*`)
- **Frontend Dashboard:** Angular 22 (standalone architecture + routing + Vitest)
- **Backend API:** NestJS 11 (TypeScript + `@nestjs/config` + Jest/Supertest)
- **Embeddable Widget:** Vanilla TypeScript bundled via `esbuild`
- **Demo Website:** Static HTML/CSS served by Node.js built-in `http` server
- **Database & Vector Search:** PostgreSQL 16 + `pgvector` (via Docker Compose; Prisma ORM to be initialized in Phase 2)
- **AI Runtime (future phase):** Ollama (local LLM + local open embedding model) — **no paid AI APIs**
- **Background Jobs & Queue (future phase):** BullMQ + Redis
- **Communication:** REST APIs + Server-Sent Events (SSE in future phase)
- **Infrastructure:** Docker Compose (PostgreSQL + pgvector, Redis)

## Current Development Phase

- **Current Stage:** Phase 1 Complete (awaiting user approval before Phase 2)
- **Next Planned Phase:** Phase 2 — Basic authentication and multi-tenancy (plus Prisma + PostgreSQL/`pgvector` connection setup)

## Current Implementation Status

- `packages/shared` (`@ai-support-widget/shared`): Configured with TypeScript and exports `APP_NAME` and `HealthResponse`.
- `apps/api` (`@ai-support-widget/api`): NestJS application configured with `@nestjs/config` (loading root `.env`), CORS, global `/api` prefix, and `GET /api/health`. Unit and E2E tests pass.
- `apps/dashboard` (`@ai-support-widget/dashboard`): Angular 22 standalone application with routing and a `Home` page displaying the app name and under-development message. Build and Vitest unit tests pass.
- `apps/widget` (`@ai-support-widget/widget`): TypeScript package bundled with `esbuild` into `dist/widget.js` (IIFE browser script with placeholder `init()`).
- `apps/demo-site` (`@ai-support-widget/demo-site`): ABC Hospital static site with navigation, department cards, contact details, and a zero-dependency Node static server.
- Root `package.json`: Configured with workspace dev, build, test, and Docker infra scripts.

## Important Architecture Decisions

1. **Monorepo with npm Workspaces:** All apps (`api`, `dashboard`, `widget`, `demo-site`) and shared types (`packages/shared`) live in one repository to simplify local development and code sharing without extra tooling.
2. **Global `/api` Prefix on Backend:** All NestJS routes are served under `/api` (starting with `GET /api/health`) so reverse proxies and CORS stay predictable.
3. **Standalone Angular Architecture:** `apps/dashboard` uses modern standalone components, `provideRouter`, and Angular 22 defaults without NgModules.
4. **Zero-Dependency Demo Server & Minimal Widget Bundle:** `apps/demo-site` uses Node's built-in `http` module and `apps/widget` bundles via `esbuild` to keep dependencies lean.
5. **Multi-Tenancy & Local-First AI (Upcoming):** Every tenant-owned record will be scoped by `organizationId`, and all embeddings/completions will run locally via Ollama.

## Completed Features

- [x] Project directory layout, npm Workspaces, Docker Compose, `.gitignore`, `.env.example`, and documentation
- [x] Shared TypeScript package (`@ai-support-widget/shared`)
- [x] NestJS backend scaffold with environment config and `GET /api/health`
- [x] Angular standalone dashboard scaffold with routing and Home page
- [x] Embeddable widget package scaffold (`esbuild` -> `dist/widget.js`)
- [x] ABC Hospital demo website (`apps/demo-site`)
- [x] Workspace build, unit/E2E tests, and HTTP startup verification

## Current Limitations

- `docker` CLI was not installed/available on PATH in this environment, so `docker compose config` and container startup (`postgres`, `redis`) were not verified locally.
- Prisma ORM and PostgreSQL tables are not created yet (deferred to Phase 2 per Phase 1 scope).
- No authentication, document uploads, chunking, embeddings, RAG, Ollama integration, SSE streaming, or widget chat UI exist yet.

## Next Planned Task

1. Verify Docker Compose (`docker compose config` and `npm run infra:up`) on your machine with Docker Desktop running.
2. Upon approval, start **Phase 2: Basic authentication and multi-tenancy** (initialize Prisma + `pgvector` extension, add `Organization`/`User`/`Chatbot` tables, JWT auth, and Angular login/register pages).

## Rules You Must Follow

1. **Work phase by phase:** Never implement multiple phases without explicit user approval.
2. **Work module by module:** Within a phase, build one logical module or feature at a time.
3. **Explain before implementing:** Always state what is being built, why it is needed, how it works, and which files will change before writing code.
4. **Keep code simple and readable:** Prefer straightforward Angular and NestJS patterns over complex enterprise abstractions.
5. **No unused code or placeholders:** Do not create empty modules, fake APIs, or stub services for future phases.
6. **Keep docs synchronized:** Update `PROJECT_ROADMAP.md`, `AI_CONTEXT.md`, `LEARNING_NOTES.md`, `ARCHITECTURE.md`, and `README.md` as changes happen. Only check off tasks after implementation and verification.
7. **Stop and wait:** After finishing each task, explain what was done, how to verify it, and wait for user approval.
