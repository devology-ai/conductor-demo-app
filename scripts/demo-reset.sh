#!/bin/bash
# Reset the demo repo between live demos: close Conductor draft PRs and
# delete their branches. Needs GITHUB_TOKEN with rights on this repo.
set -euo pipefail

REPO="devology-ai/conductor-demo-app"
[ -n "${GITHUB_TOKEN:-}" ] || { echo "GITHUB_TOKEN not set"; exit 1; }

api() { curl -sf -H "Authorization: Bearer ${GITHUB_TOKEN}" \
             -H "Accept: application/vnd.github+json" "$@"; }

for n in $(api "https://api.github.com/repos/${REPO}/pulls?state=open" | jq -r '.[].number'); do
  echo "closing PR #${n}"
  api -X PATCH "https://api.github.com/repos/${REPO}/pulls/${n}" -d '{"state":"closed"}' > /dev/null
done

for b in $(api "https://api.github.com/repos/${REPO}/branches" | jq -r '.[].name | select(startswith("conductor/"))'); do
  echo "deleting branch ${b}"
  api -X DELETE "https://api.github.com/repos/${REPO}/git/refs/heads/${b}" > /dev/null
done

echo "demo repo clean."
