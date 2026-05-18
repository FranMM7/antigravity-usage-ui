# AI Usage Dashboard 🚀

A premium, unified web dashboard to track usage and costs across **all your AI coding agents** in real-time.

---

## ⚡ Quick Start (One Click)

> **Not a developer?** Just double-click the file for your OS — no terminal needed.

| OS | File to double-click |
|:--|:--|
| **Windows** | `start-dashboard.bat` |
| **macOS** | `start-dashboard.command` |
| **Any (terminal)** | `node launch.js` |

The launcher will automatically:
- Install dependencies on first run
- Start the backend and frontend servers
- Open the dashboard in your browser

**Prerequisites (one-time setup):**
```bash
# Install Node.js from https://nodejs.org (LTS version)
# Then install the Antigravity CLI:
npm install -g antigravity-usage
```

---

## ✅ What Is Currently Supported

### Provider: Antigravity (Google)
| Feature | Status |
|:--|:--|
| Model quota per model (remaining %) | ✅ Supported |
| Per-model reset timers | ✅ Supported |
| Prompt credits (available vs monthly) | ✅ Supported |
| Monthly quota progress bar | ✅ Supported |

> Powered by [antigravity-usage](https://github.com/skainguyen1412/antigravity-usage) — reads from your IDE session.

---

### Provider: Claude Code (Anthropic)
| Feature | Status |
|:--|:--|
| Daily token breakdown (input / output / cache) | ✅ Supported |
| Per-day cost estimates | ✅ Supported |
| Model breakdown by day | ✅ Supported |
| All-time total spend & tokens | ✅ Supported |
| Monthly budget tracking (configurable) | ✅ Supported |
| Current session usage (% used, reset timer) | ❌ Not available — see below |
| Weekly usage limits | ❌ Not available — see below |

> Powered by [ccusage](https://github.com/ryoppippi/ccusage) — reads local JSONL log files written by Claude Code.

---

### Provider: OpenAI Codex
| Feature | Status |
|:--|:--|
| Daily token breakdown (input / output / cache hits) | ✅ Supported |
| Per-day cost estimates | ✅ Supported |
| Model breakdown by day | ✅ Supported |
| All-time total spend & tokens | ✅ Supported |
| Monthly budget tracking (configurable) | ✅ Supported |
| OpenAI credit balance | ❌ Not available — see below |

> Powered by [@ccusage/codex](https://github.com/ryoppippi/ccusage/tree/main/packages/codex) — reads local JSONL log files.

---

## ❌ What Is NOT Supported (and Why)

### Claude.ai Session Limits & Weekly Quotas

The usage limits shown in the **claude.ai web UI** (current session %, weekly All Models quota, Claude Design quota, reset timers) are **not accessible programmatically**.

**Why not?**
- Anthropic has no public API endpoint for these limits
- Unofficial claude.ai API clients (cookie-based) are now blocked by Anthropic's anti-bot measures
- The data only exists inside the claude.ai web app's internal API

**What exists:**
- [Usage4Claude](https://github.com/f-is-h/usage4claude) — macOS menu bar app that monitors quotas (not queryable as an API)
- Open feature requests on GitHub for an official `claude usage --limits` CLI command (not yet implemented)

**Our plan:** A manual "Session Info" card is on the roadmap for this dashboard, where you can enter your current session % and reset time until Anthropic ships an official API.

---

### OpenAI Credit Balance
- The OpenAI API does have a usage endpoint, but it requires an API key with billing permissions
- This is tracked separately from Codex local logs
- **Workaround:** Check your balance at [platform.openai.com/usage](https://platform.openai.com/usage)

---

## 💰 Monthly Budget Tracking

Claude Code and Codex don't expose subscription limits, so the dashboard lets you **set your own monthly budget** to track remaining spend:

1. Click the **⚙ Budget** button in the top-right of the dashboard
2. Enter your monthly limits for Claude Code and Codex (in USD)
3. Click **Save** — the dashboard shows a progress bar and remaining amount

Budgets are stored in `config.json` at the project root.

---

## 🛠️ How It Works

```
┌─────────────┐     ┌───────────────┐     ┌──────────────────────────┐
│  React/Vite │◄────│  Express API  │◄────│  CLI Tools               │
│  Frontend   │     │  (server.js)  │     │  antigravity-usage --json │
│  :5173      │     │  :3001        │     │  npx ccusage@latest --json│
└─────────────┘     └───────────────┘     │  npx @ccusage/codex@latest│
                                          └──────────────────────────┘
```

All three CLI tools run **in parallel** — the dashboard response time is determined by the slowest provider (~30–60s on first run due to npx download caching).

---

## 🚀 Manual Start (Developers)

```bash
# Terminal 1 — backend
node server.js

# Terminal 2 — frontend
npm run dev
```

Open **[http://localhost:5173](http://localhost:5173)** in your browser.

### API Endpoints

| Endpoint | Method | Description |
|:--|:--|:--|
| `/api/all` | GET | All providers combined (parallel fetch) |
| `/api/antigravity` | GET | Antigravity quota data |
| `/api/claude` | GET | Claude Code token usage |
| `/api/codex` | GET | OpenAI Codex token usage |
| `/api/config` | GET | Current budget config |
| `/api/config` | POST | Save budget config |

---

## 📊 Dashboard Features

- **Overview Tab** — At-a-glance summary across all providers with combined monthly spend
- **Antigravity Tab** — Model quota cards with progress bars and reset timers
- **Claude Code Tab** — Monthly budget card + daily token usage table
- **Codex Tab** — Monthly budget card + daily token usage table
- **Budget Settings** — Configurable monthly spend limits per provider
- **Auto-refresh** — Data updates every 2 minutes automatically
- **Dark glassmorphism UI** — Smooth Framer Motion animations

---

## 🔐 Authentication

| Provider | How it connects |
|:--|:--|
| **Antigravity** | Reads from your IDE session or `antigravity-usage login` |
| **Claude Code** | Reads local JSONL logs from `~/.claude/projects/` (no login needed) |
| **Codex** | Reads local JSONL logs from your machine (no login needed) |

---

## 🗺️ Roadmap

- [ ] Manual session info card for Claude.ai limits (until Anthropic ships an API)
- [ ] Claude.ai session/weekly quota — blocked on Anthropic providing an official API
- [ ] OpenAI credit balance via API key
- [ ] GitHub Copilot usage tracking
- [ ] Persistent usage history with charts

---

## 🎗️ Credits

- [antigravity-usage](https://github.com/skainguyen1412/antigravity-usage) by **skainguyen1412**
- [ccusage](https://github.com/ryoppippi/ccusage) by **ryoppippi**
- [@ccusage/codex](https://github.com/ryoppippi/ccusage/tree/main/packages/codex) by **ryoppippi**

---

## 📝 License

MIT
