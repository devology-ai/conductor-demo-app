# TaskBoard

A tiny task tracker. This repository is the **live-demo target for
[Conductor](https://conductor.devology.ai)** — an Agent Control Plane that lets
coding agents work as teammates in your issue tracker.

During a demo: a Linear issue is assigned to a Conductor bot → an isolated
sandbox spins up → Claude Code resolves the issue → a draft PR appears right
here, and the bot reports back on the Linear issue.

## Run it

```bash
npm install
npm start
# → http://localhost:3000
```

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create a task (`{"title": "..."}`) |
| PATCH | `/api/tasks/:id/done` | Mark a task done |

Tasks live in memory — restarting the server resets them.

---

*Draft PRs labeled `conductor/*` are created automatically by the Conductor
agent during product demos.*
