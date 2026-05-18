# Changelog

All notable changes to the **AI Usage Dashboard** will be documented in this file.

## [0.5.0] - 2026-05-18

### Added
- **Monthly Budget Tracking** — Claude Code and Codex tabs now show a "Monthly Budget" card at the top, matching Antigravity's quota-card pattern. Displays remaining spend, a progress bar, and an over-budget warning when the limit is exceeded.
- **Combined Monthly Spend** — Overview tab gains a new card showing the combined Claude + Codex spend this month vs. total configured budget, with a gradient progress bar.
- **Budget Settings Modal** — New ⚙ Budget button in the header opens a modal to set monthly USD limits per provider. Values persist to `config.json` via a new `POST /api/config` endpoint.
- **One-click Launchers** — Three new launcher files for non-technical users:
  - `launch.js` — Cross-platform Node.js launcher (auto-installs deps, opens browser)
  - `start-dashboard.bat` — Windows double-click launcher
  - `start-dashboard.command` — macOS double-click launcher
- **`config.json`** — New file storing configurable monthly budgets (`claudeBudget`, `codexBudget`).
- **`GET /api/config`** and **`POST /api/config`** endpoints for reading and saving budget settings.

### Changed
- **`/api/all` runs in parallel** — Switched from sequential `await` to `Promise.allSettled`, reducing worst-case response time from ~150s to ~60s. One failing provider no longer blocks the others.
- **`/api/all` response** now includes a `config` field with the current budget settings.
- **README** fully rewritten with supported/unsupported feature tables, one-click launch instructions, API endpoint reference, and documentation on why Claude.ai session limits cannot be retrieved programmatically.

### Documented as Not Supported
- **Claude.ai session limits** (current session %, weekly model quotas, reset timers) — Anthropic has no public API for this data and unofficial cookie-based clients are now blocked. Tracked on roadmap pending an official Anthropic API.

## [0.4.0] - 2026-05-08

### Added
- **Codex Support**: Integrated [@ccusage/codex](https://github.com/ryoppippi/ccusage/tree/main/packages/codex) to track OpenAI Codex usage, tokens, and costs.
- **Unified Overview**: Added Codex metrics (spend and tokens) to the main dashboard summary.
- **Codex Tab**: Dedicated tab for Codex usage with daily breakdown tables and model tags.
- **Provider Status**: New status indicator for Codex connectivity in the Overview tab.
- **OpenAI Branding**: Added emerald/teal accent colors for Codex/OpenAI related elements.

## [0.3.0] - 2026-05-07

### Added
- **Multi-provider support** — Dashboard now tracks both **Antigravity** and **Claude Code** usage in a unified interface.
- **Tabbed navigation** — Overview, Antigravity, and Claude Code tabs with provider-specific color themes.
- **Claude Code integration** — Daily token usage table via [ccusage](https://github.com/ryoppippi/ccusage) with cost tracking and model breakdowns.
- **Overview tab** — At-a-glance summary cards showing healthy models, prompt credits, total Claude spend, and total tokens.
- **Provider status indicators** — Real-time connection status badges for each provider.
- **Backend multi-endpoint API** — `/api/antigravity`, `/api/claude`, and `/api/all` endpoints.

### Changed
- Redesigned CSS with provider-specific accent colors (purple/cyan for Antigravity, amber for Claude).
- Upgraded `server.js` from single-provider to multi-provider architecture.
- Title changed from "Antigravity Usage" to "AI Usage Dashboard".
- Auto-refresh interval changed from 60s to 120s to reduce load.

## [0.2.1] - 2026-05-07

### Fixed
- Added `24px` spacing between Prompt Credits summary card and model quota cards grid on the Antigravity tab.
- Fixed CSS `@import` order — moved Google Fonts import before `:root` to resolve PostCSS warning.
- Fixed `server.js` to use ES module imports (`import`) instead of CommonJS (`require`) to match `"type": "module"` in `package.json`.

## [0.2.0] - 2026-05-07

### Added
- **README.md** with proper credits and honorable mentions for [antigravity-usage](https://github.com/skainguyen1412/antigravity-usage) by **skainguyen1412** and [ccusage](https://github.com/ryoppippi/ccusage) by **ryoppippi**.

## [0.1.0] - 2026-05-07

### Added
- Initial dashboard implementation with React/Vite frontend.
- Express backend (`server.js`) bridging the `antigravity-usage` CLI to a REST API.
- Premium dark glassmorphism UI with gradient progress bars and animated model cards.
- Real-time quota monitoring with countdown timers for reset periods.
- Prompt Credits summary card with monthly usage tracking.
- Auto-refresh every 60 seconds.
- Installed `antigravity-usage` CLI globally.
