# 📡 TinyML Sensor

> **Edge inference for sensor streams** — Ingest time-series data, detect anomalies in real time. Z-score and rolling-window stats. Built for 2035-style edge ML.

[![Edge ML](https://img.shields.io/badge/Edge-TinyML-0B3D91?style=flat-square)](https://github.com)
[![Architecture](https://img.shields.io/badge/Architecture-Stream%20Inference-61DAFB?style=flat-square)](https://github.com)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Architecture](#-architecture)
- [Quick Start](#-quick-start)
- [API Reference](#-api-reference)
- [Extending](#-extending)

---

## 🌟 Overview

This project implements **edge-style sensor anomaly detection**:

| Feature | Description |
|---------|-------------|
| **Stream Ingestion** | Push data points (timestamp, value) |
| **Rolling Stats** | Mean & std over configurable window |
| **Z-Score Anomaly** | Flag points beyond N standard deviations |
| **Visualization** | Stream plot with anomaly markers |

### Key Features

- **Lightweight** — No heavy ML; statistical rules suitable for edge devices
- **Real-time** — Process as data arrives
- **Configurable** — Window size, z-threshold
- **Extensible** — Swap in TensorFlow.js or ONNX for learned models

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     SENSOR API                                   │
│  • POST /push — Add data point                                   │
│  • POST /batch — Add multiple points                             │
│  • GET /stream — Get stream + anomaly flags                     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     ANOMALY DETECTOR                             │
│  • Rolling mean & std (window size)                             │
│  • Z-score: |x - μ| / σ > threshold → anomaly                  │
│  • Output: { value, timestamp, anomaly, zScore }                │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+

### Install & Run

```bash
cd 05-tinyml-sensor
npm run install:all
npm run backend   # :4009
npm run frontend  # :4010
```

Open **http://localhost:4010**

---

## 📡 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/sensor/push` | Add point (body: `{ timestamp, value }`) |
| `POST` | `/api/sensor/batch` | Add points (body: `{ points: [...] }`) |
| `GET` | `/api/sensor/stream` | Get stream with anomaly flags |
| `POST` | `/api/sensor/simulate` | Generate sample stream |
| `GET` | `/api/sensor/config` | Get/set window, threshold |

---

## ⚙️ Extending

See `ARCHITECTURE.md` for:
- Learned models (TensorFlow.js)
- Multiple sensor types
- Alerting hooks

---

## 📜 License

MIT
