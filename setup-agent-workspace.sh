#!/usr/bin/env bash
# setup-agent-workspace.sh  (v3)
# Creates the Claude Code multi-agent setup (agents, skills, requirements template,
# ticket template, GitHub workflows) inside the CURRENT git repository.
# Stack defaults: Node.js 26 LTS, pnpm, Next.js 16, Tailwind CSS v4, shadcn/ui.
# Safe to re-run: it never overwrites a file that already exists.
#
# Usage (from your repo root):
#   bash setup-agent-workspace.sh
#
# v2/v3 changes:
#   - pnpm + Node 26 everywhere (CLAUDE.md, settings, CI)
#   - developer agent branches from origin/epic/<ID>, never from main/HEAD
#   - new workflow closes "Closes #N" issues when a PR merges into epic/* branches
#   - renames a fresh "master" branch to "main"
#   - requirements file is now a template (docs/requirements/TEMPLATE.md)
#   - scripts/start-ticket.sh: ticket branch from the epic, linked to the issue (Development)
#   - scripts/set-ticket-status.sh: moves board cards (In Progress / In Review / Done)

set -euo pipefail

if ! git rev-parse --show-toplevel >/dev/null 2>&1; then
  echo "Error: run this inside a git repository (run 'git init' and an empty commit first)." >&2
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

# ------------------------------------------------------ branch name: main
current_branch="$(git symbolic-ref --quiet --short HEAD 2>/dev/null || true)"
if [ "$current_branch" = "master" ] && ! git show-ref --verify --quiet refs/heads/main; then
  git branch -m master main
  echo "  rename  branch master -> main (the agents expect main)"
fi

mkdir -p docs/requirements docs/plans tests/unit tests/e2e

# ---------------------------------------------------------------- .nvmrc
write_file .nvmrc <<'EOF'
26
EOF

# ---------------------------------------------------------------- CLAUDE.md
write_file CLAUDE.md <<'EOF'
# Project rules for all agents

## Project
<!-- One or two sentences: what this project is. Ask Claude Code to refine it. -->
Smart Healthcare: public portal + admin portal, multi-county (each county is a tenant).

## Stack
- Runtime: Node.js 26 LTS (see `.nvmrc`)
- Package manager: pnpm only. Never use npm or yarn; never commit `package-lock.json` or `yarn.lock`.
- Framework: Next.js 16 (App Router), TypeScript strict mode, React Server Components by default
- Styling: Tailwind CSS v4
- UI: shadcn/ui components in `src/components/ui/`, icons from lucide-react
- Testing: Vitest + React Testing Library (unit), Playwright + axe (end-to-end and accessibility)
- Database: (fill in when added, e.g. PostgreSQL + Prisma/Drizzle)

## Commands
- Install: `pnpm install`
- Dev server: `pnpm dev`
- Build: `pnpm build`
- Lint: `pnpm lint`
- Unit tests: `pnpm test`
- E2E tests: `pnpm exec playwright test`
- Add a shadcn component: `pnpm dlx shadcn@latest add <component>`

## Conventions
- Never hardcode site- or county-specific values in components; read them from configuration.
- Every database query on tenant data must be scoped by county (tenant) id.
- Use theme tokens for colors; never write hex color values inside components.
- Keep PRs small: one ticket = one PR. Only touch files the ticket needs.
- Before opening a PR, `pnpm lint`, `pnpm test` and `pnpm build` must pass.
- Never commit secrets. Secrets live in `.env` (git-ignored).

## Git workflow
- Epic branch: `epic/<EPIC-ID>` (for example `epic/E18-S01`), created from `main`.
- Ticket branches: `ticket/<issue-number>-<short-slug>`, always created from
  `origin/epic/<EPIC-ID>` (never from `main` or the current HEAD).
- Ticket PRs target the epic branch and include "Closes #<issue>" in the body.
  A workflow closes the issue when the PR is merged into the epic branch.
- The epic branch is merged into `main` only after testing and explicit human approval.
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
      "Bash(git fetch:*)",
      "Bash(git merge-base:*)",
      "Bash(git add:*)",
      "Bash(git commit:*)",
      "Bash(git switch:*)",
      "Bash(git push -u origin ticket/:*)",
      "Bash(gh issue view:*)",
      "Bash(gh issue list:*)",
      "Bash(gh pr create:*)",
      "Bash(gh pr view:*)",
      "Bash(gh pr diff:*)",
      "Bash(gh label create:*)",
      "Bash(./scripts/start-ticket.sh:*)",
      "Bash(./scripts/set-ticket-status.sh:*)",
      "Bash(pnpm install:*)",
      "Bash(pnpm add:*)",
      "Bash(pnpm dev:*)",
      "Bash(pnpm build:*)",
      "Bash(pnpm lint:*)",
      "Bash(pnpm test:*)",
      "Bash(pnpm exec playwright:*)",
      "Bash(pnpm dlx shadcn@latest:*)"
    ],
    "deny": [
      "Bash(git push origin main:*)",
      "Bash(git push --force:*)",
      "Bash(gh pr merge:*)",
      "Bash(npm install:*)",
      "Bash(yarn:*)",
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
     Split work so each ticket fits in one small PR. Aim for roughly 8-12 tickets per
     epic; merge tiny tickets that would touch the same files.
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

1. Start the ticket with the helper script. Do NOT create the branch any other way:
   `./scripts/start-ticket.sh <number> <epic-branch>`
   It creates `ticket/<number>-<slug>` from the epic branch on GitHub, links it to the
   issue, checks it out, and moves the issue to "In Progress". If it fails, stop and
   report the error.
2. Read the issue: `gh issue view <number> --json title,body,labels`.
3. Run `pnpm install`, then implement the change following CLAUDE.md.
   Touch only the files this ticket needs.
4. Add or update tests for every acceptance criterion.
5. Run `pnpm lint`, `pnpm test` and `pnpm build`; fix until all pass.
6. Commit with a clear message, then `git push` (the branch already tracks GitHub).
7. Open a PR into the epic branch:
   `gh pr create --base <epic-branch> --title "<issue title>" --body "Closes #<number> ..."`
   The body must start with "Closes #<number>" and list what changed, how it was
   tested, and anything left undone.
8. Move the issue to review: `./scripts/set-ticket-status.sh <number> "In Review"`
   (a warning about a missing column is fine).
9. Report the PR URL, the branch name and any blockers.

Never merge a PR. Never push to main. Use pnpm only (never npm or yarn). If the ticket
is unclear or blocked, stop and report what you need instead of guessing.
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
   (desktop and mobile widths: 360, 768 and 1440 px).
3. Also check: pages load without console errors, basic accessibility (labels, alt text,
   keyboard navigation), and, where relevant, that one county cannot see another
   county's data.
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
- It targets the epic branch, its branch starts from the epic branch, and the body
  contains "Closes #<issue>".
- It does what the linked issue asks, and nothing unrelated.
- No hardcoded site/county values; colors use theme tokens; tenant queries are scoped
  by county id (when a database exists).
- No secrets, no disabled tests, no `any` types added without reason, pnpm only.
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

1. Read the plan. Take the epic id from the file name (for example E18-S01).
2. Create and push the epic branch from main:
   `git switch main && git pull && git switch -c epic/<EPIC-ID> && git push -u origin epic/<EPIC-ID>`
3. Create a GitHub Project named "<EPIC-ID>":
   `gh project create --owner @me --title "<EPIC-ID>"` (note the project number).
   This needs the `project` scope. If it fails with a missing-scope error, tell me to run
   `gh auth refresh -s project,read:project`, continue with the issues, and add them to
   the project after I confirm.
4. Create labels if missing: `epic:<EPIC-ID>`, `agent:developer`, `agent:tester`, `bug`,
   `status:in-progress`
   (use `gh label create <name> --force`).
5. For each ticket in the plan, in dependency order, create an issue using the format in
   `.github/ISSUE_TEMPLATE/agent-ticket.md`, with labels `epic:<EPIC-ID>` and
   `agent:developer`, and add it to the project:
   `gh project item-add <project-number> --owner @me --url <issue-url>`.
   Write the ticket's dependencies in the issue body as "Depends on #N" with real numbers.
6. Run `./scripts/set-ticket-status.sh <number> Todo` for each new issue, so every card
   starts in Todo.
7. Show me a table: issue number, title, parallel group, dependencies.
   Remind me to open the Project's Workflows and turn on "Item closed -> Done" and
   "Pull request merged -> Done", and to add an "In Review" Status option if I want one.
EOF

write_file .claude/skills/run-sprint/SKILL.md <<'EOF'
---
name: run-sprint
description: Pick up to three ready tickets and have three developer agents build them in parallel, each opening a PR.
disable-model-invocation: true
---

Epic: $ARGUMENTS (for example E18-S01)

1. Check out and update the epic branch, so worktrees start from it:
   `git fetch origin && git switch epic/<EPIC-ID> && git pull`
2. Sync the board: for every CLOSED issue with label `epic:<EPIC-ID>`
   (`gh issue list --label epic:<EPIC-ID> --state closed --json number`), run
   `./scripts/set-ticket-status.sh <number> Done`.
3. List open issues: `gh issue list --label epic:<EPIC-ID> --state open --json number,title,body`.
   If an open issue already has a PR merged into the epic branch, tell me it should be closed.
4. Choose up to 3 tickets that are ready: all "Depends on" issues are closed, they have
   no open PR yet, and they do not touch the same files as each other.
5. Show me the tickets you chose and wait for me to say "go".
6. For each chosen ticket, run `./scripts/set-ticket-status.sh <number> "In Progress"`.
7. Start one `developer` subagent per ticket, in parallel. Give each the issue number
   and the epic branch name `epic/<EPIC-ID>`, and remind it to start with
   `./scripts/start-ticket.sh <number> epic/<EPIC-ID>`.
8. When they finish, show a table: issue, PR URL, head branch, base branch,
   tests passed?, blockers. Flag any PR whose base is not `epic/<EPIC-ID>` or whose
   head branch does not start with `ticket/<number>-`.
9. For each PR, run the `reviewer` subagent and summarize blocking findings.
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

# ----------------------------------------------------------- helper scripts
write_file scripts/set-ticket-status.sh <<'EOF'
#!/usr/bin/env bash
# Usage: ./scripts/set-ticket-status.sh <issue-number> "<Status name>"
# Moves the issue's card to that Status (for example "In Progress", "In Review", "Done")
# on every GitHub Project (v2) the issue belongs to.
# Needs: gh logged in with the project scope (gh auth refresh -s project,read:project).
set -euo pipefail
num="${1:?issue number required}"
want="${2:?status name required, for example \"In Progress\"}"
lower() { printf '%s' "$1" | tr '[:upper:]' '[:lower:]'; }

read -r owner repo < <(gh repo view --json owner,name --jq '"\(.owner.login) \(.name)"')

if ! rows=$(gh api graphql \
  -f query='query($owner:String!,$repo:String!,$num:Int!){
    repository(owner:$owner,name:$repo){ issue(number:$num){
      projectItems(first:20){ nodes{ id project{ id title
        field(name:"Status"){ ... on ProjectV2SingleSelectField{ id options{ id name } } } } } } } } }' \
  -f owner="$owner" -f repo="$repo" -F num="$num" \
  --jq '.data.repository.issue.projectItems.nodes[]
        | select(.project.field != null)
        | . as $n | $n.project.field.options[]
        | [$n.project.id, $n.id, $n.project.field.id, .id, .name, $n.project.title] | @tsv'); then
  echo "error: could not read GitHub Project data. Run: gh auth refresh -s project,read:project" >&2
  exit 1
fi

# Keep a label in sync too, so status is visible even without a Project.
if [ "$(lower "$want")" = "in progress" ]; then
  gh api -X POST "repos/$owner/$repo/issues/$num/labels" -f "labels[]=status:in-progress" >/dev/null 2>&1 || true
else
  gh api -X DELETE "repos/$owner/$repo/issues/$num/labels/status:in-progress" >/dev/null 2>&1 || true
fi

if [ -z "$rows" ]; then
  echo "warn: issue #$num is not on any GitHub Project (label updated only)" >&2
  exit 0
fi

moved=0
while IFS=$'\t' read -r pid iid fid oid oname ptitle; do
  if [ "$(lower "$oname")" = "$(lower "$want")" ]; then
    gh api graphql \
      -f query='mutation($p:ID!,$i:ID!,$f:ID!,$o:String!){
        updateProjectV2ItemFieldValue(input:{projectId:$p,itemId:$i,fieldId:$f,
          value:{singleSelectOptionId:$o}}){ projectV2Item{ id } } }' \
      -f p="$pid" -f i="$iid" -f f="$fid" -f o="$oid" >/dev/null
    echo "Issue #$num -> \"$oname\" on project \"$ptitle\""
    moved=1
  fi
done <<<"$rows"

if [ "$moved" != 1 ]; then
  echo "warn: no \"$want\" status column on the project for #$num (add it in the Project's Status field)" >&2
fi
EOF

write_file scripts/start-ticket.sh <<'EOF'
#!/usr/bin/env bash
# Usage: ./scripts/start-ticket.sh <issue-number> <epic-branch>
# 1. Creates ticket/<n>-<slug> on GitHub from <epic-branch>, LINKED to the issue
#    (it appears under the issue's "Development" section).
# 2. Checks the branch out here and verifies it contains the epic branch.
# 3. Moves the issue to "In Progress" on the GitHub Project.
set -euo pipefail
num="${1:?issue number required}"
epic="${2:?epic branch required, for example epic/E18-S01}"
here="$(cd "$(dirname "$0")" && pwd)"

title=$(gh issue view "$num" --json title --jq .title)
slug=$(printf '%s' "$title" | tr '[:upper:]' '[:lower:]' \
  | sed -E 's/^e[0-9]+-s[0-9]+ *t[0-9]+: *//; s/[^a-z0-9]+/-/g; s/^-+//; s/-+$//' \
  | cut -c1-40 | sed -E 's/-+$//')
branch="ticket/${num}-${slug:-work}"

git fetch origin "$epic"
if git ls-remote --exit-code --heads origin "$branch" >/dev/null 2>&1; then
  echo "Branch $branch already exists on GitHub; reusing it."
else
  gh issue develop "$num" --base "$epic" --name "$branch" >/dev/null
  echo "Created $branch from $epic, linked to issue #$num."
fi

git fetch origin "$branch"
if git show-ref --verify --quiet "refs/heads/$branch"; then
  git switch "$branch"
else
  git switch -c "$branch" --track "origin/$branch"
fi

if ! git merge-base --is-ancestor "origin/$epic" HEAD; then
  echo "error: $branch does not contain origin/$epic. Stop and report this." >&2
  exit 1
fi

"$here/set-ticket-status.sh" "$num" "In Progress" || echo "warn: could not update the Project status" >&2
echo "Ready: on $branch (from $epic); issue #$num is In Progress."
EOF

chmod +x scripts/set-ticket-status.sh scripts/start-ticket.sh 2>/dev/null || true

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
for line in "node_modules/" ".next/" ".claude/worktrees/" ".claude/settings.local.json" ".env" ".env.local" "package-lock.json" "yarn.lock"; do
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
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version-file: .nvmrc
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm test
      - run: pnpm build
EOF

write_file .github/workflows/close-issues-on-epic-merge.yml <<'EOF'
name: Close linked issues on epic merge
# GitHub only auto-closes "Closes #N" issues on merges into the default branch.
# This closes them when a PR is merged into an epic/* branch.
on:
  pull_request:
    types: [closed]
    branches: ["epic/**"]

jobs:
  close-issues:
    if: github.event.pull_request.merged == true
    runs-on: ubuntu-latest
    permissions:
      issues: write
      pull-requests: read
    steps:
      - name: Close issues referenced in the PR body
        env:
          GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          REPO: ${{ github.repository }}
          PR: ${{ github.event.pull_request.number }}
          BASE: ${{ github.event.pull_request.base.ref }}
          BODY: ${{ github.event.pull_request.body }}
        run: |
          for n in $(printf '%s' "$BODY" | grep -oiE '(close[sd]?|fix(e[sd])?|resolve[sd]?) #[0-9]+' | grep -oE '[0-9]+' | sort -u); do
            echo "Closing #$n"
            gh issue edit "$n" --repo "$REPO" --remove-label "status:in-progress" || true
            gh issue close "$n" --repo "$REPO" --comment "Done in PR #$PR (merged into $BASE)." || true
          done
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
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version-file: .nvmrc
      - run: pnpm dlx playwright install --with-deps chromium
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
write_file docs/requirements/TEMPLATE.md <<'EOF'
# <EPIC-ID> — <Feature name>

<!-- Copy this file to docs/requirements/<EPIC-ID>.md (for example E19-S01.md),
     fill it in, then run in Claude Code:
     /plan-from-spec docs/requirements/<EPIC-ID>.md -->

## Why this exists
<!-- The problem and who it is for, in 2-4 sentences. -->

## Tech stack
<!-- Only list what differs from CLAUDE.md, or write "As in CLAUDE.md". -->

## Scope
**In scope:**
-

**Out of scope:**
-

## Requirements
### 1. <Section or feature>
-

### 2. <Section or feature>
-

## Design
<!-- Colors (as theme tokens), layout notes, responsive breakpoints, reference links. -->

## Accessibility
- Meets WCAG 2.2 AA; keyboard accessible; respects prefers-reduced-motion.

## Acceptance criteria
1. `pnpm lint`, `pnpm test` and `pnpm build` pass.
2.
3.
EOF

touch docs/plans/.gitkeep tests/unit/.gitkeep tests/e2e/.gitkeep

echo
echo "Done: $created file(s) created, $skipped skipped."
echo
echo "Next steps:"
echo "  1. nvm install 26 && nvm use 26 && corepack enable"
echo "  2. Write docs/requirements/<EPIC-ID>.md (copy TEMPLATE.md)"
echo "  3. git add . && git commit -m 'Add Claude Code agent workspace' && git push"
echo "  4. gh auth refresh -s project,read:project,workflow   (Projects + workflow files)"
echo "  5. claude   then   /plan-from-spec docs/requirements/<EPIC-ID>.md"
