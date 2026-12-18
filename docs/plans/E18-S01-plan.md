# E18-S01 Plan: Smart Healthcare Landing Page

Source: `docs/requirements/E18-S01.md`
Epic branch: `epic/E18-S01` (from `main`). Ticket branches: `ticket/<issue-number>-<short-slug>` from the epic branch. Each ticket below is one PR targeting `epic/E18-S01`.

## Summary

We will build the Smart Healthcare marketing landing page (`/`) and a `/privacy` placeholder page from scratch. The repo has no application code yet: only agent tooling, empty `tests/unit` and `tests/e2e` folders, and a CI workflow that still uses npm and Node 22. The work starts with a short chain of tickets: project scaffold, then theme and shadcn/ui, then page shell. After that, the 11 page sections are built in parallel, each in its own component file. The epic finishes with cross-cutting end-to-end, accessibility, responsive and Lighthouse checks.

## Assumptions and open questions for the human

### Assumptions (the plan uses these unless you say otherwise)
1. **No tenant data on this page.** The landing page is platform-level marketing for Smart Healthcare, not a county portal. It does not query a database and does not resolve a tenant. `src/config/site.ts` holds platform-level settings (site name, contact email, site URL). To follow the CLAUDE.md rule, no county names (for example Howard County) appear in content, config or code.
2. **No database or ORM** in this epic. The CLAUDE.md stack placeholders (database, package manager) stay unchanged, except that this epic adopts pnpm as the requirements specify. CLAUDE.md should be updated by a human (agents do not edit CLAUDE.md). See open question 1.
3. **Node 26** is the current LTS (released April 2026, LTS since October 2026). `actions/setup-node` supports it.
4. **No `motion` library.** Entrance and hover animations use Tailwind transitions plus a small `IntersectionObserver` client component. Reduced motion is handled with `motion-safe:`/`motion-reduce:` variants and a global CSS rule.
5. **Hero mockup and section visuals** are built from our own JSX/SVG components, not photos. This keeps Lighthouse scores high and avoids licensing questions. `next/image` is still used for the logo and any raster assets.
6. **Count-up animation** on Key Numbers is included (small) and disabled for reduced motion.
7. **Dark mode is not built** (it is optional). Tokens are structured so it can be added later.
8. **Playwright "screenshots"** at the 5 widths are saved as test artifacts, and the tests assert there is no horizontal overflow. They are not pixel-diff baselines, because baselines depend on the platform and break easily in CI.
9. **Demo form** uses `zod` + `react-hook-form` with the shadcn form primitives. Submit calls a stub `submitDemoRequest()` in `src/lib/demo-request.ts`, marked `// TODO: wire to API`.
10. **Site URL** for metadata, sitemap and Open Graph comes from env var `NEXT_PUBLIC_SITE_URL`, with a localhost fallback, read in `src/config/site.ts`.

### Open questions
1. **CLAUDE.md stack section**: should it be updated to pnpm, Node 26 and Next 16 to match this epic? The Commands section currently says `npm`. Agents will not edit CLAUDE.md.
2. **CI workflow**: OK to change `.github/workflows/ci.yml` (and `post-deploy-test.yml`) from npm/Node 22 to pnpm/Node 26, and to add a Playwright job? Without this change, acceptance criterion 2 cannot be checked in CI.
3. **Contact email** for `site.ts` and the footer. The placeholder will be `hello@example.com` until you provide one.
4. **Footer links with no page yet** (About, Contact, Terms): proposed targets are About -> `#for-counties`, Contact -> `mailto:` contact email, Terms -> a `/terms` placeholder like `/privacy`, or hidden. Which do you want?
5. **Role select options** for the demo form. Proposed: County health department, County IT / administration, Hospital or health system, Community organization, Other.
6. **Production domain** for `NEXT_PUBLIC_SITE_URL`, sitemap and OG URLs.
7. **Lighthouse 90+**: should it be enforced in CI (Lighthouse CI against `pnpm build && pnpm start`), or checked manually before merging to `main`? The plan assumes a CI job that can be tuned later.
8. **Logo**: is a simple placeholder SVG (cross/pin mark plus wordmark) acceptable, or will a brand asset be supplied?
9. **Accent color**: the plan proposes an aqua accent (around `#14B8A6`/teal-500 for decoration and a darker value for any text use) and will check contrast. Is there a preferred value?

## Architecture decisions

- **Structure**
  - `src/app/layout.tsx`: html/body, font via `next/font` (Plus Jakarta Sans), skip link, `<Toaster />`, metadata.
  - `src/app/page.tsx`: composes the section components in order inside `<main id="main-content">`.
  - `src/app/privacy/page.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/icon.svg`, `src/app/opengraph-image.tsx`.
  - `src/components/ui/*`: shadcn generated components (do not hand-edit except token use).
  - `src/components/sections/<section>.tsx`: one file per section (navbar, hero, stats, features, how-it-works, care-categories, for-counties, testimonials, faq, demo-request, footer). Each section owns its file, so section tickets do not conflict.
  - `src/components/common/*`: shared pieces (`section.tsx` wrapper with id, background variant and heading; `logo.tsx`; `reveal.tsx` entrance animation; `icon.tsx` name-to-lucide map).
  - `src/content/landing.ts`: all copy, typed with exported TypeScript types. Icons are referenced by string name and mapped to lucide in `common/icon.tsx`, so the content file stays plain data.
  - `src/config/site.ts`: site name, description, contact email, site URL, nav items, brand color references (token names, not hex).
  - `src/lib/utils.ts` (shadcn `cn`), `src/lib/demo-request.ts` (schema plus stub submit).
- **Server Components by default.** Client components only for: navbar (scroll state, Sheet), reveal/count-up (IntersectionObserver), FAQ accordion (shadcn Radix, already client), demo form, Toaster.
- **Theme**: all colors are CSS variables in `src/app/globals.css` using the Tailwind v4 `@theme inline` and shadcn token convention. `--primary: #024860` (stored as oklch or hex in CSS only). Primary tints are exposed as tokens (`--primary-50/100/200` or `bg-primary/5` style utilities). An ESLint rule or unit test fails if hex literals appear under `src/components/**` or `src/app/**/*.tsx`.
- **Smooth scroll**: CSS `scroll-behavior: smooth` on `html`, wrapped in `@media (prefers-reduced-motion: no-preference)`, plus `scroll-margin-top` on sections so they clear the sticky navbar.
- **Section ids** (shared contract, defined once in `site.ts`): `features`, `how-it-works`, `care-categories`, `for-counties`, `testimonials`, `faq`, `request-demo`, and `stats`.
- **Tests**
  - Unit/component tests in `tests/unit/**` (Vitest + RTL + jsdom).
  - E2E in `tests/e2e/**` (Playwright, Chromium; `@axe-core/playwright`).
  - Each section ticket adds its own unit test file and, where it has interaction, its own e2e spec file, so tests do not collide.
- **Tenancy**: not applicable to runtime (no tenant data). Content describes multi-county capability generically.

## Tickets

### T1. Project scaffold (Next.js 16, pnpm, Node 26, tooling)
- **Goal:** A running empty Next.js 16 App Router TypeScript app with all tooling configured and CI updated.
- **Files likely touched:** `package.json`, `pnpm-lock.yaml`, `.nvmrc`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `.prettierrc`, `.prettierignore`, `vitest.config.ts`, `tests/setup.ts`, `playwright.config.ts`, `src/app/layout.tsx` (minimal), `src/app/page.tsx` (minimal), `src/app/globals.css` (Tailwind import only), `.gitignore`, `.github/workflows/ci.yml`, `.github/workflows/post-deploy-test.yml`, `tests/unit/smoke.test.ts`, `tests/e2e/smoke.spec.ts`.
- **Acceptance criteria:**
  - `package.json` has `"engines": { "node": ">=26" }` and `"packageManager": "pnpm@<latest>"`; `.nvmrc` contains `26`; only `pnpm-lock.yaml` is committed (no `package-lock.json` or `yarn.lock`).
  - `tsconfig.json` has `"strict": true`; `@/*` maps to `src/*`.
  - Scripts exist: `dev`, `build`, `start`, `lint`, `format`, `test` (vitest run), `test:e2e`.
  - `pnpm install && pnpm dev` serves `/` on Node 26; `pnpm build` succeeds.
  - `pnpm lint`, `pnpm test` (one smoke test) and `pnpm exec playwright test` (one smoke spec that loads `/`) pass.
  - Tailwind v4 is installed and a utility class renders.
  - CI uses pnpm + Node 26 and runs lint, unit tests and Playwright (Chromium) on PRs to `epic/**` and `main` (pending open question 2).
- **Dependencies:** none.
- **Size:** M

### T2. Theme tokens, font, shadcn/ui setup and site config
- **Goal:** The design system foundation: color tokens, font, shadcn components installed, and site config.
- **Files likely touched:** `src/app/globals.css`, `src/app/layout.tsx` (font only), `components.json`, `src/lib/utils.ts`, `src/components/ui/{button,card,badge,accordion,sheet,navigation-menu,input,textarea,label,select,separator,sonner,form}.tsx`, `src/config/site.ts`, `package.json`/lockfile (deps: lucide-react, sonner, zod, react-hook-form, @hookform/resolvers, radix deps), `tests/unit/theme.test.ts`, `tests/unit/no-hex-in-components.test.ts`.
- **Acceptance criteria:**
  - `globals.css` defines `--primary` (#024860), `--primary-foreground` (white), primary tint tokens, `--accent`, `--background`, `--foreground`, `--muted`, `--ring` and radius (12-16px), mapped through `@theme inline`.
  - Contrast is documented in a CSS comment and passes AA: primary-foreground on primary, primary on background, foreground on muted, and the accent's text use.
  - A global `prefers-reduced-motion: reduce` rule disables transitions and animations; smooth scroll is enabled only under `no-preference`.
  - Plus Jakarta Sans (or Inter) is loaded via `next/font` and applied to `body`.
  - All listed shadcn components exist under `src/components/ui/`.
  - `src/config/site.ts` exports a typed `siteConfig` (name, description, contactEmail, url from `NEXT_PUBLIC_SITE_URL` with fallback, nav items with section ids, `sectionIds` constant). It contains no county-specific values.
  - A unit test scans `src/components/**` and `src/app/**/*.tsx` and fails on any hex color literal.
- **Dependencies:** T1
- **Size:** M

### T3. Landing content model (`src/content/landing.ts`)
- **Goal:** All copy, stats, lists, FAQ and placeholder testimonials as typed data, so components only render it.
- **Files likely touched:** `src/content/landing.ts`, `tests/unit/content.test.ts`.
- **Acceptance criteria:**
  - Exports typed objects for: hero, stats (4), features (6), howItWorks steps (4), careCategories (7), forCounties (heading, body, 5-6 benefits), testimonials (3), faq (6, including the 911 answer), demoRequest (heading, text, role options, field labels, error messages, success message), footer (description, link columns, emergency note), privacy page text.
  - Stats carry `// TODO: replace with real figures` and include a `placeholder: true` flag; testimonials carry `// TODO: replace with real, approved testimonials` and placeholder wording such as "Quote from a pilot county partner — placeholder".
  - Icons are referenced by string name (a union type of allowed lucide names).
  - There are no county names and no invented real-looking people or organizations.
  - The unit test asserts the item counts above, that the FAQ includes 911, and that every stat and testimonial is flagged as a placeholder.
- **Dependencies:** T1 (pure TypeScript; can run in parallel with T2).
- **Size:** S

### T4. Page shell, shared components and section stubs
- **Goal:** Lay out the page skeleton so each section can be built independently.
- **Files likely touched:** `src/app/layout.tsx` (skip link, `<Toaster />`, landmarks), `src/app/page.tsx`, `src/components/common/{section,logo,reveal,icon}.tsx`, `public/logo.svg`, `src/components/sections/{navbar,hero,stats,features,how-it-works,care-categories,for-counties,testimonials,faq,demo-request,footer}.tsx` (stubs, each rendering its landmark/section with the correct id and heading), `tests/unit/page-shell.test.tsx`, `tests/e2e/shell.spec.ts`.
- **Acceptance criteria:**
  - `/` renders `header > nav`, `main#main-content` with 9 `section`s in the required order, and `footer`.
  - A skip-to-content link is the first focusable element, becomes visible on focus, and moves focus to `main`.
  - `Section` supports `variant: "default" | "muted" | "primary"` (token classes only) and applies `scroll-margin-top`.
  - `Reveal` animates entrance only when motion is allowed (`motion-safe:`); with reduced motion, content is visible immediately (unit tested with a mocked `matchMedia`).
  - `Icon` maps content icon names to lucide components and renders `aria-hidden` by default.
  - `Logo` uses `public/logo.svg` through `next/image` with alt text "Smart Healthcare".
  - Sonner `<Toaster />` is mounted once in the layout.
- **Dependencies:** T2, T3
- **Size:** M

### T5. Navigation bar (sticky, scroll style, mobile Sheet)
- **Goal:** Build section 1.
- **Files likely touched:** `src/components/sections/navbar.tsx`, `src/components/sections/navbar-mobile.tsx`, `tests/unit/navbar.test.tsx`, `tests/e2e/navbar.spec.ts`.
- **Acceptance criteria:**
  - Sticky; transparent over the hero; solid background plus shadow after scroll (state exposed via `data-scrolled` for tests).
  - Desktop shows logo + name, links (Features, How It Works, For Counties, FAQ) from `siteConfig`, and a "Request a Demo" button linking to `#request-demo`.
  - Below the `md` breakpoint, a hamburger button with an accessible name opens a shadcn `Sheet` with the same links and button. Tapping a link scrolls to the section and closes the sheet. Escape closes it and focus returns to the trigger.
  - Tap targets are at least 44x44px on mobile.
  - E2E: scroll changes style, clicking a link changes the URL hash and puts the section in view, and the mobile menu opens, navigates and closes at 390px.
- **Dependencies:** T4
- **Size:** M

### T6. Hero section with directory mockup visual
- **Goal:** Build section 2.
- **Files likely touched:** `src/components/sections/hero.tsx`, `src/components/sections/hero-mockup.tsx`, `tests/unit/hero.test.tsx`.
- **Acceptance criteria:**
  - Only one `<h1>` on the page (the hero headline), subheadline, "Request a Demo" (primary, `#request-demo`) and "See How It Works" (outline, `#how-it-works`), and the trust line, all from `landing.ts`.
  - Background is a primary-token gradient or pattern (no hex values).
  - The mockup is our own JSX/SVG phone or laptop illustration. It is decorative (`aria-hidden`), sits right of the text on desktop and below it on mobile, and causes no overflow at 360px.
  - It is a Server Component (the mockup has no client JS).
- **Dependencies:** T4
- **Size:** M

### T7. Key numbers (stats) with count-up
- **Goal:** Build section 3.
- **Files likely touched:** `src/components/sections/stats.tsx`, `src/components/common/count-up.tsx`, `tests/unit/stats.test.tsx`.
- **Acceptance criteria:**
  - 4 stat cards from `landing.ts`: 2x2 grid on mobile, 4 columns on desktop.
  - Count-up runs once when the section enters the viewport; with reduced motion, the final value shows immediately (unit tested).
  - Server-rendered HTML contains the final values (good for SEO and no-JS).
- **Dependencies:** T4
- **Size:** S

### T8. Features section
- **Goal:** Build section 4.
- **Files likely touched:** `src/components/sections/features.tsx`, `tests/unit/features.test.tsx`.
- **Acceptance criteria:**
  - Heading, intro and 6 cards (icon, title, description) from `landing.ts`.
  - Grid is 1 column on mobile, 2 on `md`, 3 on `lg`.
  - Hover lift and shadow use `motion-safe:` only.
  - Headings are `h2` (section) and `h3` (cards).
- **Dependencies:** T4
- **Size:** S

### T9. How It Works timeline
- **Goal:** Build section 5.
- **Files likely touched:** `src/components/sections/how-it-works.tsx`, `tests/unit/how-it-works.test.tsx`.
- **Acceptance criteria:**
  - 4 numbered steps from `landing.ts`, rendered as an ordered list (`<ol>`).
  - Horizontal timeline with connectors on `lg`, vertical timeline on mobile.
  - Section id is `how-it-works` (target of the hero outline button).
- **Dependencies:** T4
- **Size:** S

### T10. Care categories grid
- **Goal:** Build section 6.
- **Files likely touched:** `src/components/sections/care-categories.tsx`, `tests/unit/care-categories.test.tsx`.
- **Acceptance criteria:**
  - 7 tiles with icons from `landing.ts`.
  - Tiles are not links or buttons (no fake interactivity) and are not focusable.
  - Grid collapses to 1-2 columns on mobile with no overflow at 360px.
- **Dependencies:** T4
- **Size:** S

### T11. For counties and organizations
- **Goal:** Build section 7.
- **Files likely touched:** `src/components/sections/for-counties.tsx`, `src/components/sections/for-counties-visual.tsx`, `tests/unit/for-counties.test.tsx`.
- **Acceptance criteria:**
  - Split layout: text and visual side by side on `lg`, stacked on mobile.
  - Checklist of 5-6 benefits with check icons (`aria-hidden`; the list is a `<ul>`).
  - "Talk to Our Team" button links to `#request-demo`.
  - Section id is `for-counties`.
- **Dependencies:** T4
- **Size:** S

### T12. Testimonials (placeholder)
- **Goal:** Build section 8.
- **Files likely touched:** `src/components/sections/testimonials.tsx`, `tests/unit/testimonials.test.tsx`.
- **Acceptance criteria:**
  - Grid of 3 cards (1 column on mobile) from `landing.ts`, using `<figure>`/`<blockquote>`/`<figcaption>`.
  - Each card shows a visible "Placeholder" `Badge` while `placeholder: true`, so invented quotes cannot be mistaken for real ones.
  - A grid is used instead of a carousel (simpler, accessible, no client JS).
- **Dependencies:** T4
- **Size:** S

### T13. FAQ accordion
- **Goal:** Build section 9.
- **Files likely touched:** `src/components/sections/faq.tsx`, `tests/unit/faq.test.tsx`, `tests/e2e/faq.spec.ts`.
- **Acceptance criteria:**
  - shadcn `Accordion` with 6 items from `landing.ts`; the 911 answer is present.
  - E2E: items open and close by mouse click and by keyboard (Tab to a trigger, Enter/Space), and `aria-expanded` updates.
- **Dependencies:** T4
- **Size:** S

### T14. Request a demo form
- **Goal:** Build section 10 with client-side validation and a success toast.
- **Files likely touched:** `src/components/sections/demo-request.tsx`, `src/components/sections/demo-request-form.tsx`, `src/lib/demo-request.ts` (zod schema plus `submitDemoRequest` stub with `// TODO: wire to API`), `tests/unit/demo-request.test.tsx`, `tests/e2e/demo-request.spec.ts`.
- **Acceptance criteria:**
  - Dark teal (`variant="primary"`) section with heading and text from `landing.ts`; id is `request-demo`.
  - Fields: Full name (required), Work email (required, valid email), Organization (required), Role (shadcn `Select`, required; options from `landing.ts`), Message (optional, max length).
  - Every field has a visible `Label`. Errors are linked with `aria-describedby`, `aria-invalid` is set, and focus moves to the first invalid field.
  - Submitting empty shows errors for all required fields; an invalid email shows an email error.
  - A valid submit calls `submitDemoRequest` (no network request), shows a success toast and resets the form.
  - Unit tests cover the schema and the form; an e2e test covers the error and success paths and checks that no network request is made.
- **Dependencies:** T4
- **Size:** M

### T15. Footer and `/privacy` page
- **Goal:** Build section 11 and the privacy placeholder page.
- **Files likely touched:** `src/components/sections/footer.tsx`, `src/app/privacy/page.tsx`, `tests/unit/footer.test.tsx`.
- **Acceptance criteria:**
  - Logo, one-line description, and Product, Company and Legal link columns from `landing.ts`. Privacy links to `/privacy`; other links follow the answer to open question 4.
  - Contact email comes from `siteConfig` as a `mailto:` link.
  - Copyright year is computed with `new Date().getFullYear()` (unit test with fake timers).
  - Emergency note: "In an emergency, call 911. For a mental health crisis, call or text 988." (`tel:911` and `tel:988` links are optional).
  - `/privacy` renders placeholder content with its own `<h1>` and metadata, and includes the navbar and footer (or a simple header link back home).
- **Dependencies:** T4
- **Size:** S

### T16. SEO metadata, icons, robots and sitemap
- **Goal:** Add page metadata and Next.js metadata routes.
- **Files likely touched:** `src/app/layout.tsx` (`metadata` export only), `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/icon.svg`, `src/app/opengraph-image.tsx` (or a static `public/og.png`), `tests/unit/seo.test.ts`, `tests/e2e/seo.spec.ts`.
- **Acceptance criteria:**
  - Title, description, `metadataBase` from `siteConfig.url`, Open Graph and Twitter card (`summary_large_image`), and favicon.
  - `/robots.txt` allows all and references the sitemap; `/sitemap.xml` lists `/` and `/privacy`.
  - E2E checks the meta tags and that both routes return 200.
- **Dependencies:** T4 (it edits `layout.tsx`, so it must not run alongside T4; it is safe alongside T5-T15, which do not touch the layout).
- **Size:** S

### T17. Cross-cutting E2E: order, responsive, accessibility, reduced motion
- **Goal:** Check the whole-page acceptance criteria 3, 5, 6, 10 and 12.
- **Files likely touched:** `tests/e2e/landing.spec.ts`, `tests/e2e/responsive.spec.ts`, `tests/e2e/a11y.spec.ts`, `tests/e2e/reduced-motion.spec.ts`, `playwright.config.ts` (viewport projects), and small fixes in section files if issues are found.
- **Acceptance criteria:**
  - All 11 sections appear in the required order; there is exactly one `h1` and heading levels do not skip.
  - At 360, 390, 768, 1024 and 1440px: `document.documentElement.scrollWidth <= innerWidth`, and a full-page screenshot is saved as an artifact.
  - Interactive elements on mobile are at least 44x44px.
  - axe (`@axe-core/playwright`, WCAG 2.2 AA tags) reports 0 serious or critical violations on `/` and `/privacy`, both with the mobile menu closed and open.
  - With `reducedMotion: 'reduce'`, the computed `transition-duration`/`animation-duration` on animated elements is about 0 and count-up values are final immediately.
- **Dependencies:** T5-T16
- **Size:** M

### T18. Lighthouse performance pass and CI budget
- **Goal:** Reach Lighthouse mobile scores of 90+ in all four categories and keep them there.
- **Files likely touched:** `lighthouserc.json`, `.github/workflows/ci.yml` (Lighthouse job), `package.json` (`@lhci/cli` dev dependency), and small performance fixes (image `sizes`, `priority` on above-the-fold assets, trimming client components).
- **Acceptance criteria:**
  - `lhci autorun` against `pnpm build && pnpm start` asserts at least 0.9 for performance, accessibility, best-practices and SEO with the mobile preset.
  - A report link or artifact is attached in CI.
  - No client component is larger than needed (the bundle size note is recorded in the PR).
- **Dependencies:** T17
- **Size:** S-M

## Parallel groups

The order runs top to bottom. Tickets in the same group touch disjoint files and can be built at the same time.

| Group | Tickets | Notes |
|---|---|---|
| G1 | T1 Project scaffold | Must be first. |
| G2 | T2 Theme/shadcn/site config, T3 Content model | T2 owns `globals.css`, `layout.tsx` and `site.ts`; T3 owns only `landing.ts`. Both change nothing else; if T3 needs no new dependencies, there is no lockfile conflict. |
| G3 | T4 Page shell and section stubs | Creates every section file as a stub, so later tickets only edit their own file. |
| G4 | T5 Navbar, T6 Hero, T7 Stats, T8 Features, T9 How It Works, T10 Care categories, T11 For counties, T12 Testimonials, T13 FAQ, T14 Demo form, T15 Footer + privacy, T16 SEO | Each edits only its own `sections/*.tsx` and test files. T16 is the only one touching `layout.tsx`. All 12 can run in parallel. |
| G5 | T17 Cross-cutting E2E and a11y | Needs all sections. |
| G6 | T18 Lighthouse | Final tuning. |

Shared-file rules for G4:
- `src/content/landing.ts` is read-only for G4 tickets. If copy must change, make a minimal edit limited to that section's export and rebase before merging. Expect trivial conflicts at most.
- `package.json`/`pnpm-lock.yaml`: all runtime dependencies are installed in T1/T2. G4 tickets should not add dependencies; if one must, it merges last in the group and regenerates the lockfile.
- `src/app/page.tsx` is not edited in G4 (stubs are already wired in T4).

## Risks

1. **Bleeding-edge versions** (Node 26, Next 16, Tailwind v4, latest shadcn): shadcn CLI, Vitest or Playwright may lag on Node 26 or Next 16. Mitigation: T1 confirms the toolchain end to end before anything else; pin exact versions in the lockfile.
2. **CI mismatch**: the current CI uses npm and Node 22 and would fail once `pnpm-lock.yaml` replaces npm. It must be updated in T1 (open question 2), or every PR will be red.
3. **Lighthouse variance**: scores swing in CI runners. Mitigation: run 3 times and take the median, use the mobile preset, keep the hero free of large images and keep client JS minimal. Escalate if a 90 threshold is flaky rather than lowering it silently.
4. **Contrast with the accent color and tints**: aqua on white often fails AA for text. Mitigation: use the accent only for decoration or for large text, and let axe in T17 catch regressions.
5. **Placeholder content shipped as real**: mitigated by TODO comments, `placeholder: true` flags, visible "Placeholder" badges on testimonials and a unit test. A human must replace them before production launch; this should be a release checklist item.
6. **Sticky navbar and anchor offsets**: smooth scroll can hide section headings under the navbar. Mitigated by `scroll-margin-top` in `Section` (T4) and verified in T5's e2e test.
7. **Design originality**: implementers must not copy layout, wording or assets from the reference site. Reviewers should compare against it only for color.
8. **Parallel merge conflicts in G4** are limited to `landing.ts` and the lockfile; the rules above cover both.
9. **CLAUDE.md drift**: CLAUDE.md lists npm commands. Agents following it literally may run `npm install` and create a `package-lock.json`. The human should update CLAUDE.md (open question 1); until then, ticket descriptions must say "use pnpm".
