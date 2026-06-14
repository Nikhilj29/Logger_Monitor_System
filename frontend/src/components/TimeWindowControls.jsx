const ranges = [
  { label: 'Live',  value: null },
  { label: '10s',   value: '10s' },
  { label: '30s',   value: '30s' },
  { label: '1 Min', value: '1m' },
  { label: '5 Min', value: '5m' },
  { label: '15 Min',value: '15m' },
  { label: '1 Hour',value: '1h' },
];

const TimeWindowControls = ({ activeRange, onSelect, onClear }) => (
  <div className="flex flex-wrap gap-2 items-center">
    <span className="text-gray-400 text-sm font-medium mr-1">Time Window:</span>
    {ranges.map((r) => (
      <button
        key={r.label}
        onClick={() => r.value === null ? onClear() : onSelect(r.value)}
        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
          (r.value === null && activeRange === null) || r.value === activeRange
            ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
            : 'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700'
        }`}
      >
        {r.label}
      </button>
    ))}
  </div>
);

export default TimeWindowControls;