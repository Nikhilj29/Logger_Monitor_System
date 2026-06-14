import LevelBadge from './LevelBadge';

const formatTs = (ts) => {
  const d = new Date(ts);
  return d.toLocaleString('en-GB', {
    day: '2-digit', month: '2-digit', year: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
};

const LogTable = ({ logs = [], loading, title = 'Logs' }) => (
  <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
    <div className="flex items-center justify-between px-5 py-3 border-b border-gray-800">
      <h2 className="text-white font-semibold">{title}</h2>
      <span className="text-gray-500 text-sm">{logs.length} entries</span>
    </div>

    {loading ? (
      <div className="flex items-center justify-center h-32 text-gray-500">Loading...</div>
    ) : logs.length === 0 ? (
      <div className="flex items-center justify-center h-32 text-gray-600">No logs</div>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-500 text-xs uppercase tracking-wide border-b border-gray-800">
              <th className="px-5 py-3 text-left">Timestamp</th>
              <th className="px-5 py-3 text-left">Level</th>
              <th className="px-5 py-3 text-left">Service</th>
              <th className="px-5 py-3 text-left">Message</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log, i) => (
              <tr key={log._id || i} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                <td className="px-5 py-3 text-gray-400 font-mono whitespace-nowrap">
                  {formatTs(log.timestamp)}
                </td>
                <td className="px-5 py-3">
                  <LevelBadge level={log.level} />
                </td>
                <td className="px-5 py-3 text-gray-300 whitespace-nowrap">{log.service}</td>
                <td className="px-5 py-3 text-gray-300">{log.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
);

export default LogTable;