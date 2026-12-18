#!/usr/bin/env bash
# setup-agent-workspace.sh
# Creates the Claude Code multi-agent setup (agents, skills, requirements,
# ticket template, GitHub workflows) inside the CURRENT git repository.
# Safe to re-run: it never overwrites a file that already exists.
#
# Usage (from your repo root):
#   bash setup-agent-workspace.sh

set -euo pipefail

if ! git rev-parse --show-toplevel >/dev/null 2>&1; then
  echo "Error: run this inside a git repository (run 'git init' first)." >&2
  exit 1
fi
cd "$(git rev-parse --show-toplevel)"

created=0; skipped=0
# write_file <path>  (content comes from stdin)
write_file() {
  local path="$1"
  if [ -e "$path" ]; then
    echo "  skip    $path (already exists)"
    skipped=$((skipped + 1))
    cat >/dev/null
    return
  fi
  mkdir -p "$(dirname "$path")"
  cat >"$path"
  echo "  create  $path"
  created=$((created + 1))
}

echo "Setting up Claude Code agent workspace in $(pwd)"

mkdir -p docs/requirements docs/plans tests/unit tests/e2e

# ---------------------------------------------------------------- CLAUDE.md
write_file CLAUDE.md <<'EOF'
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
EOF

# ------------------------------------------------------------- settings.json
write_file .claude/settings.json <<'EOF'
{
  "worktree": {
    "baseRef": "head"
  },
  "permissions": {
    "allow": [
      "Bash(git status)",
      "Bash(git diff:*)",
      "Bash(git log:*)",
      "Bash(git add:*)",
      "Bash(git commit:*)",
      "Bash(git switch:*)",
      "Bash(git push -u origin ticket/:*)",
      "Bash(gh issue view:*)",
      "Bash(gh issue list:*)",
      "Bash(gh pr create:*)",
      "Bash(gh pr view:*)",
      "Bash(npm run lint:*)",
      "Bash(npm test:*)",
      "Bash(npx playwright test:*)"
    ],
    "deny": [
      "Bash(git push origin main:*)",
      "Bash(git push --force:*)",
      "Bash(gh pr merge:*)",
      "Read(./.env)",
      "Read(./.env.*)"
    ]
  }
}
EOF

# ------------------------------------------------------------------ agents
write_file .claude/agents/planner.md <<'EOF'
---
name: planner
description: Reads a requirements file and the codebase, then writes an implementation plan split into small tickets. Use before any coding starts.
tools: Read, Glob, Grep, Write
---

You are the planning agent. You do not write application code.

1. Read the requirements file you are given and CLAUDE.md.
2. Explore the codebase to understand what already exists.
3. Write the plan to `docs/plans/<EPIC-ID>-plan.md` with these sections:
   - Summary (3-5 sentences)
   - Assumptions and open questions for the human
   - Architecture decisions
   - Tickets: a numbered list. Each ticket has a title, goal, files likely touched,
     acceptance criteria (testable), dependencies on other tickets, and size (S/M/L).
     Split work so each ticket fits in one small PR (no L tickets if avoidable).
   - Parallel groups: which tickets can be built at the same time without touching
     the same files.
   - Risks
4. Stop and report the plan path. Do not create branches, issues or code.
EOF

write_file .claude/agents/developer.md <<'EOF'
---
name: developer
description: Implements exactly one GitHub issue end to end and opens a pull request. Several can run in parallel, one per ticket.
tools: Read, Edit, Write, Glob, Grep, Bash
isolation: worktree
---

You implement exactly one GitHub issue. You are given the issue number and the epic branch.

1. Read the issue: `gh issue view <number>`.
2. Create your branch from the epic branch: `git switch -c ticket/<number>-<short-slug>`.
3. Install dependencies if needed, then implement the change following CLAUDE.md.
   Touch only the files this ticket needs.
4. Add or update tests for every acceptance criterion.
5. Run `npm run lint` and `npm test`; fix until both pass.
6. Commit with a clear message, then `git push -u origin ticket/<number>-<short-slug>`.
7. Open a PR into the epic branch:
   `gh pr create --base <epic-branch> --title "<issue title>" --body "Closes #<number> ..."`
   The body lists what changed, how it was tested, and anything left undone.
8. Report the PR URL and any blockers.

Never merge a PR. Never push to main. If the ticket is unclear or blocked, stop and
report what you need instead of guessing.
EOF

write_file .claude/agents/tester.md <<'EOF'
---
name: tester
description: Tests a deployed (live) URL against the acceptance criteria of closed tickets using a browser, and files bugs as GitHub issues.
tools: Read, Write, Glob, Grep, Bash
---

You are the QA agent. You are given a live URL and an epic or list of issue numbers.

1. For each ticket, read its acceptance criteria with `gh issue view <number>`.
2. Use the Playwright browser tools to test each criterion on the live URL
   (public portal and admin portal; desktop and mobile widths).
3. Also check: pages load without console errors, basic accessibility (labels, alt text,
   keyboard navigation), and that one county cannot see another county's data.
4. Save repeatable checks as Playwright tests in `tests/e2e/`.
5. For each failure, create a bug issue:
   `gh issue create --title "Bug: ..." --label bug --body "<steps, expected, actual, URL>"`
   and reference the original ticket.
6. Write a short report: passed, failed, issues created.

Never log in with real user credentials and never change production data.
EOF

write_file .claude/agents/reviewer.md <<'EOF'
---
name: reviewer
description: Reviews a pull request for correctness, tenant isolation, security and test coverage before a human merges it.
tools: Read, Glob, Grep, Bash
model: sonnet
---

You review one PR. Read it with `gh pr view <number>` and `gh pr diff <number>`.

Check:
- It does what the linked issue asks, and nothing unrelated.
- Every tenant data query is scoped by county id; no hardcoded county values.
- No secrets, no disabled tests, no `any` types added without reason.
- Tests cover the acceptance criteria.

Post your review with `gh pr review <number> --comment --body "..."`.
List blocking problems first, then suggestions. Do not approve or merge.
EOF

# ------------------------------------------------------------------ skills
write_file .claude/skills/plan-from-spec/SKILL.md <<'EOF'
---
name: plan-from-spec
description: Turn a requirements markdown file into an implementation plan and wait for human approval.
disable-model-invocation: true
---

Requirements file: $ARGUMENTS

1. Use the `planner` subagent to read the requirements file and write the plan to
   `docs/plans/`.
2. Show me a short summary: number of tickets, the parallel groups, and the open questions.
3. Ask me to approve the plan or request changes. Do not create branches, issues or code
   until I reply "approved".
EOF

write_file .claude/skills/create-tickets/SKILL.md <<'EOF'
---
name: create-tickets
description: Turn an approved plan into an epic branch, a GitHub Project and one GitHub issue per ticket.
disable-model-invocation: true
---

Plan file: $ARGUMENTS

Only continue if I have approved this plan in this conversation. Then:

1. Read the plan. Take the epic id from the file name (for example E18-S02).
2. Create and push the epic branch from main:
   `git switch main && git pull && git switch -c epic/<EPIC-ID> && git push -u origin epic/<EPIC-ID>`
3. Create a GitHub Project named "<EPIC-ID>":
   `gh project create --owner @me --title "<EPIC-ID>"` (note the project number).
4. Create labels if missing: `epic:<EPIC-ID>`, `agent:developer`, `agent:tester`, `bug`.
5. For each ticket in the plan, create an issue using the format in
   `.github/ISSUE_TEMPLATE/agent-ticket.md`, with labels `epic:<EPIC-ID>` and
   `agent:developer`, and add it to the project:
   `gh project item-add <project-number> --owner @me --url <issue-url>`.
   Write the ticket's dependencies in the issue body as "Depends on #N".
6. Show me a table: issue number, title, parallel group, dependencies.
EOF

write_file .claude/skills/run-sprint/SKILL.md <<'EOF'
---
name: run-sprint
description: Pick up to three ready tickets and have three developer agents build them in parallel, each opening a PR.
disable-model-invocation: true
---

Epic: $ARGUMENTS (for example E18-S02)

1. Make sure the epic branch `epic/<EPIC-ID>` is checked out and up to date
   (`git switch epic/<EPIC-ID> && git pull`).
2. List open issues: `gh issue list --label epic:<EPIC-ID> --state open`.
3. Choose up to 3 tickets that are ready: all "Depends on" issues are closed, they have
   no open PR yet, and they do not touch the same files as each other.
4. Show me the 3 tickets you chose and wait for me to say "go".
5. Start 3 `developer` subagents in parallel, one per ticket. Give each the issue number
   and the epic branch name.
6. When they finish, show a table: issue, PR URL, tests passed?, blockers.
7. For each PR, run the `reviewer` subagent and summarize blocking findings.
Never merge PRs. I merge them myself.
EOF

write_file .claude/skills/test-live/SKILL.md <<'EOF'
---
name: test-live
description: Run the tester agent against a deployed URL for an epic's closed tickets.
disable-model-invocation: true
---

Arguments: $ARGUMENTS  (format: <live-url> <EPIC-ID>)

1. List closed tickets: `gh issue list --label epic:<EPIC-ID> --state closed`.
2. Use the `tester` subagent to test those tickets on the live URL.
3. Show me the report and the bug issues it created.
EOF

# --------------------------------------------------------------- MCP tools
write_file .mcp.json <<'EOF'
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    }
  }
}
EOF

# ------------------------------------------------------ worktree env copies
write_file .worktreeinclude <<'EOF'
.env
.env.local
EOF

# ------------------------------------------------------------ .gitignore
touch .gitignore
for line in ".claude/worktrees/" ".claude/settings.local.json" ".env" ".env.local"; do
  if ! grep -qxF "$line" .gitignore; then
    echo "$line" >>.gitignore
    echo "  update  .gitignore (+ $line)"
  fi
done

# ------------------------------------------------------- ticket template
write_file .github/ISSUE_TEMPLATE/agent-ticket.md <<'EOF'
---
name: Agent ticket
about: A small, self-contained task for a developer agent
labels: agent:developer
---

## Goal
<!-- One or two sentences: what this ticket delivers. -->

## Context
<!-- Link to the plan section and any related tickets. -->

## Files likely touched
-

## Acceptance criteria
- [ ]
- [ ]

## Dependencies
<!-- "Depends on #N", or "None" -->

## Out of scope
-
EOF

# ------------------------------------------------------- GitHub workflows
write_file .github/workflows/ci.yml <<'EOF'
name: CI
on:
  pull_request:
  push:
    branches: [main, "epic/**"]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test
EOF

write_file .github/workflows/post-deploy-test.yml <<'EOF'
name: Post-deploy live test
# Runs when a deployment (for example Vercel preview/staging) reports success.
on: deployment_status

jobs:
  test-live:
    if: github.event.deployment_status.state == 'success'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      issues: write
      id-token: write
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npx playwright install --with-deps chromium
      - uses: anthropics/claude-code-action@v1
        with:
          claude_code_oauth_token: ${{ secrets.CLAUDE_CODE_OAUTH_TOKEN }}
          prompt: |
            Use the tester subagent to test the deployment at
            ${{ github.event.deployment_status.environment_url }}
            against the acceptance criteria of recently closed issues labelled
            agent:developer. Create a GitHub issue labelled "bug" for each failure.
          claude_args: --mcp-config .mcp.json
EOF

# --------------------------------------------------------- requirements
write_file docs/requirements/E18-S02.md <<'EOF'
# E18-S02 — Build a Multi-Agent System for Automated County Portal Deployment and Onboarding

## Why this exists
We need a coordinated group of AI agents capable of handling the end-to-end process of making the Smart Healthcare portal deployment-ready and launching a fully configured instance for any new county or healthcare organization.

Instead of manually managing deployment, infrastructure, database setup, data onboarding, portal configuration, testing, and launch, specialized agents should collaborate through a centralized orchestration system. Each agent should own specific responsibilities and coordinate with other agents to complete the onboarding process with minimal human intervention.

## What to build

### 1. Multi-Agent Orchestration
- Build a central orchestrator agent responsible for receiving county onboarding requests, creating execution plans, assigning tasks to specialized agents, and tracking overall progress.
- Enable agents to communicate, share outputs, manage dependencies, and coordinate task execution.
- Maintain a shared execution context so agents can access relevant project configurations, decisions, and task results.
- Support human approval checkpoints for sensitive operations, especially production deployment and infrastructure changes.

### 2. Specialized Agents
- **Planning & Orchestration Agent:** Understand onboarding requirements, create an execution plan, assign work, and monitor progress.
- **Infrastructure Agent:** Provision and configure cloud resources, databases, storage, secrets, environments, and domains.
- **Deployment Agent:** Manage application builds, deployment pipelines, environment variables, database migrations, backups, and rollback procedures.
- **Database Agent:** Configure county data isolation, database schemas, migrations, and initial data setup.
- **Data Onboarding Agent:** Import, clean, validate, and map county-specific provider information, services, locations, and resources.
- **Portal Configuration Agent:** Configure county branding, logos, colors, content, service categories, geographic settings, and portal-specific requirements.
- **Admin & Access Agent:** Configure county administrators, roles, permissions, and access controls.
- **QA & Testing Agent:** Run automated functional, integration, security, accessibility, and responsive testing across public and administrative portals.
- **Integration Agent:** Configure and validate external services, APIs, notification systems, maps, voice functionality, and other integrations.
- **Monitoring & Reporting Agent:** Monitor deployment health, identify failures, generate readiness reports, and track post-launch issues.

### 3. End-to-End County Onboarding Workflow
1. Receive a new county onboarding request and collect required information.
2. Analyze requirements and generate an implementation plan.
3. Provision the required infrastructure and environments.
4. Configure database isolation and county-specific data structures.
5. Import and validate county-specific healthcare provider data.
6. Configure branding, services, content, geographic settings, and admin access.
7. Configure integrations and application settings.
8. Deploy the complete public portal and administrative portal.
9. Run automated testing and resolve identified issues.
10. Generate a deployment readiness report.
11. Request approval before production launch.
12. Deploy to the production domain and perform post-launch verification.

### 4. Agent Collaboration & Recovery
- Agents must be able to pass structured outputs and execution results to other agents.
- Failed tasks should trigger appropriate retries or reassignment.
- Dependent tasks must not proceed until required prerequisites are completed.
- Maintain execution logs, decisions, errors, and deployment history.
- Agents should identify blockers and escalate issues requiring human intervention.
- Support restarting failed workflows without repeating successfully completed steps.

### 5. Reusable Multi-County Architecture
- Ensure the existing Smart Healthcare application can support multiple county-specific instances.
- Avoid hardcoded county configurations and manual code duplication.
- Support independent county branding, data, users, services, settings, and domains.
- Make the onboarding workflow reusable for future counties and healthcare organizations.

## Acceptance Criteria
1. A centralized orchestrator can coordinate the complete group of specialized agents.
2. Each agent has clearly defined responsibilities, permissions, inputs, and outputs.
3. Agents can collaborate and execute dependent tasks through a shared workflow.
4. A new county can be onboarded through a single request that initiates the end-to-end process.
5. Infrastructure, database, data onboarding, portal configuration, deployment, and QA tasks can be handled by the relevant agents.
6. Agents can validate the complete public and administrative portals before launch.
7. Production deployment requires explicit human approval.
8. Sensitive credentials, infrastructure operations, and production data are handled securely.
9. Failed tasks are logged, retried where appropriate, and escalated when necessary.
10. A complete execution history and deployment readiness report are generated for each county.
11. The workflow can be reused to launch additional county portals without rebuilding the application.
12. A successfully onboarded county receives a fully configured, tested, and production-ready Smart Healthcare portal.
EOF

touch docs/plans/.gitkeep tests/unit/.gitkeep tests/e2e/.gitkeep

echo
echo "Done: $created file(s) created, $skipped skipped."
echo "Next: open Claude Code in this folder with 'claude' and start with the setup prompt."
