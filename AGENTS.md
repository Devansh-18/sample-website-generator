<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Engineering & Testing Guidelines

### 1. Architectural Separation & Lifecycle Hook Safety
- **Keep Initialization & Provisioning Single-Purpose**:
  Do not cross-couple domain entity seeding with core authentication or provisioning routines. (e.g. `AuthService.ensureSuperAdminProvisioned` must strictly provision admin credentials and must NEVER invoke business seeders).
- **Acyclic Dependency Flows**:
  Services must maintain a strict unidirectional dependency hierarchy. Cross-calling across domain boundaries (such as Auth Service <-> Sample Business Seed) leads to infinite async promise resolution loops where HTTP requests hang indefinitely.
- **Re-entrancy & Deadlock Guards**:
  Any self-healing or lazy provisioning function invoked during runtime requests must have re-entrancy flags (e.g., `isSeeding` locks) and check if records already exist before triggering cascading database operations.

### 2. Testing Rigor & Avoiding Blind Spots
- **Do Not Test Mock Literals in Place of Code**:
  Tests must invoke and execute the actual functions (e.g., calling `ensureSampleBusinessSeed()` rather than simply asserting `Schema.safeParse(hardcodedLiteral)`). Testing static literals gives a false impression of coverage while leaving execution bugs completely undetected.
- **Always Cover Core Flow Lifecycles**:
  Every user-facing route handler (e.g. `POST /api/auth/login`) and core service method (`AuthService.login`) must have unit/integration tests covering:
  - Happy path resolution and return payload structure.
  - Rejection / invalid credential handling.
  - Promise resolution without infinite hangs (enforce reasonable test timeouts).
- **Avoid Over-Mocking Without Boundary Assertions**:
  When mocking database models or repositories, test that the surrounding service logic, call sequences, and async chains resolve correctly and terminate as expected.

### 3. Context Checklist Before Writing Code / Tests ("Before Writing Text")
Before writing or modifying service methods, route handlers, or tests:
1. **Trace the Asynchronous Call Graph**: Verify all `await` calls and check whether any downstream call could circularly re-invoke the current flow.
2. **Review Side Effects in Critical Paths**: Ensure user authentication / login endpoints execute minimal, non-blocking operations without bundling heavy background seeding.
3. **Verify That Tests Actually Fail on Real Breakages**: Run test cases against the failure conditions to ensure assertions are active and exercising runtime code rather than passing unconditionally on static schemas.

