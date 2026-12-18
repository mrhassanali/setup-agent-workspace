# Project rules for all agents

## Project
Smart Healthcare portal: public portal + admin portal, multi-county (each county is a tenant).
<!-- Ask Claude Code to fill in the sections below by inspecting the repo. -->

## Stack
- Framework: Next.js (App Router), TypeScript
- Database: (fill in, e.g. PostgreSQL + Prisma/Drizzle)
- Package manager: (npm / pnpm / yarn)

## Commands
- Install: `npm install`
- Dev server: `npm run dev`
- Lint: `npm run lint`
- Unit tests: `npm test`
- E2E tests: `npx playwright test`

## Conventions
- Never hardcode county-specific values; read them from tenant configuration.
- Every database query on tenant data must be scoped by county (tenant) id.
- Keep PRs small: one ticket = one PR.
- Never commit secrets. Secrets live in `.env` (git-ignored).

## Git workflow
- Epic branch: `epic/<EPIC-ID>` (for example `epic/E18-S02`), created from `main`.
- Ticket branches: `ticket/<issue-number>-<short-slug>`, created from the epic branch.
- Ticket PRs target the epic branch. The epic branch is merged into `main` only after
  testing and explicit human approval.
- Agents never merge their own PRs and never push directly to `main`.
