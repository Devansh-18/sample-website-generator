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

### 4. Animation & Scroll Performance: CSS-First Principle
- **Prefer Declarative CSS Over JS Scroll Listeners**:
  For scroll-pinned, stacking, or curtain parallax effects, always use browser-native CSS (`position: sticky`, `z-index`, `min-h-screen`) rather than JavaScript animation hooks (`useScroll`, `useTransform`, or manual window scroll listeners).
- **Understand Compositor vs. Main-Thread Decoupling**:
  Browser scrolling happens on the asynchronous GPU compositor thread. Any JS-driven translation (`translateY`) countering scroll introduces an unavoidable 1-frame asynchronous latency between compositor scroll and JS execution, resulting in visible micro-stutter / shivering on 60Hz/120Hz displays.
- **Avoid Over-Engineering with State & DOM Measurement**:
  Never reach for `useEffect`, `useState`, `offsetHeight` polling, or resize listeners to calculate layout coordinates if standard CSS box models (`min-h-screen`, `sticky -top-...`) achieve the same visual outcome cleanly and declaratively with zero CPU usage.
- **Alpha-Aware Shadows for Vector Geometry**:
  When applying elevation shadows to containers that begin with transparent SVG paths or curved dividers, never use rectangular `box-shadow` (which exposes the transparent rectangular div boundary). Use `filter: drop-shadow(...)`, which casts the shadow strictly along the non-transparent alpha contour of the SVG curve.

### 5. Configurable Component Architecture & Motion Isolation Principle
- **Unified Preset Single Source of Truth**:
  Every configurable component category (Navbars, Heroes, Cards, Buttons, Footers) MUST strictly resolve its implementation from its corresponding preset folder (`components/navbars/`, `components/heroes/`, `components/cards/`, `components/buttons/`, `components/footers/`) via its registry (`lib/registries/`).
  When an admin selects a preset (e.g., `Card0`), **ALL cards** across the application (Features, Testimonials, Process Steps, Stats, Pillars, Team) must render from that selected preset. No page or section may bypass the selected preset to render ad-hoc card components.
- **Motion Isolation & Factory Encapsulation**:
  `components/motion/` is an internal animation primitive factory (holding `MotionHoverCard`, `TiltCard`, `MotionFadeUp`, etc.). Its components must NEVER be imported directly by main pages or ad-hoc section components for cards.
  The preset component (e.g., `Card0.tsx`) internally chooses whether and how to consume motion primitives. Future presets (e.g., `Card1.tsx`) may use pure CSS or different effects without touching `framer-motion`, and the consumer pages must remain completely decoupled from motion libraries.
- **Strict Extensibility Contract**:
  Adding a new design preset (e.g., `Card1`, `Navbar1`, `Button1`) requires ONLY creating the file in its component folder and registering it in its registry. Zero modifications to consumer pages or routing code should be needed.


