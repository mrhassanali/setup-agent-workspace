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
