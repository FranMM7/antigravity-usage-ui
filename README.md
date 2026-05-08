# AI Usage Dashboard 🚀

A premium, unified web dashboard to track usage and costs across **all your AI coding agents** in real-time.

## 🌟 Supported Providers

| Provider | Tool | What it tracks |
|:--|:--|:--|
| **Antigravity** | [antigravity-usage](https://github.com/skainguyen1412/antigravity-usage) by **skainguyen1412** | Model quota, reset timers, prompt credits |
| **Claude Code** | [ccusage](https://github.com/ryoppippi/ccusage) by **ryoppippi** | Daily token usage, cost estimates, model breakdown |
| **Codex** | [@ccusage/codex](https://github.com/ryoppippi/ccusage/tree/main/packages/codex) by **ryoppippi** | OpenAI Codex token usage, costs, model breakdown |

### 🎗️ Honorable Mentions
- **[antigravity-usage](https://github.com/skainguyen1412/antigravity-usage)** — The core CLI tool that powers the Antigravity integration. Created by **skainguyen1412**.
- **[ccusage](https://github.com/ryoppippi/ccusage)** — The original and widely-adopted Claude Code usage analyzer. Created by **ryoppippi**.
- **[@ccusage/codex](https://github.com/ryoppippi/ccusage/tree/main/packages/codex)** — The OpenAI Codex usage analyzer. Created by **ryoppippi**.

## 🛠️ How it Works
```
┌─────────────┐     ┌───────────────┐     ┌────────────────┐
│  React/Vite │◄────│  Express API  │◄────│  CLI Tools     │
│  Frontend   │     │  (server.js)  │     │  - antigravity  │
│  :5173      │     │  :3001        │     │  - ccusage      │
└─────────────┘     └───────────────┘     └────────────────┘
```

## 🚀 Getting Started

### Prerequisites
```bash
npm install -g antigravity-usage   # Antigravity quota tracking
# ccusage runs via npx automatically — no global install needed
```

### Run the Dashboard
1. **Start the Backend**:
   ```bash
   cd antigravity-usage-ui
   node server.js
   ```
2. **Start the Frontend** (in a second terminal):
   ```bash
   cd antigravity-usage-ui
   npm run dev
   ```
3. Open **[http://localhost:5173](http://localhost:5173)** in your browser.

## 📊 Dashboard Features
- **Overview Tab** — At-a-glance summary of all providers
- **Antigravity Tab** — Model quota cards with progress bars and reset timers
- **Claude Code Tab** — Daily token usage table with cost tracking
- **Auto-refresh** — Data updates every 2 minutes automatically
- **Premium Design** — Dark glassmorphism UI with smooth animations

## 🔐 Authentication
- **Antigravity**: Automatically connects to your IDE session or uses tokens from `antigravity-usage login`
- **Claude Code**: Reads local JSONL log files from your machine (no login needed)
- **Codex**: Reads local JSONL log files from your machine (no login needed)

## 📝 License
MIT
