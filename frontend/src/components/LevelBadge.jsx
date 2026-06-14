const colors = {
  INFO:  'bg-blue-600 text-blue-100',
  WARN:  'bg-yellow-600 text-yellow-100',
  ERROR: 'bg-red-600 text-red-100',
  DEBUG: 'bg-gray-600 text-gray-100',
};

const LevelBadge = ({ level }) => (
  <span className={`px-2 py-0.5 rounded text-xs font-bold ${colors[level] || colors.DEBUG}`}>
    {level}
  </span>
);

export default LevelBadge;