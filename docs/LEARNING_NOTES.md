# Learning Notes — AI Support Widget SaaS

This file explains each technical concept we introduce as we build the project, written in plain, beginner-friendly English.

---

## Initialization Concepts

### 1. Monorepo & npm Workspaces
- **What it is:** A monorepo stores multiple related apps and shared libraries inside a single Git repository. **npm Workspaces** is npm's built-in feature for managing those packages together.
- **Why we need it:** Our project has four apps (`api`, `dashboard`, `widget`, `demo-site`) and a `shared` TypeScript package. Keeping them in one repository lets us share types easily and manage dependencies from the root `package.json` without needing complex build tools.
- **How it works:** The root `package.json` declares `"workspaces": ["apps/*", "packages/*"]`. When we install packages or run scripts later, npm links local workspace packages automatically.
- **Where it is used:** [package.json](file:///d:/Projects/AI_support/package.json) and the `apps/` and `packages/` directories.

### 2. Docker Compose (PostgreSQL + pgvector & Redis)
- **What it is:** Docker Compose is a tool that defines and runs multi-container local services using a single YAML configuration file.
- **Why we need it:** Instead of manually installing and configuring PostgreSQL, the `pgvector` extension, and Redis directly on Windows, Docker Compose gives us reproducible, isolated containers with one command.
- **How it works:** `docker-compose.yml` defines two services: `postgres` (using the `pgvector/pgvector:pg16` image) and `redis` (using `redis:7-alpine`), along with persistent named volumes (`postgres_data` and `redis_data`) so data survives container restarts.
- **Where it is used:** [docker-compose.yml](file:///d:/Projects/AI_support/docker-compose.yml).

### 3. Environment Variables (`.env` vs `.env.example`)
- **What it is:** Key-value configuration settings stored outside source code (such as database passwords, ports, and JWT secrets).
- **Why we need it:** Hardcoding passwords or API secrets into code is unsafe and makes it hard to switch between development and production settings.
- **How it works:** `.env.example` is committed to Git as a safe template showing which variables are needed. Each developer copies it to `.env` locally with real local values, and `.gitignore` ensures `.env` is never committed.
- **Where it is used:** [.env.example](file:///d:/Projects/AI_support/.env.example) and [.gitignore](file:///d:/Projects/AI_support/.gitignore).

### 4. `.gitignore`
- **What it is:** A configuration file telling Git which files and folders should not be tracked or uploaded.
- **Why we need it:** Folders like `node_modules/`, build outputs (`dist/`), local `.env` secrets, and temporary upload folders should stay on your machine and not bloat or leak into the repository.
- **How it works:** Each pattern in `.gitignore` matches files or directories that Git skips automatically during `git status` and `git add`.
- **Where it is used:** [.gitignore](file:///d:/Projects/AI_support/.gitignore).

---

*(New concepts will be added here phase by phase as features are implemented.)*
