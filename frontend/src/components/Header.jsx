const Header = ({ connected, logsPerSecond }) => (
  <header className="bg-gray-900 border-b border-gray-800 px-6 py-4">
    <div className="max-w-screen-xl mx-auto flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white text-sm">
          LM
        </div>
        <div>
          <h1 className="text-white font-bold text-lg leading-tight">Log Monitor</h1>
          <p className="text-gray-500 text-xs">Real-Time Dashboard</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-gray-400 text-sm">
          <span className="text-purple-400 font-bold">{logsPerSecond}</span> logs/sec
        </span>
        <div className="flex items-center gap-2 text-sm">
          <span className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
          <span className={connected ? 'text-green-400' : 'text-red-400'}>
            {connected ? 'Live' : 'Disconnected'}
          </span>
        </div>
      </div>
    </div>
  </header>
);

export default Header;