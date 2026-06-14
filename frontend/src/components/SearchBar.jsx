import { useState } from 'react';

const SearchBar = ({ onSearch, onFilter, levelFilter }) => {
  const [query, setQuery] = useState('');

  const handleChange = (e) => {
    setQuery(e.target.value);
    if (!e.target.value) onSearch('');
  };

  const handleKey = (e) => {
    if (e.key === 'Enter') onSearch(query);
  };

  return (
    <div className="flex gap-3 flex-col sm:flex-row">
      <input
        type="text"
        value={query}
        onChange={handleChange}
        onKeyDown={handleKey}
        placeholder="Search by service, message, or level... (Enter)"
        className="flex-1 bg-gray-800 border border-gray-700 text-gray-200 rounded-lg px-4 py-2.5 text-sm placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
      />
      <select
        value={levelFilter}
        onChange={(e) => onFilter(e.target.value)}
        className="bg-gray-800 border border-gray-700 text-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500"
      >
        <option value="ALL">All Levels</option>
        <option value="INFO">INFO</option>
        <option value="WARN">WARN</option>
        <option value="ERROR">ERROR</option>
        <option value="DEBUG">DEBUG</option>
      </select>
    </div>
  );
};

export default SearchBar;