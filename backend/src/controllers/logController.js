const Log = require('../models/Log');
const { pushLog } = require('../services/logBuffer');
const metricsService = require('../services/metricsService');

/**
 * POST /api/logs
 * 
 * Before: Log.create(body) — immediate single Mongo write
 * After:  pushLog(body)    — push into buffer, batch write later
 * 
 * The response is immediate (202 Accepted) because we don't wait
 * for the Mongo write. This is intentional: the caller gets a fast
 * acknowledgment and we process in bulk asynchronously.
 */
const ingestLog = async (req, res) => {
  try {
    const { level, service, message } = req.body;

    if (!level || !service || !message) {
      return res.status(400).json({ error: 'level, service, and message are required' });
    }

    const validLevels = ['INFO', 'WARN', 'ERROR', 'DEBUG'];
    if (!validLevels.includes(level.toUpperCase())) {
      return res.status(400).json({ error: `level must be one of: ${validLevels.join(', ')}` });
    }

    pushLog({ level: level.toUpperCase(), service, message });

    // 202 Accepted — log is queued, not yet persisted
    return res.status(202).json({ status: 'queued' });
  } catch (err) {
    console.error('[Controller] ingestLog error:', err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * POST /api/logs/batch
 * 
 * Accepts an array of logs in a single HTTP request.
 * This is what the refactored generator uses.
 * Sending 100 logs in 1 HTTP request vs 100 HTTP requests
 * reduces network overhead by ~99%.
 */
const ingestBatch = async (req, res) => {
  try {
    const logs = req.body;

    if (!Array.isArray(logs) || logs.length === 0) {
      return res.status(400).json({ error: 'Body must be a non-empty array of log objects' });
    }

    const validLevels = ['INFO', 'WARN', 'ERROR', 'DEBUG'];

    logs.forEach((log) => {
      if (log.level && log.service && log.message) {
        if (validLevels.includes(log.level.toUpperCase())) {
          pushLog({ level: log.level.toUpperCase(), service: log.service, message: log.message });
        }
      }
    });

    return res.status(202).json({ status: 'queued', count: logs.length });
  } catch (err) {
    console.error('[Controller] ingestBatch error:', err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * GET /api/logs/latest
 * Returns latest 10 logs.
 */
const getLatestLogs = async (req, res) => {
  try {
    const logs = await Log.find()
      .sort({ timestamp: -1 })
      .limit(10)
      .lean();
    return res.status(200).json(logs);
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * GET /api/logs/search?q=value
 */
const searchLogs = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(400).json({ error: 'q param required' });

    const regex = new RegExp(q, 'i');
    const logs = await Log.find({
      $or: [{ service: regex }, { message: regex }, { level: regex }],
    })
      .sort({ timestamp: -1 })
      .limit(100)
      .lean();

    return res.status(200).json(logs);
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * GET /api/logs/filter?level=ERROR
 */
const filterLogs = async (req, res) => {
  try {
    const { level } = req.query;
    if (!level) return res.status(400).json({ error: 'level param required' });

    const logs = await Log.find({ level: level.toUpperCase() })
      .sort({ timestamp: -1 })
      .limit(100)
      .lean();

    return res.status(200).json(logs);
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * GET /api/logs/stats
 * Returns in-memory metrics — no DB query needed.
 */
const getStats = async (req, res) => {
  try {
    const metrics = metricsService.getMetrics();
    return res.status(200).json(metrics);
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
};

/**
 * GET /api/logs?range=10s&page=1&limit=100
 * 
 * Time range query with pagination.
 * range values: 10s, 30s, 1m, 5m, 15m, 1h
 */
const getLogsByRange = async (req, res) => {
  try {
    const { range, page = 1, limit = 100, level } = req.query;

    // Parse range string into milliseconds
    const rangeMap = {
      '10s':  10 * 1000,
      '30s':  30 * 1000,
      '1m':   60 * 1000,
      '5m':   5 * 60 * 1000,
      '15m':  15 * 60 * 1000,
      '1h':   60 * 60 * 1000,
    };

    const rangeMs = rangeMap[range];
    if (!rangeMs) {
      return res.status(400).json({ error: 'range must be one of: 10s, 30s, 1m, 5m, 15m, 1h' });
    }

    const since = new Date(Date.now() - rangeMs);

    const query = { timestamp: { $gte: since } };
    if (level && level !== 'ALL') query.level = level.toUpperCase();

    const pageNum  = Math.max(1, parseInt(page));
    const limitNum = Math.min(500, Math.max(1, parseInt(limit))); // cap at 500
    const skip     = (pageNum - 1) * limitNum;

    const [logs, total] = await Promise.all([
      Log.find(query).sort({ timestamp: -1 }).skip(skip).limit(limitNum).lean(),
      Log.countDocuments(query),
    ]);

    return res.status(200).json({
      logs,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    console.error('[Controller] getLogsByRange error:', err.message);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  ingestLog,
  ingestBatch,
  getLatestLogs,
  searchLogs,
  filterLogs,
  getStats,
  getLogsByRange,
};