# Demo guide (for the Devology team)

Suggested Linear issues to keep ready — each is small enough for the agent to
resolve in 1–3 minutes, and each maps to a real, visible gap in this codebase:

1. **Reject empty task titles** — `POST /api/tasks` currently accepts a
   missing/empty `title`. Return 400 with a helpful error and cover it with a
   `node --test` test.
2. **Add a delete endpoint** — there is no way to remove a task. Add
   `DELETE /api/tasks/:id` (404 when unknown) and a small "✕" button in the UI.
3. **Add a LICENSE file** — package.json says MIT but the file is missing.
4. **Show a task counter** — display "N open / M done" above the list.
5. **Persist tasks to a JSON file** — survive restarts without a database.

## Resetting between demos

```bash
GITHUB_TOKEN=<token> ./scripts/demo-reset.sh
```

Closes all open Conductor draft PRs and deletes their `conductor/*` branches,
so the next demo starts from a clean slate. Re-create the Linear issues (or
unassign/reassign existing ones) to trigger fresh runs.
