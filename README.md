# SINGGAH

Framework-only starter: Next.js App Router, TypeScript, Tailwind CSS, and Bun.
The single page at `/` only confirms that the framework runs. No product features,
API routes, database, authentication, or deployment configuration are included.

## Prerequisites

- Bun 1.3.14 (pinned in `.bun-version` and `package.json`; also used by CI).
- Node.js 24 LTS recommended. Next.js CLI scripts use Node.js; the supported
  minimum for this project's tooling is Node.js 20.19.

## Commands

Run from the project root. No environment variables or external services are required.

| Task | Command |
| --- | --- |
| Install dependencies | `bun install --frozen-lockfile` |
| Development server | `bun run dev` |
| Lint | `bun run lint` |
| Type-check | `bun run type-check` |
| Production build | `bun run build` |
| Production server (after build) | `bun run start` |

Open http://localhost:3000 after starting either server. Stop it with Ctrl+C.
Type-check generates Next.js route types before running TypeScript, so it also
works before the first build. Commit `bun.lock` when intentionally updating dependencies.

GitHub Actions runs the frozen install, lint, type-check, and production build
on pushes to `main` and on pull requests.
