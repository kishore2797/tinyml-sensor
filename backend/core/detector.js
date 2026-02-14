/**
 * Anomaly Detector — Rolling stats + Z-score
 *
 * Maintains sliding window, computes mean/std, flags anomalies.
 */

export class AnomalyDetector {
  constructor(windowSize = 20, zThreshold = 3) {
    this.windowSize = windowSize;
    this.zThreshold = zThreshold;
    this.window = [];
    this.stream = [];
    this.maxStream = 500;
  }

  push(timestamp, value) {
    const t = typeof timestamp === 'number' ? timestamp : new Date(timestamp).getTime();
    const v = Number(value);
    if (!Number.isFinite(v)) return null;

    let mean = 0;
    let std = 0;
    let zScore = 0;
    let anomaly = false;

    if (this.window.length >= this.windowSize) {
      mean = this.window.reduce((a, x) => a + x, 0) / this.window.length;
      const variance = this.window.reduce((a, x) => a + (x - mean) ** 2, 0) / this.window.length;
      std = Math.sqrt(variance) || 0.001;
      zScore = std > 0 ? Math.abs((v - mean) / std) : 0;
      anomaly = zScore > this.zThreshold;
    }

    this.window.push(v);
    if (this.window.length > this.windowSize) this.window.shift();

    const point = {
      timestamp: t,
      value: v,
      anomaly,
      zScore: Math.round(zScore * 100) / 100,
      mean: this.window.length >= this.windowSize ? Math.round(mean * 100) / 100 : null,
      std: this.window.length >= this.windowSize ? Math.round(std * 100) / 100 : null,
    };

    this.stream.push(point);
    if (this.stream.length > this.maxStream) this.stream.shift();

    return point;
  }

  batch(points) {
    return points.map((p) => this.push(p.timestamp, p.value)).filter(Boolean);
  }

  getStream() {
    return [...this.stream];
  }

  getConfig() {
    return { windowSize: this.windowSize, zThreshold: this.zThreshold };
  }

  setConfig({ windowSize, zThreshold }) {
    if (windowSize != null) this.windowSize = Math.max(5, windowSize);
    if (zThreshold != null) this.zThreshold = Math.max(1, zThreshold);
  }

  reset() {
    this.window = [];
    this.stream = [];
  }
}
