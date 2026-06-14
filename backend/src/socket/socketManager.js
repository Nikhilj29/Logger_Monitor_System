const { Server } = require('socket.io');
const Log = require('../models/Log');

/**
 * WHY we changed socket strategy:
 * 
 * Before: io.emit("new-log", log) after EVERY single log save.
 * At 1000 logs/sec that is 1000 socket events/sec to EVERY connected client.
 * Each client's browser would re-render 1000 times per second — completely unusable.
 * 
 * After: Every 500ms we fetch the latest 10 logs and emit ONCE.
 * At 1000 logs/sec this is 2 socket events/sec regardless of log volume.
 * The UI updates smoothly at ~2fps for the live feed.
 */

const EMIT_INTERVAL_MS = 500;

let io = null;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    socket.on('disconnect', () => {
      console.log(`[Socket] Client disconnected: ${socket.id}`);
    });
  });

  // Emit latest 10 logs every 500ms — regardless of how many logs came in
  setInterval(async () => {
    if (io.engine.clientsCount === 0) return; // Skip if no clients connected

    try {
      const latestLogs = await Log.find()
        .sort({ timestamp: -1 })
        .limit(50)
        .lean(); // .lean() returns plain JS objects, faster than Mongoose docs

      io.emit('latest-logs', latestLogs);
    } catch (err) {
      console.error('[Socket] Emit error:', err.message);
    }
  }, EMIT_INTERVAL_MS);

  return io;
};

const getIO = () => io;

module.exports = { initSocket, getIO };