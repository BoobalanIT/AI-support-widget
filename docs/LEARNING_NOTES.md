# Learning Notes — AI Support Widget SaaS

This file explains each technical concept we introduce as we build the project, written in plain, beginner-friendly English.

---

## Initialization Concepts

### 1. Monorepo & npm Workspaces
- **What it is:** A monorepo stores multiple related apps and shared libraries inside a single Git repository. **npm Workspaces** is npm's built-in feature for managing those packages together.
- **Why we need it:** Our project has four apps (`api`, `dashboard`, `widget`, `demo-site`) and a `shared` TypeScript package. Keeping them in one repository lets us share types easily and manage dependencies from the root `package.json` without needing complex build tools.
- **How it works:** The root `package.json` declares `"workspaces": ["apps/*", "packages/*"]`. When we run `npm install`, npm installs all dependencies together and links local packages like `@ai-support-widget/shared` automatically.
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

## Phase 1 Concepts: Foundation & Application Setup

### 5. NestJS Architecture (`main.ts`, `AppModule`, Controllers, Services)
- **What it is:** NestJS is a structured Node.js backend framework built with TypeScript. It organizes code into **Modules** (`@Module`), **Controllers** (`@Controller`), and **Services** (`@Injectable`).
- **Why we need it:** Separating HTTP routing (Controllers) from business logic (Services) and grouping features into Modules keeps the backend clean as new features like auth, uploads, and RAG are added.
- **How it works:**
  - `main.ts` creates the NestJS app, sets the global `/api` URL prefix, enables CORS, and listens on `API_PORT`.
  - `AppModule` wires together `ConfigModule` (which reads `.env`), `AppController`, and `AppService`.
  - `AppController` handles incoming HTTP requests (like `GET /api/health`) and delegates work to `AppService`.
- **Where it is used:** [apps/api/src/main.ts](file:///d:/Projects/AI_support/apps/api/src/main.ts), [apps/api/src/app.module.ts](file:///d:/Projects/AI_support/apps/api/src/app.module.ts), [apps/api/src/app.controller.ts](file:///d:/Projects/AI_support/apps/api/src/app.controller.ts), and [apps/api/src/app.service.ts](file:///d:/Projects/AI_support/apps/api/src/app.service.ts).

### 6. Health Check Endpoint (`GET /api/health`)
- **What it is:** A lightweight HTTP endpoint that returns a simple JSON status payload (`{ status: 'ok', service: 'api', timestamp: ... }`).
- **Why we need it:** Before building real features, a health endpoint lets us confirm the NestJS server starts, parses routes, and responds over HTTP. Later, Docker or monitoring tools can ping it too.
- **How it works:** `app.setGlobalPrefix('api')` combined with `@Controller('health')` and `@Get()` exposes `GET /api/health`.
- **Where it is used:** [apps/api/src/app.controller.ts](file:///d:/Projects/AI_support/apps/api/src/app.controller.ts) and [apps/api/test/app.e2e-spec.ts](file:///d:/Projects/AI_support/apps/api/test/app.e2e-spec.ts).

### 7. Angular Standalone Components & Routing
- **What it is:** Modern Angular apps use **standalone components** directly without needing wrapper `NgModule` files, and configure page navigation via `provideRouter(routes)`.
- **Why we need it:** Standalone components reduce boilerplate and make it easier to see exactly what each page imports and renders.
- **How it works:** `main.ts` calls `bootstrapApplication(App, appConfig)`. `appConfig` registers `provideRouter(routes)`, `App` renders `<router-outlet />`, and `app.routes.ts` maps `/` to the `Home` component.
- **Where it is used:** [apps/dashboard/src/main.ts](file:///d:/Projects/AI_support/apps/dashboard/src/main.ts), [apps/dashboard/src/app/app.config.ts](file:///d:/Projects/AI_support/apps/dashboard/src/app/app.config.ts), [apps/dashboard/src/app/app.routes.ts](file:///d:/Projects/AI_support/apps/dashboard/src/app/app.routes.ts), and [apps/dashboard/src/app/home/home.ts](file:///d:/Projects/AI_support/apps/dashboard/src/app/home/home.ts).

### 8. Browser SDK Bundling with `esbuild` (IIFE Format)
- **What it is:** `esbuild` is a fast JavaScript/TypeScript bundler. The **IIFE** (Immediately Invoked Function Expression) format wraps all code in a self-contained browser script.
- **Why we need it:** Customer websites will load our widget with a single `<script>` tag. They should not need TypeScript, npm, or a bundler—our build step compiles `src/index.ts` (and anything it imports from `@ai-support-widget/shared`) into one minified `dist/widget.js` file.
- **How it works:** `esbuild src/index.ts --bundle --format=iife --global-name=AISupportWidget --outfile=dist/widget.js` bundles everything into `dist/widget.js` and exposes `window.AISupportWidget` in the browser.
- **Where it is used:** [apps/widget/package.json](file:///d:/Projects/AI_support/apps/widget/package.json) and [apps/widget/src/index.ts](file:///d:/Projects/AI_support/apps/widget/src/index.ts).

### 9. Built-in Node.js Static File Server
- **What it is:** A small script using Node's standard `node:http`, `node:fs`, and `node:path` modules to serve HTML and CSS files over HTTP.
- **Why we need it:** Opening `index.html` directly from disk (`file://`) behaves differently from a real website (for example, CORS and script loading in later phases). A tiny Node server lets us run `apps/demo-site` at `http://localhost:8080` without adding extra npm packages.
- **How it works:** `server.js` maps incoming paths like `/` and `/styles.css` to files inside `apps/demo-site/`, blocks path traversal outside that folder, and sends them with the right `Content-Type` header.
- **Where it is used:** [apps/demo-site/server.js](file:///d:/Projects/AI_support/apps/demo-site/server.js).
