const colors = {
  INFO: 'bg-blue-900/60 text-blue-300 border border-blue-700',
  WARN: 'bg-yellow-900/60 text-yellow-300 border border-yellow-700',
  ERROR: 'bg-red-900/60 text-red-300 border border-red-700',
  DEBUG: 'bg-slate-700/80 text-slate-300 border border-slate-600',
};

const LevelBadge = ({ level }) => (
  <span className={`inline-block px-2 py-0.5 rounded text-xs font-mono font-semibold ${colors[level] || colors.DEBUG}`}>
    {level}
  </span>
);

export default LevelBadge;