import LevelBadge from './LevelBadge';

const formatTime = (ts) =>
  new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

const LatestLogsPanel = ({ logs = [] }) => (
  <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden h-full">
    <div className="flex items-center gap-2 px-5 py-3 border-b border-gray-800">
      <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
      <h2 className="text-white font-semibold">Latest 10 Logs</h2>
    </div>
    <div className="divide-y divide-gray-800/50">
      {logs.length === 0 ? (
        <div className="flex items-center justify-center h-32 text-gray-600 text-sm">
          Waiting for logs...
        </div>
      ) : (
        logs.map((log, i) => (
          <div key={log._id || i} className="px-4 py-3 hover:bg-gray-800/30 transition-colors">
            <div className="flex items-center gap-2 mb-1">
              <LevelBadge level={log.level} />
              <span className="text-gray-500 text-xs font-mono">{formatTime(log.timestamp)}</span>
            </div>
            <p className="text-gray-300 text-sm font-medium">{log.service}</p>
            <p className="text-gray-500 text-xs truncate">{log.message}</p>
          </div>
        ))
      )}
    </div>
  </div>
);

export default LatestLogsPanel;