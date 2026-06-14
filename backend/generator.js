/**
 * Scalable Log Generator
 * 
 * Before: 1 HTTP request per log, 1 log/sec
 * After:  Configurable rate (100/1000/10000 logs/sec)
 *         Logs are batched locally and sent as a single POST /api/logs/batch
 * 
 * Why batching matters:
 * At 1000 logs/sec with individual requests:
 *   - 1000 TCP connections/sec
 *   - 1000 HTTP handshakes/sec
 *   - Saturates Node.js event loop on both sides
 * 
 * At 1000 logs/sec with batching (100ms flush):
 *   - ~10 HTTP requests/sec
 *   - Each carries ~100 logs
 *   - 99% reduction in network overhead
 */

const http = require('http');

// ─── Configuration ───────────────────────────────────────────────────────────
const TARGET_HOST   = 'localhost';
const TARGET_PORT   = 5000;
const BATCH_FLUSH_MS = 100; // Send accumulated logs every 100ms

// Change LOGS_PER_SECOND to test different loads:
//   100   → moderate load
//   1000  → high load
//   10000 → stress test
const LOGS_PER_SECOND = 100;
const INTERVAL_MS     = 1000 / LOGS_PER_SECOND; // ms between each generated log
// ─────────────────────────────────────────────────────────────────────────────

const logTemplates = [
  { level: 'INFO',  service: 'Auth Service',    message: 'User logged in successfully' },
  { level: 'INFO',  service: 'Payment Service', message: 'Payment completed successfully' },
  { level: 'INFO',  service: 'API Gateway',     message: 'Request processed in 120ms' },
  { level: 'INFO',  service: 'Order Service',   message: 'Order #4821 created' },
  { level: 'INFO',  service: 'Email Service',   message: 'Welcome email sent to user' },
  { level: 'WARN',  service: 'Memory Manager',  message: 'High memory usage detected: 85%' },
  { level: 'WARN',  service: 'DB Service',      message: 'Slow query detected: 2300ms' },
  { level: 'WARN',  service: 'Cache Service',   message: 'Cache hit rate below threshold' },
  { level: 'WARN',  service: 'API Gateway',     message: 'Rate limit approaching for client_id: 991' },
  { level: 'ERROR', service: 'DB Service',      message: 'Database connection timeout' },
  { level: 'ERROR', service: 'Payment Service', message: 'Payment gateway unreachable' },
  { level: 'ERROR', service: 'Auth Service',    message: 'Invalid token signature' },
  { level: 'ERROR', service: 'Order Service',   message: 'Stock validation failed for SKU-889' },
  { level: 'DEBUG', service: 'Cache Service',   message: 'Cache miss for key: user_123' },
  { level: 'DEBUG', service: 'API Gateway',     message: 'Incoming request headers logged' },
  { level: 'DEBUG', service: 'Auth Service',    message: 'Token validation started' },
];

// Local batch buffer — accumulated logs waiting to be sent
let localBatch = [];

/**
 * Generate one random log and push into local batch.
 * Does NOT make any HTTP request.
 */
const generateLog = () => {
  const template = logTemplates[Math.floor(Math.random() * logTemplates.length)];
  localBatch.push({ ...template, timestamp: new Date().toISOString() });
};

/**
 * Flush local batch to the backend via a single HTTP POST.
 * Uses POST /api/logs/batch which accepts an array.
 */
const flushBatch = () => {
  if (localBatch.length === 0) return;

  const batch = localBatch;
  localBatch = [];

  const body = JSON.stringify(batch);

  const options = {
    hostname: TARGET_HOST,
    port: TARGET_PORT,
    path: '/api/logs/batch',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(body),
    },
  };

  const req = http.request(options, (res) => {
    console.log(
      `[${new Date().toISOString()}] Batch sent: ${batch.length} logs → HTTP ${res.statusCode}`
    );
  });

  req.on('error', (e) => {
    console.error(`[Generator] Batch send error: ${e.message}`);
    // Put batch back on failure so we don't lose logs
    localBatch = [...batch, ...localBatch];
  });

  req.write(body);
  req.end();
};

// Generate logs at the configured rate
const logInterval = setInterval(generateLog, INTERVAL_MS);

// Flush batch every 100ms regardless of how many logs accumulated
const flushInterval = setInterval(flushBatch, BATCH_FLUSH_MS);

console.log(`[Generator] Started at ${LOGS_PER_SECOND} logs/sec`);
console.log(`[Generator] Batching every ${BATCH_FLUSH_MS}ms`);
console.log(`[Generator] Target: http://${TARGET_HOST}:${TARGET_PORT}/api/logs/batch`);
console.log('[Generator] Change LOGS_PER_SECOND to 100, 1000, or 10000 for load testing');

// Graceful shutdown
process.on('SIGINT', () => {
  clearInterval(logInterval);
  clearInterval(flushInterval);
  flushBatch(); // Flush remaining logs
  console.log('\n[Generator] Stopped.');
  process.exit(0);
});