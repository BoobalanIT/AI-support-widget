# AI Context — AI Support Widget SaaS

This is the primary context file for the project. Read this before starting any new task, and update it whenever an important architecture decision or phase status changes.

## Project Overview

**AI Support Widget SaaS** is a multi-tenant AI customer support platform. Companies can register on the platform, upload their own knowledge documents (PDF, TXT, and FAQs), configure an AI chatbot, copy a JavaScript embed snippet, and place the chat widget on their websites so visitors can ask questions and receive answers grounded in the company's documents via RAG (Retrieval-Augmented Generation).

## Main Objective

Build a clean, portfolio-grade, well-documented SaaS application step by step using open-source tools and locally hosted AI models (Ollama), while keeping the codebase easy to understand for a developer with foundational Angular and NestJS knowledge.

## Technology Stack

- **Monorepo:** npm Workspaces (`apps/*`, `packages/*`)
- **Frontend Dashboard:** Angular (latest stable version compatible with Node v24)
- **Backend API:** NestJS (TypeScript)
- **Embeddable Widget:** Vanilla JavaScript / TypeScript
- **Database & Vector Search:** PostgreSQL 16 + `pgvector`
- **ORM:** Prisma
- **AI Runtime:** Ollama (local LLM + local open embedding model, e.g., `nomic-embed-text`) — **no paid AI APIs**
- **Background Jobs & Queue (future phase):** BullMQ + Redis
- **Communication:** REST APIs + Server-Sent Events (SSE in future phase)
- **Infrastructure:** Docker Compose (PostgreSQL + pgvector, Redis)
- **Testing:** Jest (API/shared) and Angular testing tools

## Current Development Phase

- **Current Stage:** Initialization Complete (Pre-Phase 1)
- **Next Planned Phase:** Phase 1 — Project foundation and monorepo setup

## Current Implementation Status

- Workspace directory structure created (`apps/api`, `apps/dashboard`, `apps/widget`, `apps/demo-site`, `packages/shared`, `docs`).
- Root `package.json` configured with npm Workspaces.
- Docker Compose (`docker-compose.yml`) configured for PostgreSQL (`pgvector/pgvector:pg16`) and Redis (`redis:7-alpine`).
- `.gitignore` and `.env.example` created.
- Core documentation files created in `docs/` and `README.md`.
- No application source code, Prisma schemas, authentication, RAG pipelines, or UI components have been created yet.

## Important Architecture Decisions

1. **Monorepo with npm Workspaces:** All apps (`api`, `dashboard`, `widget`, `demo-site`) and shared types (`packages/shared`) live in one repository to simplify local development and code sharing without extra tooling like Nx or Turborepo.
2. **Multi-Tenancy via Organization Isolation:** Every tenant-owned record (documents, chunks, chatbots, conversations) will be scoped by `organizationId` so companies never see each other's data.
3. **Local-First Open-Source AI:** All embeddings and chat completions will run locally via Ollama. No external paid LLM APIs will be added.
4. **PostgreSQL + pgvector:** Relational data and vector embeddings live in the same PostgreSQL database to keep infrastructure simple.
5. **Vanilla JS/TS Widget:** The customer-facing widget will have zero heavy framework dependencies so it stays lightweight and easy to embed on any website.

## Completed Features

- [x] Project directory layout initialized
- [x] npm Workspaces root configuration (`package.json`)
- [x] Initial infrastructure setup (`docker-compose.yml` for PostgreSQL + pgvector and Redis)
- [x] Environment template (`.env.example`) and Git ignore rules (`.gitignore`)
- [x] Core project documentation (`docs/*.md` and `README.md`)

## Current Limitations

- Applications (`api`, `dashboard`, `widget`, `demo-site`) and `packages/shared` are empty directories waiting for Phase 1 scaffolding.
- Docker daemon verification was not executed in this environment (`docker` CLI was not available in the shell during initialization).
- No database tables, authentication, document upload, RAG, or chat functionality exist yet.

## Next Planned Task

**Phase 1: Project foundation and monorepo setup** (awaiting user approval before starting):
- Scaffold `apps/api` (NestJS), `apps/dashboard` (Angular), `apps/widget`, `apps/demo-site`, and `packages/shared`.
- Set up Prisma in `apps/api` and verify database connectivity and `pgvector` extension readiness.

## Rules You Must Follow

1. **Work phase by phase:** Never implement multiple phases without explicit user approval.
2. **Work module by module:** Within a phase, build one logical module or feature at a time.
3. **Explain before implementing:** Always state what is being built, why it is needed, how it works, and which files will change before writing code.
4. **Keep code simple and readable:** Prefer straightforward Angular and NestJS patterns over complex enterprise abstractions.
5. **No unused code or placeholders:** Do not create empty modules, fake APIs, or stub services for future phases.
6. **Keep docs synchronized:** Update `PROJECT_ROADMAP.md`, `AI_CONTEXT.md`, `LEARNING_NOTES.md`, `ARCHITECTURE.md`, and `README.md` as changes happen. Only check off tasks after implementation and verification.
7. **Stop and wait:** After finishing each task, explain what was done, how to verify it, and wait for user approval.
