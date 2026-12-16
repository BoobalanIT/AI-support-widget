# Project Roadmap — AI Support Widget SaaS

This roadmap tracks every development phase from initial setup to deployment. Tasks are only checked (`[x]`) after implementation and verification.

## Pre-Phase 1: Project Initialization

- [x] Inspect workspace and create monorepo directory structure (`apps/`, `packages/`, `docs/`)
- [x] Configure npm Workspaces in root `package.json`
- [x] Create `.gitignore` and `.env.example`
- [x] Create `docker-compose.yml` for PostgreSQL (`pgvector`) and Redis
- [x] Create project documentation (`docs/*.md` and `README.md`)

---

## Phase 1: Project foundation and monorepo setup

- **Objective:** Scaffold each workspace app and shared package so the monorepo builds and runs cleanly.
- **Tasks:**
  - [x] Initialize `packages/shared` with TypeScript configuration and shared base types
  - [x] Initialize NestJS application in `apps/api` with environment configuration and `GET /api/health` endpoint
  - [x] Initialize Angular standalone application in `apps/dashboard` with routing and Home page
  - [x] Initialize TypeScript + `esbuild` setup for `apps/widget`
  - [x] Initialize ABC Hospital static demo website in `apps/demo-site`
  - [x] Verify root npm Workspace scripts (install, dev servers, builds, unit/E2E tests)
  - [ ] Verify Docker Compose (`docker compose config` / `npm run infra:up`) on a machine with Docker installed *(pending: `docker` CLI not available in current environment)*
- **Expected output:** All apps build, test, and start cleanly locally, and `GET /api/health` responds successfully.
- **Completion criteria:** Workspace builds and tests pass, `api`, `dashboard`, and `demo-site` serve HTTP requests without errors, and `widget` compiles to `dist/widget.js`. *(Prisma + `pgvector` setup will run when starting database work in Phase 2.)*
- **Concepts I should learn:** Monorepo workspaces, NestJS module/controller/service basics, Angular standalone components & routing, `esbuild` bundling, Node static HTTP serving.

---

## Phase 2: Basic authentication and multi-tenancy

- **Objective:** Allow companies to register and log in while keeping every company's data strictly isolated.
- **Tasks:**
  - [ ] Set up Prisma in `apps/api` and enable the `pgvector` extension in PostgreSQL
  - [ ] Define `Organization`, `User`, and initial `Chatbot` models in Prisma schema and run migrations
  - [ ] Implement password hashing (bcrypt or argon2) and JWT authentication in `apps/api`
  - [ ] Implement `POST /auth/register`, `POST /auth/login`, and `GET /auth/me` endpoints
  - [ ] Create auth guards and a `@CurrentUser()` / tenant context pattern to scope queries by `organizationId`
  - [ ] Build basic Login and Register pages in `apps/dashboard` with an Angular HTTP auth interceptor
  - [ ] Write unit/integration tests for auth and tenant isolation
- **Expected output:** Users can sign up (creating an organization), log in, receive a JWT, and access protected tenant-scoped endpoints.
- **Completion criteria:** Auth endpoints pass tests, protected routes reject unauthenticated requests, and Angular dashboard stores session state and routes authenticated users properly.
- **Concepts I should learn:** Multi-tenancy (shared database with `organizationId`), JWT (JSON Web Tokens), password hashing, NestJS Guards, Angular Route Guards & HTTP Interceptors.

---

## Phase 3: Knowledge base and document upload

- **Objective:** Enable authenticated companies to upload PDF, TXT, and FAQ content to build their knowledge base.
- **Tasks:**
  - [ ] Define `Document` and `FaqItem` (or FAQ document type) models in Prisma schema and migrate
  - [ ] Implement file upload endpoint in `apps/api` with file type and size validation (PDF, TXT)
  - [ ] Implement FAQ creation/editing endpoints for structured Q&A knowledge entries
  - [ ] Implement document listing and deletion endpoints scoped to the user's organization
  - [ ] Build Knowledge Base management view in `apps/dashboard` (upload form, FAQ form, document list)
  - [ ] Write tests for upload validation and tenant-scoped document CRUD
- **Expected output:** Companies can upload PDF/TXT files, add FAQs, view uploaded items, and delete them from the dashboard.
- **Completion criteria:** Uploaded files are validated and persisted safely per tenant, and deleted documents are removed cleanly.
- **Concepts I should learn:** Multipart file uploads (`multer` in NestJS), MIME type & size validation, RESTful CRUD design, Angular reactive forms & file upload handling.

---

## Phase 4: Document processing, chunking and embeddings

- **Objective:** Extract clean text from uploaded documents, split it into manageable chunks, and generate vector embeddings using Ollama.
- **Tasks:**
  - [ ] Define `DocumentChunk` model in Prisma (including `Unsupported("vector(...)")` column for `pgvector`)
  - [ ] Implement text extraction for PDF and TXT files and normalization for FAQs
  - [ ] Implement a simple, configurable text chunker (chunk size + overlap)
  - [ ] Create an Ollama embedding service calling the local Ollama embeddings API (e.g., `nomic-embed-text`)
  - [ ] Store chunks and their vector embeddings in PostgreSQL and update document processing status
  - [ ] Write unit tests for text chunking and embedding storage
- **Expected output:** Uploaded documents are parsed into overlapping text chunks with embeddings saved in `pgvector`.
- **Completion criteria:** Processing a sample PDF/TXT/FAQ results in stored `DocumentChunk` rows with non-empty vectors and `READY` document status.
- **Concepts I should learn:** Text extraction, chunking strategies (chunk size & overlap), vector embeddings, `pgvector` column types, calling local HTTP AI services.

---

## Phase 5: RAG and vector search

- **Objective:** Retrieve the most relevant knowledge chunks for a user's question using similarity search in PostgreSQL.
- **Tasks:**
  - [ ] Add vector index (`ivfflat` or `hnsw`) in PostgreSQL migration for fast similarity search
  - [ ] Implement vector similarity query using Prisma `$queryRaw` with `pgvector` cosine distance (`<=>`), strictly filtered by `organizationId` (and `chatbotId` if applicable)
  - [ ] Build a RAG retrieval service that embeds a question, fetches top-K relevant chunks above a similarity threshold, and formats context with source references
  - [ ] Add an internal/authenticated test query endpoint to inspect retrieved chunks and similarity scores
  - [ ] Write tests verifying tenant isolation during vector search
- **Expected output:** Given a question, the API returns the top matching chunks solely from the querying company's knowledge base.
- **Completion criteria:** Relevant chunks rank at the top for sample queries, irrelevant queries return low similarity, and cross-tenant data never leaks.
- **Concepts I should learn:** Cosine similarity vs L2 distance, `pgvector` operators and indexes, RAG retrieval pipeline, parameterized raw SQL in Prisma.

---

## Phase 6: LLM integration using Ollama

- **Objective:** Generate accurate, grounded customer support answers using a local Ollama chat model and retrieved RAG context.
- **Tasks:**
  - [ ] Implement an Ollama LLM service in `apps/api` for chat completions
  - [ ] Design a grounded system prompt instructing the model to answer only from provided context and admit when information is missing
  - [ ] Add per-chatbot configuration (chatbot name, tone/system instructions, fallback message)
  - [ ] Combine Phase 5 retrieval + Ollama generation into a question-answering service
  - [ ] Test grounded responses and fallback behavior when no relevant context exists
- **Expected output:** Asking a question produces a coherent answer grounded in the uploaded documents, or a polite fallback if unknown.
- **Completion criteria:** Answers cite/reflect uploaded document facts accurately, and out-of-scope questions trigger the fallback behavior rather than hallucinating.
- **Concepts I should learn:** Prompt engineering for RAG, context window management, temperature/grounding controls, local LLM inference with Ollama.

---

## Phase 7: Conversation API and SSE streaming

- **Objective:** Support multi-turn chat conversations and stream AI responses token-by-token to clients via Server-Sent Events (SSE).
- **Tasks:**
  - [ ] Define `Conversation` and `Message` models in Prisma and migrate
  - [ ] Implement public widget chat endpoints authenticated by a chatbot's public key (`chatbotKey`)
  - [ ] Persist visitor conversation history and include recent turns in the RAG/LLM prompt
  - [ ] Implement SSE streaming endpoint (`text/event-stream`) forwarding Ollama's streamed tokens to the client
  - [ ] Handle client disconnects cleanly and save the complete assistant message when streaming finishes
  - [ ] Write integration tests for conversation persistence and SSE response format
- **Expected output:** Clients can open an SSE connection, send a message, and receive real-time streamed answer tokens while messages are saved to PostgreSQL.
- **Completion criteria:** Multi-turn conversations persist in DB, SSE streams tokens incrementally, and aborting a request cleans up properly.
- **Concepts I should learn:** Server-Sent Events (SSE) vs WebSockets, streaming HTTP responses in NestJS, conversation memory management, public widget keys vs private user JWTs.

---

## Phase 8: JavaScript chat widget SDK

- **Objective:** Build a lightweight, framework-agnostic embeddable JavaScript widget that companies can install with one `<script>` tag.
- **Tasks:**
  - [ ] Build `apps/widget` in TypeScript compiling to a single self-contained bundle (IIFE/UMD)
  - [ ] Render the floating launcher button and chat window inside a Shadow DOM to avoid CSS conflicts with host websites
  - [ ] Fetch public chatbot branding/config (title, welcome message, accent color) on initialization
  - [ ] Connect widget chat input to the Phase 7 SSE streaming endpoint and render streaming markdown/text responses
  - [ ] Persist visitor session/conversation ID in `localStorage` across page reloads
  - [ ] Generate the copy-paste `<script>` embed snippet in the API/dashboard
- **Expected output:** Adding a `<script>` tag with a `data-chatbot-key` attribute renders a working AI chat widget on any HTML page.
- **Completion criteria:** Widget loads cleanly without breaking host page styles, streams answers live, and preserves conversation history on refresh.
- **Concepts I should learn:** Shadow DOM encapsulation, bundling standalone browser SDKs, reading `EventSource`/fetch streams in the browser, CORS for third-party embeds.

---

## Phase 9: Background processing using BullMQ and Redis

- **Objective:** Move slow document parsing and embedding generation off the HTTP request thread into reliable background job queues.
- **Tasks:**
  - [ ] Configure BullMQ and Redis connection in `apps/api`
  - [ ] Create a `document-processing` queue and worker processor
  - [ ] Update the upload endpoint to save the file, create a `PENDING` document record, enqueue a job, and return immediately
  - [ ] Track job states (`PENDING`, `PROCESSING`, `READY`, `FAILED`) and expose status updates to the dashboard
  - [ ] Add retry/backoff configuration and error logging for failed jobs
- **Expected output:** Uploading a large PDF returns immediately while a background worker parses, chunks, and embeds it asynchronously.
- **Completion criteria:** Documents transition smoothly through `PENDING` -> `PROCESSING` -> `READY`, and failed jobs retry and record clear error messages.
- **Concepts I should learn:** Producer/consumer queues, Redis-backed BullMQ workers, idempotency, retry strategies with exponential backoff, async job status polling/events.

---

## Phase 10: Angular dashboard completion

- **Objective:** Complete the company-facing Angular dashboard for managing chatbots, documents, conversations, and widget installation.
- **Tasks:**
  - [ ] Build Chatbot Configuration page (name, welcome message, theme color, system prompt, fallback text)
  - [ ] Build Widget Installation page with copyable `<script>` tag and live preview
  - [ ] Enhance Knowledge Base page with live document processing status indicators
  - [ ] Build Conversation History & Analytics page (view visitor questions, AI replies, and basic counts)
  - [ ] Polish navigation, loading states, error alerts, and responsive layout
- **Expected output:** A complete, intuitive self-service SaaS dashboard for companies.
- **Completion criteria:** Every core SaaS workflow (signup -> upload docs -> configure bot -> copy embed code -> inspect chats) works end-to-end in the UI.
- **Concepts I should learn:** Angular component architecture, RxJS observables & state management patterns, reusable UI components, UX feedback for async workflows.

---

## Phase 11: Security, testing and optimization

- **Objective:** Harden the platform against abuse, verify multi-tenant boundaries, and improve performance and test coverage.
- **Tasks:**
  - [ ] Enforce allowed origin/domain checks (`allowedDomains`) for public widget requests
  - [ ] Add rate limiting on auth and public widget chat endpoints
  - [ ] Sanitize widget inputs/outputs to prevent XSS and prompt/HTML injection
  - [ ] Audit all endpoints and SQL queries for strict `organizationId` isolation
  - [ ] Expand unit and E2E test suites across `api`, `dashboard`, and `widget`
  - [ ] Optimize vector search queries, chunking parameters, and bundle size
- **Expected output:** Hardened API and widget with automated tests covering security boundaries and critical paths.
- **Completion criteria:** Rate limits, domain checks, and tenant isolation tests pass; widget bundle is compact; overall test suite passes cleanly.
- **Concepts I should learn:** Rate limiting/throttling, XSS prevention, Origin/Referer checks, SaaS tenant-isolation auditing, E2E testing.

---

## Phase 12: Demo website and deployment

- **Objective:** Showcase the working widget on a realistic demo site and prepare production-ready Docker/deployment documentation.
- **Tasks:**
  - [ ] Build a realistic sample company website in `apps/demo-site` (e.g., an example product/service landing page)
  - [ ] Embed the compiled `apps/widget` script into `apps/demo-site` pointing to a seeded demo knowledge base
  - [ ] Add a database seed script for quick portfolio demonstrations
  - [ ] Create production Dockerfiles / Compose profile (optional local deployment setup) and update `README.md`
  - [ ] Perform full end-to-end walkthrough and record verification steps
- **Expected output:** A live demo website showcasing the embedded AI support widget answering questions from demo docs, ready for portfolio presentation.
- **Completion criteria:** Anyone cloning the repo can follow `README.md`, run the stack, open `demo-site`, and interact with the AI widget end-to-end.
- **Concepts I should learn:** Multi-stage Docker builds, static asset serving for SDK scripts, database seeding, portfolio project presentation & deployment checklists.
