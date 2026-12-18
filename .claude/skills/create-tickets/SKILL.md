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
