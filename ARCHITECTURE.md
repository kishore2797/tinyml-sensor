# TinyML Sensor — Architecture

## Design Philosophy

This system implements **edge-style anomaly detection** inspired by:
- **TinyML** — Lightweight inference on device
- **Stream processing** — Real-time stats over sliding windows
- **Statistical ML** — Z-score, IQR, simple rules before heavy models

We use **rolling mean + z-score** for the demo. Suitable for temperature, pressure, vibration, etc.

---

## 1. Rolling Statistics

For window size W and values [v₁, v₂, ..., vₙ]:

- **Mean:** μ = Σvᵢ / W
- **Std:** σ = √(Σ(vᵢ - μ)² / W)

Sliding window: drop oldest, add newest on each push.

---

## 2. Z-Score Anomaly

For new value x:
- z = (x - μ) / σ
- If |z| > threshold (e.g. 3) → anomaly

Threshold 3 ≈ 99.7% of normal distribution.

---

## 3. Stream Schema

```json
{
  "timestamp": "2025-02-14T12:00:00.000Z",
  "value": 42.5,
  "anomaly": false,
  "zScore": 0.2,
  "mean": 41.0,
  "std": 2.1
}
```

---

## 4. Extensibility

### Learned Models
- **TensorFlow.js** — Run small model in browser
- **ONNX Runtime** — LSTM/TCN for sequence anomaly
- **Rule + Model** — Stats for fast path, model for complex cases

### Multiple Sensors
- Separate streams per sensor ID
- Cross-sensor correlation (future)
