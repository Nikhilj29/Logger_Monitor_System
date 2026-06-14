/**
 * In-memory metrics tracker.
 * 
 * Why in-memory instead of querying Mongo every time?
 * Querying Mongo for counts on every /api/logs/stats request
 * under high throughput causes unnecessary DB load.
 * Instead we maintain counters in memory, updated after each batch insert.
 * 
 * Trade-off: if the server restarts, counters reset.
 * For production you'd persist this to Redis or a time-series DB.
 */

const metrics = {
  totalLogs: 0,
  infoCount: 0,
  warnCount: 0,
  errorCount: 0,
  debugCount: 0,
  logsPerSecond: 0,
  _recentTimestamps: [], // sliding window for logsPerSecond calculation
};

/**
 * Called after each successful batch insert.
 * Updates all counters from the inserted documents.
 */
const recordBatch = (insertedDocs) => {
  const now = Date.now();

  insertedDocs.forEach((doc) => {
    metrics.totalLogs++;
    metrics._recentTimestamps.push(now);

    switch (doc.level) {
      case 'INFO':  metrics.infoCount++;  break;
      case 'WARN':  metrics.warnCount++;  break;
      case 'ERROR': metrics.errorCount++; break;
      case 'DEBUG': metrics.debugCount++; break;
    }
  });

  // Calculate logsPerSecond using a 5-second sliding window
  const windowMs = 5000;
  const cutoff = now - windowMs;
  metrics._recentTimestamps = metrics._recentTimestamps.filter(t => t > cutoff);
  metrics.logsPerSecond = Math.round(metrics._recentTimestamps.length / (windowMs / 1000));
};

/**
 * Returns current metrics snapshot (without internal _recentTimestamps).
 */
const getMetrics = () => ({
  totalLogs: metrics.totalLogs,
  infoCount: metrics.infoCount,
  warnCount: metrics.warnCount,
  errorCount: metrics.errorCount,
  debugCount: metrics.debugCount,
  logsPerSecond: metrics.logsPerSecond,
});

/**
 * Sync totalLogs from actual DB count on startup.
 * This corrects the in-memory counter after a server restart.
 */
const syncFromDB = async (Log) => {
  try {
    const total = await Log.countDocuments();
    const info  = await Log.countDocuments({ level: 'INFO' });
    const warn  = await Log.countDocuments({ level: 'WARN' });
    const error = await Log.countDocuments({ level: 'ERROR' });
    const debug = await Log.countDocuments({ level: 'DEBUG' });

    metrics.totalLogs  = total;
    metrics.infoCount  = info;
    metrics.warnCount  = warn;
    metrics.errorCount = error;
    metrics.debugCount = debug;

    console.log('[Metrics] Synced from DB:', metrics.totalLogs, 'total logs');
  } catch (err) {
    console.error('[Metrics] syncFromDB error:', err.message);
  }
};

module.exports = { recordBatch, getMetrics, syncFromDB };