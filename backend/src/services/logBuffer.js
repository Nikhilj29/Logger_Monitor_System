const Log = require('../models/Log');
const metricsService = require('./metricsService');

/**
 * In-memory buffer for incoming logs.
 * Instead of writing each log immediately to Mongo (1 write per log),
 * we collect logs here and flush in batches using insertMany().
 * 
 * Why: MongoDB insertMany() with 1000 docs is ~100x faster than
 * 1000 individual insert() calls because it reduces round-trips,
 * batches the write concern acknowledgment, and uses a single
 * network packet to the MongoDB server.
 */

const FLUSH_INTERVAL_MS = 100; // Flush buffer every 100ms
let logBuffer = [];
let socketEmitter = null; // Will be set after socket init

/**
 * Called once at startup to wire in the socket emitter function.
 * This avoids circular dependency between socket and buffer modules.
 */
const setSocketEmitter = (emitterFn) => {
  socketEmitter = emitterFn;
};

/**
 * Push an incoming log object into the buffer.
 * Does NOT write to Mongo immediately.
 */
const pushLog = (logData) => {
  logBuffer.push({
    level: logData.level,
    service: logData.service,
    message: logData.message,
    timestamp: logData.timestamp ? new Date(logData.timestamp) : new Date(),
  });
};

/**
 * Flush the buffer to MongoDB using insertMany().
 * Called automatically every FLUSH_INTERVAL_MS.
 */
const flushBuffer = async () => {
  if (logBuffer.length === 0) return;

  // Grab current buffer and reset immediately so new logs
  // that arrive during the async write go into a fresh buffer.
  const batch = logBuffer;
  logBuffer = [];

  try {
    const inserted = await Log.insertMany(batch, { ordered: false });
    // ordered: false means if one doc fails validation, others still insert

    // Update in-memory metrics after successful insert
    metricsService.recordBatch(inserted);

    console.log(`[Buffer] Flushed ${inserted.length} logs to MongoDB`);
  } catch (err) {
    console.error('[Buffer] insertMany error:', err.message);
    // On failure, put the batch back so we don't lose logs
    logBuffer = [...batch, ...logBuffer];
  }
};

// Start the automatic flush loop
setInterval(flushBuffer, FLUSH_INTERVAL_MS);

module.exports = { pushLog, flushBuffer, setSocketEmitter };