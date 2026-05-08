import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Clock, Zap, AlertCircle, Activity, DollarSign, Cpu, BarChart3 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const API_BASE = 'http://localhost:3001/api';

// Format large numbers with commas
const fmt = (n) => (n || 0).toLocaleString();

// Format USD cost
const fmtCost = (n) => `$${(n || 0).toFixed(2)}`;

// Format token count as K/M
const fmtTokens = (n) => {
  if (!n) return '0';
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
};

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
      {/* Prompt Credits Summary */}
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

      {/* Model Quota Cards */}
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
function ClaudeTab({ data }) {
  if (!data || data.error) {
    return (
      <div className="empty-state">
        <h3>⚠️ Claude Code Data Unavailable</h3>
        <p>{data?.error || 'No Claude Code logs found.'} Install with <code>npm install -g ccusage</code></p>
      </div>
    );
  }

  const daily = data.daily || [];
  const recent = daily.slice(-14).reverse(); // Last 14 days, newest first

  const totalCost = daily.reduce((sum, d) => sum + (d.totalCost || 0), 0);
  const totalTokens = daily.reduce((sum, d) => sum + (d.totalTokens || 0), 0);
  const allModels = [...new Set(daily.flatMap(d => d.modelsUsed || []))];

  return (
    <>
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
          <div className="sub">{allModels.slice(0, 3).join(', ')}{allModels.length > 3 ? '...' : ''}</div>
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
                        {(day.modelsUsed || []).map(m => (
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
function CodexTab({ data }) {
  if (!data || data.error) {
    return (
      <div className="empty-state">
        <h3>⚠️ Codex Data Unavailable</h3>
        <p>{data?.error || 'No Codex logs found.'} Install with <code>npm install -g @openai/codex</code></p>
      </div>
    );
  }

  const daily = data.daily || [];
  const recent = daily.slice(-14).reverse(); // Last 14 days, newest first

  const totalCost = data.totals?.costUSD || daily.reduce((sum, d) => sum + (d.costUSD || 0), 0);
  const totalTokens = data.totals?.totalTokens || daily.reduce((sum, d) => sum + (d.totalTokens || 0), 0);
  const allModels = [...new Set(daily.flatMap(d => Object.keys(d.models || {})))];

  return (
    <>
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
          <div className="sub">{allModels.slice(0, 3).join(', ')}{allModels.length > 3 ? '...' : ''}</div>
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
                        {Object.keys(day.models || {}).map(m => (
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
function OverviewTab({ antigravity, claude, codex }) {
  const agModels = antigravity?.models?.length || 0;
  const agHealthy = antigravity?.models?.filter(m => !m.isExhausted).length || 0;
  
  const claudeDays = claude?.daily?.length || 0;
  const claudeCost = claude?.daily?.reduce((sum, d) => sum + (d.totalCost || 0), 0) || 0;
  const claudeTokens = claude?.daily?.reduce((sum, d) => sum + (d.totalTokens || 0), 0) || 0;

  const codexDays = codex?.daily?.length || 0;
  const codexCost = codex?.totals?.costUSD || codex?.daily?.reduce((sum, d) => sum + (d.costUSD || 0), 0) || 0;
  const codexTokens = codex?.totals?.totalTokens || codex?.daily?.reduce((sum, d) => sum + (d.totalTokens || 0), 0) || 0;

  return (
    <div className="overview-grid">
      {/* Antigravity summary */}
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

      {/* Claude summary */}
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

      {/* Codex summary */}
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

      {/* Connection status */}
      <motion.div className="metric-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={{ gridColumn: '1 / -1' }}>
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
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/all`);
      const data = await res.json();
      setAntigravity(data.antigravity);
      setClaude(data.claude);
      setCodex(data.codex);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, 120000); // Refresh every 2 min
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
            <button className="refresh-btn" onClick={fetchAll} disabled={loading}>
              <RefreshCw size={16} className={loading ? 'loading-spinner' : ''} />
              Refresh
            </button>
          </div>
        </header>

        {/* Tab Navigation */}
        <nav className="tab-nav">
          {tabs.map(tab => (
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

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'overview' && <OverviewTab antigravity={antigravity} claude={claude} codex={codex} />}
            {activeTab === 'antigravity' && <AntigravityTab data={antigravity} />}
            {activeTab === 'claude' && <ClaudeTab data={claude} />}
            {activeTab === 'codex' && <CodexTab data={codex} />}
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
    </>
  );
}
