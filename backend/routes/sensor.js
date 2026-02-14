import { Router } from 'express';
import { AnomalyDetector } from '../core/detector.js';

const router = Router();
const detector = new AnomalyDetector(20, 3);

function generateSampleStream() {
  const points = [];
  const now = Date.now();
  let base = 50;
  for (let i = 0; i < 80; i++) {
    const t = now - (80 - i) * 1000;
    let v = base + (Math.random() - 0.5) * 4;
    if (i === 35 || i === 55) v = base + 15 + Math.random() * 5; // anomalies
    if (i === 45) v = base - 12 - Math.random() * 5;
    points.push({ timestamp: t, value: Math.round(v * 10) / 10 });
  }
  return points;
}

router.post('/push', (req, res) => {
  const { timestamp, value } = req.body;
  const point = detector.push(timestamp ?? Date.now(), value);
  res.json(point);
});

router.post('/batch', (req, res) => {
  const { points } = req.body;
  if (!Array.isArray(points)) {
    return res.status(400).json({ error: 'points array required' });
  }
  const results = detector.batch(points);
  res.json({ count: results.length, points: results });
});

router.get('/stream', (req, res) => {
  res.json(detector.getStream());
});

router.post('/simulate', (req, res) => {
  detector.reset();
  const points = generateSampleStream();
  const results = detector.batch(points);
  res.json({ count: results.length, points: results });
});

router.get('/config', (req, res) => {
  res.json(detector.getConfig());
});

router.post('/config', (req, res) => {
  detector.setConfig(req.body);
  res.json(detector.getConfig());
});

router.post('/reset', (req, res) => {
  detector.reset();
  res.json({ ok: true });
});

export default router;
