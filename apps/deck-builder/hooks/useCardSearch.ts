
import { useState, useRef, useEffect, useCallback } from 'react';
import { Card, SearchFilters, PaginatedResponse } from '../../../shared/types/yugioh';
import { YugiohService } from '../../../shared/services/yugioh.service';

export const useCardSearch = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({});
  const [searchResults, setSearchResults] = useState<Card[]>([]);
  const [searchMeta, setSearchMeta] = useState<PaginatedResponse['meta'] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchOffset, setSearchOffset] = useState(0);
  const observerTarget = useRef<HTMLDivElement>(null);

  const performSearch = useCallback(async (query: string, offset: number, append: boolean, activeFilters: SearchFilters) => {
    if (!append) {
        setIsSearching(true);
        setSearchResults([]);
    }
    
    const limit = 30;
    const results = await YugiohService.searchCards(query, offset, limit, activeFilters);
    
    if (append) setSearchResults(prev => [...prev, ...results.data]);
    else setSearchResults(results.data);
    
    setSearchMeta(results.meta);
    setSearchOffset(offset);
    setIsSearching(false);
  }, []);

  const updateFilter = (key: keyof SearchFilters, value: string) => {
    const newFilters = { ...filters, [key]: value };
    if (key === 'type' && (value === 'Spell' || value === 'Trap')) {
        newFilters.attribute = ''; newFilters.frameType = ''; newFilters.level = '';
    }
    setFilters(newFilters);
    performSearch(searchQuery, 0, false, newFilters);
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && searchMeta?.rows_remaining && searchMeta.rows_remaining > 0 && !isSearching) {
          performSearch(searchQuery, searchOffset + 30, true, filters);
        }
      },
      { threshold: 0.1 }
    );
    if (observerTarget.current) observer.observe(observerTarget.current);
    return () => observer.disconnect();
  }, [searchMeta, isSearching, searchQuery, searchOffset, filters, performSearch]);

  return {
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    updateFilter,
    searchResults,
    isSearching,
    performSearch,
    observerTarget,
    searchMeta
  };
};
