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
