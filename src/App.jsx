import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Clock, Zap, User, AlertCircle, CheckCircle2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const App = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/usage');
      if (!response.ok) throw new Error('Failed to fetch data');
      const json = await response.json();
      setData(json);
      setError(null);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 60000); // Auto refresh every minute
    return () => clearInterval(interval);
  }, []);

  if (loading && !data) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', flexDirection: 'column', gap: '20px' }}>
        <RefreshCw className="loading-spinner" size={48} color="#8a2be2" />
        <p style={{ color: '#a0a0a0' }}>Fetching your Antigravity usage...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <header className="header">
        <div className="title-group">
          <h1>Antigravity Usage</h1>
          <p>Real-time quota monitoring for {data?.email || 'your account'}</p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <span style={{ color: '#a0a0a0', fontSize: '0.875rem' }}>
            Last updated: {lastUpdated.toLocaleTimeString()}
          </span>
          <button className="refresh-btn" onClick={fetchData} disabled={loading}>
            <RefreshCw size={18} className={loading ? 'loading-spinner' : ''} />
            Refresh
          </button>
        </div>
      </header>

      {error && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ background: 'rgba(255, 0, 0, 0.1)', border: '1px solid rgba(255, 0, 0, 0.2)', padding: '16px', borderRadius: '12px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}
        >
          <AlertCircle color="#ff4444" />
          <span>Error: {error}. Make sure the backend server is running.</span>
        </motion.div>
      )}

      <div className="stats-grid">
        {/* Prompt Credits Summary */}
        {data?.promptCredits && (
          <motion.div 
            className="card credits-card"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="credits-info">
              <h2>Prompt Credits</h2>
              <p style={{ color: '#a0a0a0', margin: '4px 0 0' }}>Monthly usage across all models</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>
                {data.promptCredits.available.toLocaleString()}
                <span style={{ fontSize: '1rem', color: '#a0a0a0', fontWeight: 400, marginLeft: '8px' }}>
                  / {data.promptCredits.monthly.toLocaleString()}
                </span>
              </div>
              <div style={{ width: '200px', marginTop: '12px' }}>
                <div className="progress-container">
                  <div 
                    className="progress-bar" 
                    style={{ width: `${data.promptCredits.remainingPercentage * 100}%` }}
                  />
                </div>
                <div className="quota-labels">
                  <span>{Math.round(data.promptCredits.remainingPercentage * 100)}% remaining</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Model Usage Cards */}
        <AnimatePresence mode="popLayout">
          {data?.models.map((model, index) => (
            <motion.div 
              key={model.modelId}
              className="card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              layout
            >
              <div className="card-header">
                <div className="model-info">
                  <h3>{model.label}</h3>
                  <span className="model-id">{model.modelId}</span>
                </div>
                <div className={`badge ${model.isExhausted ? 'exhausted' : 'active'}`} 
                     style={{ background: model.isExhausted ? 'rgba(255,0,0,0.1)' : 'rgba(0,255,0,0.05)', color: model.isExhausted ? '#ff4444' : '#44ff44' }}>
                  {model.isExhausted ? 'Exhausted' : 'Healthy'}
                </div>
              </div>

              <div className="quota-section">
                <div className="progress-container">
                  <motion.div 
                    className="progress-bar"
                    initial={{ width: 0 }}
                    animate={{ width: `${(model.remainingPercentage || 0) * 100}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </div>
                <div className="quota-labels">
                  <span>Usage Status</span>
                  <span style={{ fontWeight: 600 }}>{Math.round((model.remainingPercentage || 0) * 100)}%</span>
                </div>
              </div>

              <div className="reset-timer">
                <Clock size={14} />
                <span>Resets {formatDistanceToNow(new Date(model.resetTime), { addSuffix: true })}</span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <footer style={{ marginTop: '60px', textAlign: 'center', color: '#666', fontSize: '0.875rem' }}>
        <p>Built with ❤️ for Antigravity Users</p>
      </footer>
    </div>
  );
};

export default App;
