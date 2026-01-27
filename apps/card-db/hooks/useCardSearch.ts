
import { useEffect, useMemo, useState } from 'react';
import { Card, CardFilters } from '../types/card.types';

export function useCardSearch(allCards: Card[]) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<CardFilters>({});
  const [sortBy, setSortBy] = useState<'name' | 'atk' | 'def' | 'level'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  // Debounce query
  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  const filteredCards = useMemo(() => {
    let result = allCards;

    // 1. Text Search
    if (debouncedQuery.trim()) {
      const q = debouncedQuery.toLowerCase();
      result = result.filter(card => 
        card.name.toLowerCase().includes(q) || 
        (card.desc && card.desc.toLowerCase().includes(q))
      );
    }

    // 2. Filters
    if (filters.type) {
      if (filters.type === 'Monster') {
         result = result.filter(card => card.type.includes('Monster'));
      } else if (filters.type === 'Spell') {
         result = result.filter(card => card.type.includes('Spell'));
      } else if (filters.type === 'Trap') {
         result = result.filter(card => card.type.includes('Trap'));
      } else {
         result = result.filter(card => card.type === filters.type);
      }
    }
    if (filters.attribute) {
      result = result.filter(card => card.attribute === filters.attribute);
    }
    if (filters.race) {
      result = result.filter(card => card.race === filters.race);
    }
    if (filters.level !== undefined && filters.level !== null && !isNaN(Number(filters.level))) {
      // Handle Link Rating as Level for filter purposes if desired, or strict level
      result = result.filter(card => card.level === Number(filters.level) || card.linkval === Number(filters.level));
    }
    if (filters.atkMin !== undefined) {
      result = result.filter(card => (card.atk ?? -1) >= filters.atkMin!);
    }
    if (filters.atkMax !== undefined) {
      result = result.filter(card => (card.atk ?? 99999) <= filters.atkMax!);
    }
    if (filters.defMin !== undefined) {
      result = result.filter(card => (card.def ?? -1) >= filters.defMin!);
    }
    if (filters.defMax !== undefined) {
      result = result.filter(card => (card.def ?? 99999) <= filters.defMax!);
    }

    // 3. Sorting
    return [...result].sort((a, b) => {
      const dir = sortOrder === 'asc' ? 1 : -1;
      let valA: any = a[sortBy];
      let valB: any = b[sortBy];

      if (sortBy === 'name') {
        return a.name.localeCompare(b.name) * dir;
      }
      
      // Handle missing stats for non-monsters
      if (valA === undefined) valA = -1;
      if (valB === undefined) valB = -1;

      return (valA - valB) * dir;
    });
  }, [allCards, debouncedQuery, filters, sortBy, sortOrder]);

  const setFilter = (key: keyof CardFilters, value: any) => {
    setFilters(prev => {
        if (value === '' || value === null) {
            const next = { ...prev };
            delete next[key];
            return next;
        }
        return { ...prev, [key]: value };
    });
  };

  const clearFilters = () => setFilters({});

  return {
    query,
    setQuery,
    filters,
    setFilter,
    clearFilters,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    filteredCards,
    resultCount: filteredCards.length,
  };
}
