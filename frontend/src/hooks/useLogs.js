import { useState, useEffect, useCallback, useRef } from 'react';
import socket from '../services/socket';
import {
  fetchStats,
  fetchLogsByRange,
  searchLogs,
  filterLogs,
} from '../services/api';

/**
 * Custom hook encapsulating all log state and data fetching.
 * 
 * Socket events now carry "latest-logs" (array of 10) every 500ms
 * instead of one "new-log" per log.
 * 
 * Time window state drives API queries for historical log views.
 */
export const useLogs = () => {
  const [liveLogs, setLiveLogs]       = useState([]);
  const [rangedLogs, setRangedLogs]   = useState([]);
  const [stats, setStats]             = useState({
    totalLogs: 0, infoCount: 0, warnCount: 0,
    errorCount: 0, debugCount: 0, logsPerSecond: 0,
  });
  const [activeRange, setActiveRange] = useState(null); // null = live mode
  const [loading, setLoading]         = useState(false);
  const [pagination, setPagination]   = useState(null);
  const [connected, setConnected]     = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState('ALL');

  const statsIntervalRef = useRef(null);

  // ── Socket ───────────────────────────────────────────────────────────────
  useEffect(() => {
    socket.on('connect',    () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    // Receive latest 10 logs every 500ms — single event regardless of load
    socket.on('latest-logs', (logs) => {
      setLiveLogs(logs);
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('latest-logs');
    };
  }, []);

  // ── Stats polling ────────────────────────────────────────────────────────
  // Poll stats every 1s — lightweight since it reads in-memory metrics
  useEffect(() => {
    const pollStats = async () => {
      try {
        const data = await fetchStats();
        setStats(data);
      } catch (_) {}
    };

    pollStats();
    statsIntervalRef.current = setInterval(pollStats, 1000);

    return () => clearInterval(statsIntervalRef.current);
  }, []);

  // ── Range query ──────────────────────────────────────────────────────────
  const fetchRange = useCallback(async (range, page = 1) => {
    setLoading(true);
    setActiveRange(range);
    try {
      const result = await fetchLogsByRange(range, page, 100, levelFilter);
      setRangedLogs(result.logs);
      setPagination(result.pagination);
    } catch (err) {
      console.error('fetchRange error:', err);
    } finally {
      setLoading(false);
    }
  }, [levelFilter]);

  // ── Search ───────────────────────────────────────────────────────────────
  const handleSearch = useCallback(async (q) => {
    setSearchQuery(q);
    if (!q) {
      setActiveRange(null);
      setRangedLogs([]);
      return;
    }
    setLoading(true);
    try {
      const results = await searchLogs(q);
      setRangedLogs(Array.isArray(results) ? results : results.logs || []);
      setActiveRange('search');
      setPagination(null);
    } catch (err) {
      console.error('search error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Level filter ─────────────────────────────────────────────────────────
  const handleFilter = useCallback(async (level) => {
    setLevelFilter(level);
    if (level === 'ALL' && !activeRange) return;

    setLoading(true);
    try {
      if (activeRange && activeRange !== 'search') {
        const result = await fetchLogsByRange(activeRange, 1, 100, level);
        setRangedLogs(result.logs);
        setPagination(result.pagination);
      } else if (level !== 'ALL') {
        const results = await filterLogs(level);
        setRangedLogs(Array.isArray(results) ? results : []);
        setActiveRange('filter');
        setPagination(null);
      } else {
        setActiveRange(null);
        setRangedLogs([]);
      }
    } catch (err) {
      console.error('filter error:', err);
    } finally {
      setLoading(false);
    }
  }, [activeRange]);

  // ── Clear range (back to live) ───────────────────────────────────────────
  const clearRange = useCallback(() => {
    setActiveRange(null);
    setRangedLogs([]);
    setPagination(null);
    setSearchQuery('');
    setLevelFilter('ALL');
  }, []);

  return {
    liveLogs,
    rangedLogs,
    stats,
    activeRange,
    loading,
    pagination,
    connected,
    searchQuery,
    levelFilter,
    fetchRange,
    handleSearch,
    handleFilter,
    clearRange,
  };
};