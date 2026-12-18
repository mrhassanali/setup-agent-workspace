# Project rules for all agents

## Project
Smart Healthcare marketing landing page (single page at `/`).
Later epics will add the provider directory, public portal and admin portal
(multi-county: each county is a tenant). Build everything so it can be reused.

## Stack
- Runtime: Node.js 26 LTS (see `.nvmrc`)
- Package manager: pnpm only. Never use npm or yarn; never commit `package-lock.json` or `yarn.lock`.
- Framework: Next.js 16 (App Router), TypeScript strict mode, React Server Components by default
- Styling: Tailwind CSS v4
- UI: shadcn/ui components in `src/components/ui/`, icons from lucide-react
- Testing: Vitest + React Testing Library (unit), Playwright + axe (end-to-end and accessibility)
- Database: none yet

## Commands
- Install: `pnpm install`
- Dev server: `pnpm dev`
- Build: `pnpm build`
- Lint: `pnpm lint`
- Unit tests: `pnpm test`
- E2E tests: `pnpm exec playwright test`
- Add a shadcn component: `pnpm dlx shadcn@latest add <component>`

## Project structure
- `src/app/` — routes, layout, metadata, `globals.css` (theme tokens)
- `src/components/sections/` — one file per landing page section
- `src/components/ui/` — shadcn components (generated; edit only when needed)
- `src/content/landing.ts` — all landing page text, stats, lists
- `src/config/site.ts` — site name, URL, contact email, logo path
- `public/` — logo, illustrations, images
- `tests/unit/`, `tests/e2e/`

## Design rules
- Primary color is dark teal `#024860`. Use theme tokens (`bg-primary`, `text-primary`, etc.);
  never write hex color values inside components.
- Original design: do not copy layouts, images, logos or wording from reference sites.
- Mobile-first; must work at 360, 390, 768, 1024 and 1440 px with no horizontal scroll.
- Meet WCAG 2.2 AA; respect `prefers-reduced-motion`.
- Placeholder stats and testimonials must carry a `// TODO: replace` comment.

## Conventions
- Never hardcode site- or county-specific values in components; read them from `src/config/site.ts`
  or `src/content/landing.ts`.
- Keep PRs small: one ticket = one PR. Only touch files the ticket needs.
- Before opening a PR, `pnpm lint`, `pnpm test` and `pnpm build` must pass.
- Never commit secrets. Secrets live in `.env` (git-ignored).

## Git workflow
- Epic branch: `epic/<EPIC-ID>` (for example `epic/E18-S01`), created from `main`.
- Ticket branches: `ticket/<issue-number>-<short-slug>`, created from the epic branch.
- Ticket PRs target the epic branch. The epic branch is merged into `main` only after
  testing and explicit human approval.
- Agents never merge their own PRs and never push directly to `main`.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
