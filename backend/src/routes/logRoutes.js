const express = require('express');
const router = express.Router();
const {
  ingestLog,
  ingestBatch,
  getLatestLogs,
  searchLogs,
  filterLogs,
  getStats,
  getLogsByRange,
} = require('../controllers/logController');

// Ingest single log (kept for backward compat)
router.post('/', ingestLog);

// Ingest batch of logs — used by refactored generator
router.post('/batch', ingestBatch);

// Stats (in-memory, no DB query)
router.get('/stats', getStats);

// Latest 10 logs
router.get('/latest', getLatestLogs);

// Search
router.get('/search', searchLogs);

// Filter by level
router.get('/filter', filterLogs);

// Time range query with pagination — MUST be last to avoid
// conflicting with named routes above
router.get('/', getLogsByRange);

module.exports = router;