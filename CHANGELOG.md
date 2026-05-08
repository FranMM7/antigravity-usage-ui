# Changelog

All notable changes to the **AI Usage Dashboard** will be documented in this file.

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
