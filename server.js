import express from 'express';
import { exec } from 'child_process';
import cors from 'cors';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const app = express();
const port = 3001;

const __dirname = dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = join(__dirname, 'config.json');

function readConfig() {
  try {
    if (!existsSync(CONFIG_PATH)) return { claudeBudget: 100, codexBudget: 50 };
    return JSON.parse(readFileSync(CONFIG_PATH, 'utf8'));
  } catch {
    return { claudeBudget: 100, codexBudget: 50 };
  }
}

function writeConfig(data) {
  writeFileSync(CONFIG_PATH, JSON.stringify(data, null, 2), 'utf8');
}

app.use(cors());
app.use(express.json());

// Helper to run a CLI command and return parsed JSON
function runCli(command, timeout = 30000) {
  return new Promise((resolve, reject) => {
    exec(command, { timeout }, (error, stdout, stderr) => {
      if (error) {
        reject(new Error(`Command failed: ${error.message}`));
        return;
      }
      try {
        const data = JSON.parse(stdout);
        resolve(data);
      } catch (parseError) {
        reject(new Error(`Failed to parse output: ${parseError.message}`));
      }
    });
  });
}

// Antigravity usage endpoint
app.get('/api/antigravity', async (req, res) => {
  try {
    const data = await runCli('antigravity-usage --json');
    res.json(data);
  } catch (err) {
    console.error('Antigravity error:', err.message);
    res.status(500).json({ error: err.message, provider: 'antigravity' });
  }
});

// Claude Code usage endpoint (via ccusage)
app.get('/api/claude', async (req, res) => {
  try {
    const data = await runCli('npx ccusage@latest --json', 60000);
    res.json(data);
  } catch (err) {
    console.error('ccusage error:', err.message);
    res.status(500).json({ error: err.message, provider: 'claude' });
  }
});

// Codex usage endpoint (via @ccusage/codex)
app.get('/api/codex', async (req, res) => {
  try {
    const data = await runCli('npx @ccusage/codex@latest --json', 60000);
    res.json(data);
  } catch (err) {
    console.error('codex error:', err.message);
    res.status(500).json({ error: err.message, provider: 'codex' });
  }
});

// Config endpoint — read/write budget settings
app.get('/api/config', (req, res) => {
  res.json(readConfig());
});

app.post('/api/config', (req, res) => {
  try {
    const current = readConfig();
    const updated = {
      claudeBudget: req.body.claudeBudget ?? current.claudeBudget,
      codexBudget: req.body.codexBudget ?? current.codexBudget,
    };
    writeConfig(updated);
    res.json({ ok: true, config: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Unified endpoint - fetch all providers in parallel
app.get('/api/all', async (req, res) => {
  const [agResult, claudeResult, codexResult] = await Promise.allSettled([
    runCli('antigravity-usage --json'),
    runCli('npx ccusage@latest --json', 60000),
    runCli('npx @ccusage/codex@latest --json', 60000),
  ]);

  res.json({
    antigravity: agResult.status === 'fulfilled' ? agResult.value : { error: agResult.reason.message },
    claude: claudeResult.status === 'fulfilled' ? claudeResult.value : { error: claudeResult.reason.message },
    codex: codexResult.status === 'fulfilled' ? codexResult.value : { error: codexResult.reason.message },
    config: readConfig(),
  });
});

app.listen(port, () => {
  console.log(`🚀 Multi-provider usage backend listening at http://localhost:${port}`);
  console.log(`   Endpoints:`);
  console.log(`   GET  /api/antigravity  — Antigravity quota`);
  console.log(`   GET  /api/claude       — Claude Code token usage`);
  console.log(`   GET  /api/codex        — OpenAI Codex token usage`);
  console.log(`   GET  /api/config       — Budget config`);
  console.log(`   POST /api/config       — Save budget config`);
  console.log(`   GET  /api/all          — All providers combined`);
});
