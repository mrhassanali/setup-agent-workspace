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
