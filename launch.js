#!/usr/bin/env node
import { spawn, spawnSync } from 'child_process';
import { platform } from 'os';
import { existsSync } from 'fs';

const isWin = platform() === 'win32';
const isMac = platform() === 'darwin';
const DASHBOARD_URL = 'http://localhost:5173';

// ANSI colours
const c = {
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
  green:  '\x1b[32m',
  yellow: '\x1b[33m',
  cyan:   '\x1b[36m',
  red:    '\x1b[31m',
  dim:    '\x1b[2m',
};

const ok   = (msg) => console.log(`  ${c.green}✓${c.reset}  ${msg}`);
const info = (msg) => console.log(`  ${c.cyan}→${c.reset}  ${msg}`);
const warn = (msg) => console.log(`  ${c.yellow}!${c.reset}  ${msg}`);
const err  = (msg) => console.log(`  ${c.red}✕${c.reset}  ${msg}`);

console.log(`
${c.bold}╔════════════════════════════════════════╗
║       AI Usage Dashboard Launcher      ║
╚════════════════════════════════════════╝${c.reset}
`);

// ── Step 1: install deps if missing ──────────────────────────
if (!existsSync('node_modules')) {
  info('First run detected — installing dependencies (this may take a minute)...');
  const result = spawnSync('npm', ['install'], { stdio: 'inherit', shell: true });
  if (result.status !== 0) {
    err('Dependency install failed. Please run:  npm install');
    process.exit(1);
  }
  ok('Dependencies installed\n');
}

// ── Step 2: start backend ─────────────────────────────────────
info('Starting backend server (port 3001)...');

const backend = spawn('node', ['server.js'], {
  shell: isWin,
  stdio: ['ignore', 'pipe', 'pipe'],
});

backend.stdout.on('data', (chunk) => {
  chunk.toString().split('\n').filter(Boolean).forEach((line) => {
    ok(`Server  ${c.dim}${line.replace(/\x1b\[[0-9;]*m/g, '')}${c.reset}`);
  });
});

backend.stderr.on('data', (chunk) => {
  chunk.toString().split('\n').filter(Boolean).forEach((line) => {
    warn(`Server  ${line}`);
  });
});

backend.on('exit', (code) => {
  if (code !== 0 && code !== null) err(`Backend stopped (exit ${code})`);
});

// ── Step 3: start frontend ────────────────────────────────────
info('Starting frontend dev server (port 5173)...\n');

const frontend = spawn('npm', ['run', 'dev'], {
  shell: true,
  stdio: ['ignore', 'pipe', 'pipe'],
});

let browserOpened = false;

frontend.stdout.on('data', (chunk) => {
  const text = chunk.toString();
  text.split('\n').filter(Boolean).forEach((line) => {
    // Vite prints the local URL when ready — use that as our signal
    if (line.includes('localhost:5173') || line.includes('Local:')) {
      if (!browserOpened) {
        browserOpened = true;
        openBrowser();
      }
    }
    // Show non-spam Vite output
    const clean = line.replace(/\x1b\[[0-9;]*m/g, '').trim();
    if (clean && !clean.startsWith('VITE') && !clean.startsWith('>')) {
      console.log(`  ${c.dim}${clean}${c.reset}`);
    }
  });
});

frontend.stderr.on('data', (chunk) => {
  chunk.toString().split('\n').filter(Boolean).forEach((line) => {
    warn(`Vite  ${line}`);
  });
});

frontend.on('exit', (code) => {
  if (code !== 0 && code !== null) err(`Frontend stopped (exit ${code})`);
});

// ── Step 4: open browser ──────────────────────────────────────
function openBrowser() {
  console.log(`
${c.bold}${c.green}  ✓ Dashboard is ready!${c.reset}
  ${c.cyan}${DASHBOARD_URL}${c.reset}

  Opening in your browser...
  Press ${c.bold}Ctrl+C${c.reset} to stop the dashboard.
`);

  try {
    if (isWin) {
      spawn('cmd', ['/c', 'start', DASHBOARD_URL], { shell: true, stdio: 'ignore', detached: true });
    } else if (isMac) {
      spawn('open', [DASHBOARD_URL], { stdio: 'ignore', detached: true });
    } else {
      spawn('xdg-open', [DASHBOARD_URL], { stdio: 'ignore', detached: true });
    }
  } catch {
    info(`Could not open browser automatically. Visit: ${DASHBOARD_URL}`);
  }
}

// ── Cleanup on Ctrl+C ─────────────────────────────────────────
const shutdown = () => {
  console.log(`\n  Shutting down dashboard...\n`);
  try { backend.kill(); }  catch { /* already gone */ }
  try { frontend.kill(); } catch { /* already gone */ }
  process.exit(0);
};

process.on('SIGINT',  shutdown);
process.on('SIGTERM', shutdown);
