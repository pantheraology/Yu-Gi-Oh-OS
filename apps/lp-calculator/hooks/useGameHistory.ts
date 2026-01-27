import { useState, useCallback } from 'react';
import { HistoryEntry } from '../types/lp.types';

export const useGameHistory = () => {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const addHistoryEntry = useCallback((entry: HistoryEntry) => {
    setHistory(prev => {
      // Keep max 50 entries to prevent performance issues over long games
      const newHistory = [entry, ...prev];
      return newHistory.slice(0, 50);
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const undoLastEntry = useCallback((): HistoryEntry | null => {
    if (history.length === 0) return null;
    const lastEntry = history[0];
    setHistory(prev => prev.slice(1));
    return lastEntry;
  }, [history]);

  return {
    history,
    addHistoryEntry,
    clearHistory,
    undoLastEntry
  };
};
