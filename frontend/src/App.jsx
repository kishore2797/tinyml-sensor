import { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  const [stream, setStream] = useState([]);
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState({ windowSize: 20, zThreshold: 3 });
  const canvasRef = useRef(null);

  const loadStream = async () => {
    const res = await fetch('/api/sensor/stream');
    setStream(await res.json());
  };

  const simulate = async () => {
    setLoading(true);
    try {
      await fetch('/api/sensor/simulate', { method: 'POST' });
      await loadStream();
    } finally {
      setLoading(false);
    }
  };

  const fetchConfig = async () => {
    const res = await fetch('/api/sensor/config');
    setConfig(await res.json());
  };

  useEffect(() => {
    loadStream();
    fetchConfig();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || stream.length < 2) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const padding = { top: 20, right: 20, bottom: 30, left: 50 };

    const values = stream.map((p) => p.value);
    const minV = Math.min(...values);
    const maxV = Math.max(...values);
    const range = maxV - minV || 1;
    const yMin = minV - range * 0.1;
    const yMax = maxV + range * 0.1;

    const xScale = (i) => padding.left + (i / (stream.length - 1)) * (w - padding.left - padding.right);
    const yScale = (v) => h - padding.bottom - ((v - yMin) / (yMax - yMin)) * (h - padding.top - padding.bottom);

    ctx.fillStyle = 'var(--surface)';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'var(--border)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top);
    ctx.lineTo(padding.left, h - padding.bottom);
    ctx.lineTo(w - padding.right, h - padding.bottom);
    ctx.stroke();

    ctx.fillStyle = 'var(--text)';
    ctx.font = '11px DM Sans';
    ctx.fillText(minV.toFixed(1), 2, h - padding.bottom + 4);
    ctx.fillText(maxV.toFixed(1), 2, padding.top + 4);

    ctx.strokeStyle = 'var(--accent)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xScale(0), yScale(stream[0].value));
    stream.forEach((p, i) => {
      if (i > 0) ctx.lineTo(xScale(i), yScale(p.value));
    });
    ctx.stroke();

    stream.forEach((p, i) => {
      if (p.anomaly) {
        ctx.fillStyle = 'var(--anomaly)';
        ctx.beginPath();
        ctx.arc(xScale(i), yScale(p.value), 5, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }, [stream]);

  const anomalies = stream.filter((p) => p.anomaly);

  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <span className="icon">📡</span>
          <div>
            <h1>TinyML Sensor</h1>
            <p>Edge inference · Z-score anomaly · Stream visualization</p>
          </div>
        </div>
        <div className="meta">
          <span>{stream.length} points</span>
          <span>{anomalies.length} anomalies</span>
          <span>window={config.windowSize} σ>{config.zThreshold}</span>
        </div>
      </header>

      <main className="main">
        <div className="controls">
          <button onClick={simulate} disabled={loading}>
            {loading ? 'Simulating...' : 'Simulate Stream'}
          </button>
          <button className="secondary" onClick={loadStream}>
            Refresh
          </button>
        </div>

        <div className="chart-container">
          <canvas ref={canvasRef} className="chart" width={600} height={280} />
        </div>

        {stream.length === 0 && (
          <p className="hint">Click "Simulate Stream" to generate sample sensor data with anomalies.</p>
        )}

        {anomalies.length > 0 && (
          <div className="anomalies">
            <h4>Anomalies ({anomalies.length})</h4>
            <ul>
              {anomalies.slice(-10).reverse().map((p, i) => (
                <li key={i}>
                  <span className="value">{p.value}</span>
                  <span className="z">z={p.zScore}</span>
                  <span className="time">{new Date(p.timestamp).toLocaleTimeString()}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>

      <footer className="footer">
        <span>TinyML Sensor · Edge Inference · 2035</span>
      </footer>
    </div>
  );
}

export default App;
