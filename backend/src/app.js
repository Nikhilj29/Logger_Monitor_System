const express = require('express');
const cors = require('cors');
const logRoutes = require('./routes/logRoutes');

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
}));

app.use(express.json({ limit: '10mb' }));

app.use('/api/logs', logRoutes);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

module.exports = app;