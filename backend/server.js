import express from 'express';
import cors from 'cors';
import sensorRoutes from './routes/sensor.js';

const app = express();
const PORT = process.env.PORT || 4009;

app.use(cors());
app.use(express.json());

app.use('/api/sensor', sensorRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'TinyML Sensor API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`📡 TinyML Sensor API at http://localhost:${PORT}`);
});
