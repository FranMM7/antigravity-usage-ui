import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Clock, Zap, AlertCircle, Activity, DollarSign, Cpu, BarChart3, Settings } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const API_BASE = 'http://localhost:3001/api';

const fmt = (n) => (n || 0).toLocaleString();
const fmtCost = (n) => `$${(n || 0).toFixed(2)}`;
const fmtTokens = (n) => {
  if (!n) return '0';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
};

function currentYearMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

// ─── Budget Modal ─────────────────────────────────────────────
function BudgetModal({ config, onSave, onClose }) {
  const [claudeBudget, setClaudeBudget] = useState(config.claudeBudget);
  const [codexBudget, setCodexBudget] = useState(config.codexBudget);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claudeBudget: Number(claudeBudget),
          codexBudget: Number(codexBudget),
        }),
      });
      const data = await res.json();
      if (data.ok) onSave(data.config);
    } finally {
      setSaving(false);
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <motion.div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.15 }}
      >
        <h3>Monthly Budget Settings</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 6 }}>
          Set your monthly spend limits to track remaining budget
        </p>
        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <label className="budget-field">
            <span>Claude Code Budget (USD/month)</span>
            <input
              type="number"
              min="0"
              step="10"
              value={claudeBudget}
              onChange={(e) => setClaudeBudget(e.target.value)}
            />
          </label>
          <label className="budget-field">
            <span>Codex Budget (USD/month)</span>
            <input
              type="number"
              min="0"
              step="10"
              value={codexBudget}
              onChange={(e) => setCodexBudget(e.target.value)}
            />
          </label>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 24, justifyContent: 'flex-end' }}>
          <button className="refresh-btn" onClick={onClose}>Cancel</button>
          <button
            className="refresh-btn"
            style={{ background: 'var(--claude-gradient)', color: '#fff' }}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Antigravity Tab ──────────────────────────────────────────
function AntigravityTab({ data }) {
  if (!data || data.error) {
    return (
      <div className="empty-state">
        <h3>⚠️ Antigravity Unavailable</h3>
        <p>{data?.error || 'Could not connect. Make sure your IDE is open or run'} <code>antigravity-usage login</code></p>
      </div>
    );
  }

  return (
    <>
      {data.promptCredits && (
        <motion.div className="card antigravity summary-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="summary-left">
            <h2>Prompt Credits</h2>
            <p>Monthly quota for {data.email || 'your account'} · via {data.method || 'auto'}</p>
          </div>
          <div className="summary-right">
            <div className="summary-number">
              {fmt(data.promptCredits.available)}
              <span className="summary-sub"> / {fmt(data.promptCredits.monthly)}</span>
            </div>
            <div style={{ width: 200, marginTop: 10 }}>
              <div className="progress-container">
                <motion.div
                  className="progress-bar antigravity"
                  initial={{ width: 0 }}
                  animate={{ width: `${data.promptCredits.remainingPercentage * 100}%` }}
                  transition={{ duration: 1 }}
                />
              </div>
              <div className="quota-labels">
                <span>{Math.round(data.promptCredits.remainingPercentage * 100)}% remaining</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      <div className="stats-grid" style={{ marginTop: 24 }}>
        <AnimatePresence mode="popLayout">
          {data.models?.map((model, i) => (
            <motion.div
              key={model.modelId}
              className="card antigravity"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              layout
            >
              <div className="card-header">
                <div className="model-info">
                  <h3>{model.label}</h3>
                  <span className="model-id">{model.modelId}</span>
                </div>
                <span className={`status-badge ${model.isExhausted ? 'exhausted' : (model.remainingPercentage != null && model.remainingPercentage < 0.2) ? 'warning' : 'healthy'}`}>
                  {model.isExhausted ? '✕ Exhausted' : (model.remainingPercentage != null && model.remainingPercentage < 0.2) ? '⚠ Low' : '✓ Healthy'}
                </span>
              </div>

              <div className="quota-section">
                <div className="progress-container">
                  <motion.div
                    className="progress-bar antigravity"
                    initial={{ width: 0 }}
                    animate={{ width: `${(model.remainingPercentage || 0) * 100}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                  />
                </div>
                <div className="quota-labels">
                  <span>Remaining</span>
                  <span className="value">{Math.round((model.remainingPercentage || 0) * 100)}%</span>
                </div>
              </div>

              {model.resetTime && (
                <div className="reset-timer">
                  <Clock size={13} />
                  <span>Resets {formatDistanceToNow(new Date(model.resetTime), { addSuffix: true })}</span>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}

// ─── Claude Tab ───────────────────────────────────────────────
function ClaudeTab({ data, budget }) {
  if (!data || data.error) {
    return (
      <div className="empty-state">
        <h3>⚠️ Claude Code Data Unavailable</h3>
        <p>{data?.error || 'No Claude Code logs found.'} Install with <code>npm install -g ccusage</code></p>
      </div>
    );
  }

  const daily = data.daily || [];
  const recent = daily.slice(-14).reverse();

  const totalCost = daily.reduce((sum, d) => sum + (d.totalCost || 0), 0);
  const totalTokens = daily.reduce((sum, d) => sum + (d.totalTokens || 0), 0);
  const allModels = [...new Set(daily.flatMap((d) => d.modelsUsed || []))];

  const ym = currentYearMonth();
  const now = new Date();
  const thisMonthDays = daily.filter((d) => d.date?.startsWith(ym));
  const thisMonthSpend = thisMonthDays.reduce((sum, d) => sum + (d.totalCost || 0), 0);
  const monthlyBudget = budget || 100;
  const remainingBudget = Math.max(0, monthlyBudget - thisMonthSpend);
  const spentPct = Math.min(1, thisMonthSpend / monthlyBudget);
  const isOverBudget = thisMonthSpend > monthlyBudget;

  return (
    <>
      {/* Monthly Budget Card — mirrors Antigravity prompt credits */}
      <motion.div
        className="card claude summary-card"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: 24 }}
      >
        <div className="summary-left">
          <h2>Monthly Budget</h2>
          <p>
            {now.toLocaleString('default', { month: 'long', year: 'numeric' })}
            {isOverBudget && <span style={{ color: '#ef4444', marginLeft: 8 }}>· Over budget</span>}
          </p>
        </div>
        <div className="summary-right">
          <div className="summary-number" style={isOverBudget ? { color: '#ef4444' } : {}}>
            {fmtCost(remainingBudget)}
            <span className="summary-sub"> remaining of {fmtCost(monthlyBudget)}</span>
          </div>
          <div style={{ width: 200, marginTop: 10 }}>
            <div className="progress-container">
              <motion.div
                className="progress-bar claude"
                initial={{ width: 0 }}
                animate={{ width: `${spentPct * 100}%` }}
                transition={{ duration: 1 }}
                style={isOverBudget ? { background: '#ef4444' } : {}}
              />
            </div>
            <div className="quota-labels">
              <span>{fmtCost(thisMonthSpend)} spent this month</span>
              <span>{Math.round(spentPct * 100)}%</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Summary metrics */}
      <div className="overview-grid" style={{ marginBottom: 24 }}>
        <motion.div className="metric-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}>
          <div className="label">Total Spend</div>
          <div className="value" style={{ color: '#f59e0b' }}>{fmtCost(totalCost)}</div>
          <div className="sub">Across {daily.length} days tracked</div>
        </motion.div>
        <motion.div className="metric-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <div className="label">Total Tokens</div>
          <div className="value">{fmtTokens(totalTokens)}</div>
          <div className="sub">Input + Output + Cache</div>
        </motion.div>
        <motion.div className="metric-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="label">Models Used</div>
          <div className="value">{allModels.length}</div>
          <div className="sub">{allModels.slice(0, 3).join(', ')}{allModels.length > 3 ? '…' : ''}</div>
        </motion.div>
      </div>

      {/* Daily breakdown table */}
      <motion.div
        className="card claude"
        style={{ gridColumn: '1 / -1' }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <h3 style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <BarChart3 size={18} />
          Daily Token Usage (Last 14 days)
        </h3>
        {recent.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 20 }}>No usage data yet</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="daily-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Input</th>
                  <th>Output</th>
                  <th>Cache Read</th>
                  <th>Total</th>
                  <th>Cost</th>
                  <th>Models</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((day) => (
                  <tr key={day.date}>
                    <td style={{ fontWeight: 600 }}>{day.date}</td>
                    <td>{fmtTokens(day.inputTokens)}</td>
                    <td>{fmtTokens(day.outputTokens)}</td>
                    <td>{fmtTokens(day.cacheReadTokens)}</td>
                    <td style={{ fontWeight: 600 }}>{fmtTokens(day.totalTokens)}</td>
                    <td className="cost">{fmtCost(day.totalCost)}</td>
                    <td>
                      <div className="models-cell">
                        {(day.modelsUsed || []).map((m) => (
                          <span key={m} className="model-tag">{m.replace('claude-', '').replace(/-\d+$/, '')}</span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </>
  );
}

// ─── Codex Tab ────────────────────────────────────────────────
function CodexTab({ data, budget }) {
  if (!data || data.error) {
    return (
      <div className="empty-state">
        <h3>⚠️ Codex Data Unavailable</h3>
        <p>{data?.error || 'No Codex logs found.'} Install with <code>npm install -g @openai/codex</code></p>
      </div>
    );
  }

  const daily = data.daily || [];
  const recent = daily.slice(-14).reverse();

  const totalCost = data.totals?.costUSD || daily.reduce((sum, d) => sum + (d.costUSD || 0), 0);
  const totalTokens = data.totals?.totalTokens || daily.reduce((sum, d) => sum + (d.totalTokens || 0), 0);
  const allModels = [...new Set(daily.flatMap((d) => Object.keys(d.models || {})))];

  const ym = currentYearMonth();
  const now = new Date();
  const thisMonthDays = daily.filter((d) => d.date?.startsWith(ym));
  const thisMonthSpend = thisMonthDays.reduce((sum, d) => sum + (d.costUSD || 0), 0);
  const monthlyBudget = budget || 50;
  const remainingBudget = Math.max(0, monthlyBudget - thisMonthSpend);
  const spentPct = Math.min(1, thisMonthSpend / monthlyBudget);
  const isOverBudget = thisMonthSpend > monthlyBudget;

  return (
    <>
      {/* Monthly Budget Card */}
      <motion.div
        className="card codex summary-card"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: 24 }}
      >
        <div className="summary-left">
          <h2>Monthly Budget</h2>
          <p>
            {now.toLocaleString('default', { month: 'long', year: 'numeric' })}
            {isOverBudget && <span style={{ color: '#ef4444', marginLeft: 8 }}>· Over budget</span>}
          </p>
        </div>
        <div className="summary-right">
          <div className="summary-number" style={isOverBudget ? { color: '#ef4444' } : {}}>
            {fmtCost(remainingBudget)}
            <span className="summary-sub"> remaining of {fmtCost(monthlyBudget)}</span>
          </div>
          <div style={{ width: 200, marginTop: 10 }}>
            <div className="progress-container">
              <motion.div
                className="progress-bar codex"
                initial={{ width: 0 }}
                animate={{ width: `${spentPct * 100}%` }}
                transition={{ duration: 1 }}
                style={isOverBudget ? { background: '#ef4444' } : {}}
              />
            </div>
            <div className="quota-labels">
              <span>{fmtCost(thisMonthSpend)} spent this month</span>
              <span>{Math.round(spentPct * 100)}%</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Summary metrics */}
      <div className="overview-grid" style={{ marginBottom: 24 }}>
        <motion.div className="metric-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}>
          <div className="label">Total Spend</div>
          <div className="value" style={{ color: '#10b981' }}>{fmtCost(totalCost)}</div>
          <div className="sub">Across {daily.length} days tracked</div>
        </motion.div>
        <motion.div className="metric-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <div className="label">Total Tokens</div>
          <div className="value">{fmtTokens(totalTokens)}</div>
          <div className="sub">Input + Output + Cache</div>
        </motion.div>
        <motion.div className="metric-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="label">Models Used</div>
          <div className="value">{allModels.length}</div>
          <div className="sub">{allModels.slice(0, 3).join(', ')}{allModels.length > 3 ? '…' : ''}</div>
        </motion.div>
      </div>

      {/* Daily breakdown table */}
      <motion.div
        className="card codex"
        style={{ gridColumn: '1 / -1' }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <h3 style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          <BarChart3 size={18} />
          Daily Token Usage (Last 14 days)
        </h3>
        {recent.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 20 }}>No usage data yet</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="daily-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Input</th>
                  <th>Output</th>
                  <th>Cache Hit</th>
                  <th>Total</th>
                  <th>Cost</th>
                  <th>Models</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((day) => (
                  <tr key={day.date}>
                    <td style={{ fontWeight: 600 }}>{day.date}</td>
                    <td>{fmtTokens(day.inputTokens)}</td>
                    <td>{fmtTokens(day.outputTokens)}</td>
                    <td>{fmtTokens(day.cachedInputTokens)}</td>
                    <td style={{ fontWeight: 600 }}>{fmtTokens(day.totalTokens)}</td>
                    <td className="cost codex">{fmtCost(day.costUSD)}</td>
                    <td>
                      <div className="models-cell">
                        {Object.keys(day.models || {}).map((m) => (
                          <span key={m} className="model-tag codex">{m}</span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </>
  );
}

// ─── Overview Tab ─────────────────────────────────────────────
function OverviewTab({ antigravity, claude, codex, config }) {
  const agModels = antigravity?.models?.length || 0;
  const agHealthy = antigravity?.models?.filter((m) => !m.isExhausted).length || 0;

  const claudeDays = claude?.daily?.length || 0;
  const claudeCost = claude?.daily?.reduce((sum, d) => sum + (d.totalCost || 0), 0) || 0;
  const claudeTokens = claude?.daily?.reduce((sum, d) => sum + (d.totalTokens || 0), 0) || 0;

  const codexDays = codex?.daily?.length || 0;
  const codexCost = codex?.totals?.costUSD || codex?.daily?.reduce((sum, d) => sum + (d.costUSD || 0), 0) || 0;
  const codexTokens = codex?.totals?.totalTokens || codex?.daily?.reduce((sum, d) => sum + (d.totalTokens || 0), 0) || 0;

  const ym = currentYearMonth();
  const claudeMonthDays = claude?.daily?.filter((d) => d.date?.startsWith(ym)) || [];
  const claudeMonthSpend = claudeMonthDays.reduce((sum, d) => sum + (d.totalCost || 0), 0);
  const codexMonthDays = codex?.daily?.filter((d) => d.date?.startsWith(ym)) || [];
  const codexMonthSpend = codexMonthDays.reduce((sum, d) => sum + (d.costUSD || 0), 0);
  const combinedMonthSpend = claudeMonthSpend + codexMonthSpend;
  const combinedBudget = (config?.claudeBudget || 100) + (config?.codexBudget || 50);
  const combinedPct = Math.min(1, combinedMonthSpend / combinedBudget);
  const isOverCombined = combinedMonthSpend > combinedBudget;

  return (
    <div className="overview-grid">
      {/* Antigravity */}
      <motion.div className="metric-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="label">🔮 Antigravity Models</div>
        <div className="value" style={{ background: 'var(--antigravity-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          {agHealthy}/{agModels}
        </div>
        <div className="sub">Healthy models available</div>
      </motion.div>

      <motion.div className="metric-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <div className="label">🔮 Prompt Credits</div>
        <div className="value" style={{ background: 'var(--antigravity-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          {antigravity?.promptCredits ? fmt(antigravity.promptCredits.available) : 'N/A'}
        </div>
        <div className="sub">{antigravity?.promptCredits ? `of ${fmt(antigravity.promptCredits.monthly)} monthly` : 'Unavailable'}</div>
      </motion.div>

      {/* Claude */}
      <motion.div className="metric-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="label">🤖 Claude Total Spend</div>
        <div className="value" style={{ color: '#f59e0b' }}>{fmtCost(claudeCost)}</div>
        <div className="sub">{claudeDays} days of usage tracked</div>
      </motion.div>

      <motion.div className="metric-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <div className="label">🤖 Claude Total Tokens</div>
        <div className="value" style={{ color: '#f59e0b' }}>{fmtTokens(claudeTokens)}</div>
        <div className="sub">Input + Output + Cache</div>
      </motion.div>

      {/* Codex */}
      <motion.div className="metric-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="label">⚡ Codex Total Spend</div>
        <div className="value" style={{ color: '#10b981' }}>{fmtCost(codexCost)}</div>
        <div className="sub">{codexDays} days of usage tracked</div>
      </motion.div>

      <motion.div className="metric-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
        <div className="label">⚡ Codex Total Tokens</div>
        <div className="value" style={{ color: '#10b981' }}>{fmtTokens(codexTokens)}</div>
        <div className="sub">Input + Output + Cache</div>
      </motion.div>

      {/* Combined this-month spend */}
      <motion.div className="metric-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <div className="label">📅 This Month (Combined)</div>
        <div className="value" style={{ color: isOverCombined ? '#ef4444' : '#a78bfa' }}>
          {fmtCost(combinedMonthSpend)}
        </div>
        <div className="sub">of {fmtCost(combinedBudget)} total budget</div>
        <div style={{ marginTop: 12 }}>
          <div className="progress-container">
            <motion.div
              className="progress-bar"
              style={{ background: isOverCombined ? '#ef4444' : 'linear-gradient(135deg, #f59e0b 0%, #10b981 100%)', width: `${combinedPct * 100}%` }}
              initial={{ width: 0 }}
              animate={{ width: `${combinedPct * 100}%` }}
              transition={{ duration: 1 }}
            />
          </div>
          <div className="quota-labels" style={{ marginTop: 4 }}>
            <span>{Math.round(combinedPct * 100)}% used</span>
            <span>{fmtCost(Math.max(0, combinedBudget - combinedMonthSpend))} left</span>
          </div>
        </div>
      </motion.div>

      {/* Provider Status */}
      <motion.div className="metric-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} style={{ gridColumn: '1 / -1' }}>
        <div className="label" style={{ marginBottom: 12 }}>Provider Status</div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <span className={`status-badge ${antigravity && !antigravity.error ? 'healthy' : 'error'}`}>
            {antigravity && !antigravity.error ? '✓' : '✕'} Antigravity
          </span>
          <span className={`status-badge ${claude && !claude.error ? 'healthy' : 'error'}`}>
            {claude && !claude.error ? '✓' : '✕'} Claude Code (ccusage)
          </span>
          <span className={`status-badge ${codex && !codex.error ? 'healthy' : 'error'}`}>
            {codex && !codex.error ? '✓' : '✕'} OpenAI Codex (@ccusage/codex)
          </span>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────
export default function App() {
  const [antigravity, setAntigravity] = useState(null);
  const [claude, setClaude] = useState(null);
  const [codex, setCodex] = useState(null);
  const [config, setConfig] = useState({ claudeBudget: 100, codexBudget: 50 });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [showBudgetModal, setShowBudgetModal] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/all`);
      const data = await res.json();
      setAntigravity(data.antigravity);
      setClaude(data.claude);
      setCodex(data.codex);
      setConfig(data.config || { claudeBudget: 100, codexBudget: 50 });
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 120000);
    return () => clearInterval(interval);
  }, []);

  if (loading && !antigravity && !claude) {
    return (
      <div className="loading-screen">
        <RefreshCw className="loading-spinner" size={48} color="#8a2be2" />
        <p>Fetching usage data from all providers...</p>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <Activity size={16} /> },
    { id: 'antigravity', label: 'Antigravity', icon: <Zap size={16} /> },
    { id: 'claude', label: 'Claude Code', icon: <Cpu size={16} /> },
    { id: 'codex', label: 'Codex', icon: <DollarSign size={16} /> },
  ];

  return (
    <>
      <div className="bg-gradient" />
      <div className="dashboard-container">
        <header className="header">
          <div className="title-group">
            <h1>AI Usage Dashboard</h1>
            <p>Unified monitoring for all your AI coding agents</p>
          </div>
          <div className="header-actions">
            {lastUpdated && (
              <span className="last-updated">
                Updated {lastUpdated.toLocaleTimeString()}
              </span>
            )}
            <button className="refresh-btn" onClick={() => setShowBudgetModal(true)}>
              <Settings size={16} />
              Budget
            </button>
            <button className="refresh-btn" onClick={fetchAll} disabled={loading}>
              <RefreshCw size={16} className={loading ? 'loading-spinner' : ''} />
              Refresh
            </button>
          </div>
        </header>

        <nav className="tab-nav">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              data-tab={tab.id}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'overview' && <OverviewTab antigravity={antigravity} claude={claude} codex={codex} config={config} />}
            {activeTab === 'antigravity' && <AntigravityTab data={antigravity} />}
            {activeTab === 'claude' && <ClaudeTab data={claude} budget={config.claudeBudget} />}
            {activeTab === 'codex' && <CodexTab data={codex} budget={config.codexBudget} />}
          </motion.div>
        </AnimatePresence>

        <footer className="footer">
          <p>
            Powered by{' '}
            <a href="https://github.com/skainguyen1412/antigravity-usage" target="_blank" rel="noreferrer">antigravity-usage</a>
            {' · '}
            <a href="https://github.com/ryoppippi/ccusage" target="_blank" rel="noreferrer">ccusage</a>
            {' · '}
            <a href="https://github.com/ryoppippi/ccusage/tree/main/packages/codex" target="_blank" rel="noreferrer">@ccusage/codex</a>
            {' · '}
            Inspired by <a href="https://github.com/ryoppippi/ccusage" target="_blank" rel="noreferrer">ryoppippi</a>
          </p>
        </footer>
      </div>

      {showBudgetModal && (
        <BudgetModal
          config={config}
          onSave={(updated) => setConfig(updated)}
          onClose={() => setShowBudgetModal(false)}
        />
      )}
    </>
  );
}
