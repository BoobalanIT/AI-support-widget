# System Architecture — AI Support Widget SaaS

This document describes the planned architecture for **AI Support Widget SaaS**. It serves as a blueprint across all development phases.

## High-Level Component Overview

| Component | Location | Technology | Responsibility |
| :--- | :--- | :--- | :--- |
| **Company Dashboard** | `apps/dashboard` | Angular | Self-service portal for companies to register, upload documents, configure chatbots, inspect conversations, and copy their embed script. |
| **Backend API** | `apps/api` | NestJS | Central REST & SSE server handling auth, multi-tenancy, document uploads, RAG retrieval, Ollama orchestration, and widget endpoints. |
| **Chat Widget SDK** | `apps/widget` | Vanilla JS / TypeScript | Lightweight `<script>` bundle embedded on customer websites using Shadow DOM to render the chat UI and stream replies. |
| **Demo Website** | `apps/demo-site` | HTML / CSS / JS | Sample third-party website demonstrating how the widget embeds and behaves in a real site. |
| **Shared Package** | `packages/shared` | TypeScript | Shared DTO interfaces, enums, and constants consumed by `api`, `dashboard`, and `widget`. |
| **Primary Database** | Docker (`postgres`) | PostgreSQL 16 + `pgvector` | Stores relational tenant data (organizations, users, chatbots, documents, conversations) and vector embeddings for RAG similarity search. |
| **Local AI Runtime** | Host / Local Service | Ollama | Generates vector embeddings (e.g., `nomic-embed-text`) and chat completions (e.g., `llama3.2`) locally without paid APIs. |
| **Job Queue (Future)** | Docker (`redis`) + `apps/api` | Redis + BullMQ | Processes heavy document parsing, chunking, and embedding jobs asynchronously in Phase 9. |

## Architecture Diagram

```mermaid
flowchart TB
    subgraph "Customer Website"
        Demo["Demo / Customer Site (apps/demo-site)"]
        Widget["Embeddable Chat Widget (apps/widget - Shadow DOM)"]
        Demo --> Widget
    end

    subgraph "SaaS Admin Portal"
        Dashboard["Angular Dashboard (apps/dashboard)"]
    end

    subgraph "Backend & Async Processing"
        API["NestJS API Server (apps/api - REST + SSE)"]
        Worker["BullMQ Worker (Phase 9 - Document Processor)"]
        Shared["Shared Types (packages/shared)"]
        API -.-> Shared
        Dashboard -.-> Shared
        Widget -.-> Shared
    end

    subgraph "Data & AI Infrastructure"
        PG[("PostgreSQL + pgvector")]
        Redis[("Redis Queue (Phase 9)")]
        Ollama["Ollama Local AI (Embeddings + Chat LLM)"]
    end

    Dashboard -->|"HTTPS REST (JWT Auth)"| API
    Widget -->|"HTTPS REST + SSE (Public Chatbot Key)"| API
    API -->|"Prisma ORM + pgvector SQL"| PG
    API -->|"Enqueue Jobs (Phase 9)"| Redis
    Redis -->|"Consume Jobs"| Worker
    Worker -->|"Store Chunks & Vectors"| PG
    Worker -->|"Generate Embeddings"| Ollama
    API -->|"Query Embedding & Stream Chat"| Ollama
```

## How Applications Communicate

1. **Company Dashboard -> NestJS API (Authenticated REST):**
   - Companies register and log in to receive a JWT.
   - All dashboard requests (uploading PDF/TXT files, creating FAQs, configuring chatbot settings, viewing chat logs) send `Authorization: Bearer <token>`.
   - The backend resolves the user's `organizationId` from the JWT so every action is strictly scoped to their tenant.

2. **Website Visitor -> Chat Widget -> NestJS API (Public Key + SSE):**
   - A company pastes a single `<script>` tag onto their website (`apps/demo-site` or any external site) containing a public `data-chatbot-key`.
   - On page load, `apps/widget` calls `GET /widget/:chatbotKey/config` to fetch the chatbot's display name, welcome message, and accent color.
   - When a visitor asks a question, the widget sends the message to the conversation endpoint and receives the AI response incrementally over **Server-Sent Events (SSE)**.

3. **NestJS API -> PostgreSQL + pgvector (Prisma ORM):**
   - Relational records (`Organization`, `User`, `Chatbot`, `Document`, `Conversation`, `Message`) are managed through Prisma.
   - Vector similarity search queries `DocumentChunk` rows filtered by `organizationId` (and `chatbotId`) using `pgvector`'s cosine distance operator (`<=>`).

4. **NestJS API -> Ollama (Local HTTP API):**
   - During document ingestion, Ollama's embedding model converts each text chunk into a numeric vector.
   - During chat, Ollama embeds the visitor's question, PostgreSQL finds the top matching chunks, and Ollama's chat model streams an answer grounded in those chunks.

5. **NestJS API -> Redis + BullMQ (Phase 9):**
   - Initially (Phases 3–4), document processing runs synchronously or in a simple pipeline so we can understand each step clearly.
   - In Phase 9, file uploads enqueue a job into Redis via BullMQ so the HTTP request returns immediately while a background worker parses, chunks, and embeds the document.
