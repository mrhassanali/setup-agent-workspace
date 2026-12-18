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
