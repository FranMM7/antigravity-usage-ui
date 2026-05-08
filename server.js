import express from 'express';
import { exec } from 'child_process';
import cors from 'cors';

const app = express();
const port = 3001;

app.use(cors());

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

// Unified endpoint - fetch all providers at once
app.get('/api/all', async (req, res) => {
  const results = {};

  // Antigravity
  try {
    results.antigravity = await runCli('antigravity-usage --json');
  } catch (err) {
    results.antigravity = { error: err.message };
  }

  // Claude Code
  try {
    results.claude = await runCli('npx ccusage@latest --json', 60000);
  } catch (err) {
    results.claude = { error: err.message };
  }

  // Codex
  try {
    results.codex = await runCli('npx @ccusage/codex@latest --json', 60000);
  } catch (err) {
    results.codex = { error: err.message };
  }

  res.json(results);
});

app.listen(port, () => {
  console.log(`🚀 Multi-provider usage backend listening at http://localhost:${port}`);
  console.log(`   Endpoints:`);
  console.log(`   GET /api/antigravity  — Antigravity quota`);
  console.log(`   GET /api/claude       — Claude Code token usage`);
  console.log(`   GET /api/codex        — OpenAI Codex token usage`);
  console.log(`   GET /api/all          — All providers combined`);
});
