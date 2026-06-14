const StatCard = ({ label, value, color }) => (
  <div className={`rounded-xl p-5 border ${color} bg-opacity-10`}>
    <p className="text-xs font-semibold tracking-widest text-gray-400 uppercase mb-1">{label}</p>
    <p className="text-4xl font-bold text-white">{value.toLocaleString()}</p>
  </div>
);

const StatsCards = ({ stats }) => (
  <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
    <StatCard label="Total Logs"     value={stats.totalLogs}    color="border-gray-600 bg-gray-800" />
    <StatCard label="Logs / Sec"     value={stats.logsPerSecond} color="border-purple-500 bg-purple-900" />
    <StatCard label="INFO"           value={stats.infoCount}    color="border-blue-500 bg-blue-900" />
    <StatCard label="WARN"           value={stats.warnCount}    color="border-yellow-500 bg-yellow-900" />
    <StatCard label="ERROR"          value={stats.errorCount}   color="border-red-500 bg-red-900" />
    <StatCard label="DEBUG"          value={stats.debugCount}   color="border-gray-500 bg-gray-800" />
  </div>
);

export default StatsCards;