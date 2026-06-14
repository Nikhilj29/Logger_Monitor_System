import { useLogs } from '../hooks/useLogs';
import Header from '../components/Header';
import StatsCards from '../components/StatsCards';
import SearchBar from '../components/SearchBar';
import TimeWindowControls from '../components/TimeWindowControls';
import LogTable from '../components/LogTable';
import LatestLogsPanel from '../components/LatestLogsPanel';
import Pagination from '../components/Pagination';

const Dashboard = () => {
  const {
    liveLogs,
    rangedLogs,
    stats,
    activeRange,
    loading,
    pagination,
    connected,
    levelFilter,
    fetchRange,
    handleSearch,
    handleFilter,
    clearRange,
  } = useLogs();

  const isLiveMode   = activeRange === null;
  const displayedLogs = isLiveMode ? liveLogs : rangedLogs;
  const tableTitle   = isLiveMode
    ? 'Live Log Stream'
    : activeRange === 'search'
      ? 'Search Results'
      : activeRange === 'filter'
        ? `Filtered: ${levelFilter}`
        : `Logs — Last ${activeRange}`;

  const handlePage = (page) => {
    if (activeRange && activeRange !== 'search' && activeRange !== 'filter') {
      fetchRange(activeRange, page);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Header connected={connected} logsPerSecond={stats.logsPerSecond} />

      <main className="max-w-screen-xl mx-auto px-4 py-6 space-y-6">
        {/* Stats */}
        <StatsCards stats={stats} />

        {/* Controls */}
        <div className="space-y-3">
          <TimeWindowControls
            activeRange={activeRange}
            onSelect={fetchRange}
            onClear={clearRange}
          />
          <SearchBar
            onSearch={handleSearch}
            onFilter={handleFilter}
            levelFilter={levelFilter}
          />
        </div>

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Log table — takes 2/3 width */}
          <div className="lg:col-span-2 space-y-0">
            <LogTable
              logs={displayedLogs}
              loading={loading}
              title={tableTitle}
            />
            <Pagination pagination={pagination} onPage={handlePage} />
          </div>

          {/* Latest logs panel — takes 1/3 width */}
          <div>
            <LatestLogsPanel logs={liveLogs} />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;