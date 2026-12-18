---
name: test-live
description: Run the tester agent against a deployed URL for an epic's closed tickets.
disable-model-invocation: true
---

Arguments: $ARGUMENTS  (format: <live-url> <EPIC-ID>)

1. List closed tickets: `gh issue list --label epic:<EPIC-ID> --state closed`.
2. Use the `tester` subagent to test those tickets on the live URL.
3. Show me the report and the bug issues it created.
