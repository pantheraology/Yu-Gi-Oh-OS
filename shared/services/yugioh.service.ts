
import { Card, PaginatedResponse, SearchFilters } from '../types/yugioh';

const YGO_API_BASE = 'https://db.ygoprodeck.com/api/v7/cardinfo.php';

let allCardsCache: Card[] = [];
let isCacheReady = false;

export const YugiohService = {
  async initializeDatabase(): Promise<boolean> {
    if (isCacheReady) return true;
    
    try {
      const response = await fetch(YGO_API_BASE);
      if (!response.ok) throw new Error("Network response was not ok");
      
      const json = await response.json();
      if (json.data && Array.isArray(json.data)) {
        allCardsCache = json.data;
        isCacheReady = true;
        return true;
      }
      return false;
    } catch (error) {
      console.error("Failed to initialize card database:", error);
      return false;
    }
  },

  getAllCards(): Card[] {
    return allCardsCache;
  },

  getCardByName(name: string): Card | null {
    if (!isCacheReady) return null;
    const lowerName = name.toLowerCase();
    const exact = allCardsCache.find(c => c.name.toLowerCase() === lowerName);
    if (exact) return exact;
    return allCardsCache.find(c => c.name.toLowerCase().includes(lowerName)) || null;
  },

  async searchCards(
    query: string, 
    offset: number = 0, 
    limit: number = 20,
    filters: SearchFilters = {}
  ): Promise<PaginatedResponse> {
    // 1. Local Cache Search (Fast & Full)
    if (isCacheReady) {
      const lowerQuery = query.toLowerCase().trim();
      let filtered = allCardsCache;

      if (lowerQuery) {
        filtered = filtered.filter(c => 
          c.name.toLowerCase().includes(lowerQuery) || 
          (c.desc && c.desc.toLowerCase().includes(lowerQuery))
        );
      }

      if (filters.type) {
        if (filters.type === 'Monster') {
          filtered = filtered.filter(c => c.type.includes('Monster'));
        } else if (filters.type === 'Spell') {
          filtered = filtered.filter(c => c.type === 'Spell Card');
        } else if (filters.type === 'Trap') {
          filtered = filtered.filter(c => c.type === 'Trap Card');
        }
      }

      if (filters.attribute) filtered = filtered.filter(c => c.attribute === filters.attribute);
      if (filters.race) filtered = filtered.filter(c => c.race === filters.race);

      if (filters.frameType) {
        const ft = filters.frameType.toLowerCase();
        const specialTypes = ['flip', 'toon', 'union', 'spirit', 'gemini'];
        if (specialTypes.includes(ft)) {
          filtered = filtered.filter(c => c.type.toLowerCase().includes(ft));
        } else {
          filtered = filtered.filter(c => c.frameType === ft);
        }
      }

      if (filters.level) {
        const lvl = parseInt(filters.level);
        if (!isNaN(lvl)) {
          filtered = filtered.filter(c => c.level === lvl || c.linkval === lvl);
        }
      }

      const page = filtered.slice(offset, offset + limit);
      
      return {
        data: page,
        meta: {
          current_rows: page.length,
          total_rows: filtered.length,
          rows_remaining: Math.max(0, filtered.length - (offset + limit)),
          total_pages: Math.ceil(filtered.length / limit),
          pages_remaining: 0
        }
      };
    }

    // 2. Fallback to Remote API
    const url = new URL(YGO_API_BASE);
    if (query) url.searchParams.append('fname', query);
    if (filters.type) {
       if (filters.type === 'Spell') url.searchParams.append('type', 'Spell Card');
       if (filters.type === 'Trap') url.searchParams.append('type', 'Trap Card');
    }
    if (filters.attribute) url.searchParams.append('attribute', filters.attribute);
    if (filters.race) url.searchParams.append('race', filters.race);
    if (filters.level) url.searchParams.append('level', filters.level);
    
    url.searchParams.append('sort', 'name');
    url.searchParams.append('num', limit.toString());
    url.searchParams.append('offset', offset.toString());

    try {
      const response = await fetch(url.toString());
      if (!response.ok) {
        if (response.status === 400) {
          return { data: [], meta: { current_rows: 0, total_rows: 0, rows_remaining: 0, total_pages: 0, pages_remaining: 0 } };
        }
        throw new Error(`API Error: ${response.statusText}`);
      }
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Failed to fetch cards:", error);
      return { data: [], meta: { current_rows: 0, total_rows: 0, rows_remaining: 0, total_pages: 0, pages_remaining: 0 } };
    }
  }
};
