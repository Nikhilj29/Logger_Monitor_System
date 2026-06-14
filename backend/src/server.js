require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const { initSocket } = require('./socket/socketManager');
const metricsService = require('./services/metricsService');
const Log = require('./models/Log');

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();

  // Sync in-memory metrics from DB on startup
  // so /api/logs/stats is accurate after a server restart
  await metricsService.syncFromDB(Log);

  const server = http.createServer(app);
  initSocket(server);

  server.listen(PORT, () => {
    console.log(`[Server] Running on port ${PORT}`);
  });
};

start();