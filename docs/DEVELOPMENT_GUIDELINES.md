# Development Guidelines

All code written in **AI Support Widget SaaS** must follow these rules. Keeping things simple, consistent, and readable is a top priority.

## Core Coding Standards

1. **Write clean, readable, and maintainable code.**
   Favor clarity over cleverness. Another developer should understand what a file does within seconds.
2. **Prefer simple solutions over unnecessary abstractions.**
   Do not introduce complex design patterns, factories, or layers until there is a clear, immediate need.
3. **Use meaningful variable, function, and class names.**
   Names should describe intent (e.g., `findRelevantChunks`, `organizationId`) rather than abbreviations (`data`, `res2`, `proc`).
4. **Avoid excessively long functions.**
   Break large workflows into small, single-purpose helper functions with shallow nesting and early returns.
5. **Use TypeScript types and interfaces appropriately.**
   Define clear DTOs, request/response interfaces, and shared types in `packages/shared` when shared across apps.
6. **Avoid using `any` unless absolutely necessary.**
   Use `unknown` with type narrowing or proper interfaces instead of `any`.
7. **Follow NestJS and Angular conventions.**
   Use standard NestJS modules, controllers, services, DTOs, and guards; use modern Angular standalone components, services, and reactive forms.
8. **Separate business logic from controllers and components.**
   Controllers should handle HTTP parsing/validation and delegate business logic to services. Angular components should handle presentation and delegate API/state calls to services.
9. **Add comments only where the logic needs clarification.**
   Explain *why* something non-obvious is done, not *what* obvious syntax does.
10. **Never hardcode credentials or secrets.**
    Passwords, JWT secrets, database URLs, and keys must never be committed in source files.
11. **Use environment variables for configuration.**
    Store configuration templates in `.env.example` and load runtime values from `.env` via config modules.
12. **Do not install unnecessary dependencies.**
    Only add a package when it clearly solves a current phase requirement and no built-in or lightweight alternative fits.
13. **Do not create unused files or placeholder implementations.**
    Every file committed should serve an active purpose in the current phase.
14. **Do not implement future-phase features early.**
    Build strictly for the active phase and module, then verify before moving forward.

## Workflow Discipline

- **Before coding:** Explain what is being implemented, why it is needed, how it works, and which files will be created or edited.
- **After coding:** Verify behavior with tests/checks, update documentation (`PROJECT_ROADMAP.md`, `AI_CONTEXT.md`, `LEARNING_NOTES.md`, etc.), and wait for review before starting the next task.
