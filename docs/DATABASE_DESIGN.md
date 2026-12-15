# Database Design — AI Support Widget SaaS

This document outlines the planned PostgreSQL + `pgvector` schema and entity relationships. **No database tables are created yet**; entities will be added incrementally in their respective phases via Prisma migrations.

## Multi-Tenancy Strategy

The platform uses a **shared-database, shared-schema multi-tenancy** model:
- Every tenant-owned table includes an `organizationId` foreign key (either directly or through a parent relation).
- All backend queries must filter by `organizationId` derived from the authenticated user's JWT (for dashboard endpoints) or from the validated `chatbotKey` (for public widget endpoints).

## Planned Entities & Phases

| Entity | Purpose | Key Fields (Planned) | Introduced In |
| :--- | :--- | :--- | :--- |
| **`Organization`** | Represents a registered company (tenant) on the platform. | `id`, `name`, `slug`, `createdAt`, `updatedAt` | **Phase 2** |
| **`User`** | Represents a company team member who logs into the Angular dashboard. | `id`, `email`, `passwordHash`, `name`, `role`, `organizationId`, `createdAt` | **Phase 2** |
| **`Chatbot`** | Stores a company's AI assistant configuration and public embed identifier. | `id`, `organizationId`, `name`, `publicKey`, `welcomeMessage`, `systemPrompt`, `fallbackMessage`, `primaryColor`, `allowedDomains` (Phase 11) | **Phase 2 / 6 / 8** |
| **`Document`** | Metadata and processing status for uploaded PDFs, TXT files, and FAQ sets. | `id`, `organizationId`, `chatbotId`, `title`, `sourceType` (`PDF` \| `TXT` \| `FAQ`), `filePath`, `status` (`PENDING` \| `PROCESSING` \| `READY` \| `FAILED`), `errorMessage`, `createdAt` | **Phase 3** |
| **`DocumentChunk`** | Extracted text segments from a `Document` paired with their `pgvector` embedding for RAG search. | `id`, `documentId`, `organizationId`, `chunkIndex`, `content`, `embedding` (`vector`), `metadata` | **Phase 4** |
| **`Conversation`** | Represents a chat session started by a website visitor on a specific chatbot. | `id`, `organizationId`, `chatbotId`, `visitorSessionId`, `createdAt`, `updatedAt` | **Phase 7** |
| **`Message`** | Individual visitor or assistant messages inside a `Conversation`. | `id`, `conversationId`, `role` (`USER` \| `ASSISTANT`), `content`, `sources` (optional JSON), `createdAt` | **Phase 7** |

## Planned Entity Relationships

```mermaid
erDiagram
    Organization ||--o{ User : "has members"
    Organization ||--o{ Chatbot : "owns"
    Organization ||--o{ Document : "owns"
    Chatbot ||--o{ Document : "uses knowledge"
    Document ||--o{ DocumentChunk : "split into"
    Chatbot ||--o{ Conversation : "handles"
    Conversation ||--o{ Message : "contains"
```

## Notes on Vector Storage (`pgvector`)

- The `pgvector` extension will be enabled in PostgreSQL during Phase 1 (`CREATE EXTENSION IF NOT EXISTS vector;`).
- `DocumentChunk.embedding` will store fixed-dimension float vectors matching the chosen Ollama embedding model (for example, `768` dimensions for `nomic-embed-text`).
- In Phase 5, we will add an approximate nearest-neighbor vector index (`HNSW` or `IVFFlat`) and query chunks using cosine distance (`<=>`) combined with a strict `WHERE organization_id = ...` filter.
