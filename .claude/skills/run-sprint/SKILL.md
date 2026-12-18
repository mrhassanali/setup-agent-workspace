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
