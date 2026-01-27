import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Card, Deck, DeckSection, PaginatedResponse } from '../types';
import { searchCards, initializeDatabase, SearchFilters, getCardByName, getAllCards } from '../services/api';
import { CardItem, CardDetailModal } from '../components/CardComponents';
import { ChatBot } from '../components/ChatBot';
import { Search, Filter, Save, Trash2, Download, Upload, AlertCircle, Menu, Plus, Loader2, Database, XCircle, LayoutGrid, Layers, Hexagon, DollarSign, RefreshCw, Hand, Settings, X, List, Grid3x3 } from 'lucide-react';

// --- Multi-Deck Storage Types ---
interface DeckMetadata {
  id: string;
  name: string;
  lastModified: number;
}

interface SavedDecksMap {
  [id: string]: Deck;
}

const INITIAL_DECK: Deck = {
  id: 'deck-1',
  name: 'New Deck',
  main: [],
  extra: [],
  side: []
};

// --- Filters Constants ---
const ATTRIBUTES = ['DARK', 'EARTH', 'FIRE', 'LIGHT', 'WATER', 'WIND', 'DIVINE'];
const LEVELS = Array.from({ length: 13 }, (_, i) => i + 1);

export const DeckBuilder: React.FC = () => {
  // --- Global State ---
  const [decks, setDecks] = useState<SavedDecksMap>({});
  const [activeDeckId, setActiveDeckId] = useState<string>('deck-1');
  const [mobileTab, setMobileTab] = useState<'deck' | 'search'>('deck');
  
  // Derived Active Deck
  const activeDeck = useMemo(() => {
    return decks[activeDeckId] || INITIAL_DECK;
  }, [decks, activeDeckId]);

  // --- Search State ---
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({ type: '', attribute: '', race: '', frameType: '', level: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [searchResults, setSearchResults] = useState<Card[]>([]);
  const [searchMeta, setSearchMeta] = useState<PaginatedResponse['meta'] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [searchOffset, setSearchOffset] = useState(0);
  
  // --- UI State ---
  const [dbStatus, setDbStatus] = useState<'init' | 'loading' | 'ready' | 'error'>('init');
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeDeckTab, setActiveDeckTab] = useState<DeckSection>('main');
  const [showDeckManager, setShowDeckManager] = useState(false);
  const [showDrawSim, setShowDrawSim] = useState(false);
  const [testHand, setTestHand] = useState<Card[]>([]);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'compact' | 'list'>('grid');
  const [dbViewMode, setDbViewMode] = useState<'grid' | 'compact' | 'list'>('grid');

  // --- Refs ---
  const observerTarget = useRef<HTMLDivElement>(null);

  // --- Initialization ---
  useEffect(() => {
    const init = async () => {
      setDbStatus('loading');
      
      // 1. Load DB
      const success = await initializeDatabase();
      setDbStatus(success ? 'ready' : 'error');
      
      // 2. Load Decks
      try {
        const savedDecksStr = localStorage.getItem('ygo_decks');
        if (savedDecksStr) {
          const parsedDecks = JSON.parse(savedDecksStr);
          setDecks(parsedDecks);
          // Set active deck to most recently modified or first
          const ids = Object.keys(parsedDecks);
          if (ids.length > 0) setActiveDeckId(ids[0]);
        } else {
          setDecks({ [INITIAL_DECK.id]: INITIAL_DECK });
        }
      } catch (e) {
        console.error("Failed to load decks", e);
        setDecks({ [INITIAL_DECK.id]: INITIAL_DECK });
      }

      // 3. Initial Search
      performSearch('', 0, false, { type: '', attribute: '', race: '', frameType: '', level: '' });
    };
    init();
  }, []);

  // --- Deck Persistence ---
  const updateDeck = (newDeck: Deck) => {
    const updatedDecks = { ...decks, [newDeck.id]: newDeck };
    setDecks(updatedDecks);
    localStorage.setItem('ygo_decks', JSON.stringify(updatedDecks));
  };

  const createNewDeck = () => {
    const id = `deck-${Date.now()}`;
    const newDeck: Deck = { id, name: 'Untitled Deck', main: [], extra: [], side: [] };
    updateDeck(newDeck);
    setActiveDeckId(id);
    setShowDeckManager(false);
  };

  const deleteDeck = (id: string) => {
    if (Object.keys(decks).length <= 1) {
      alert("Cannot delete the last deck.");
      return;
    }
    if (confirm("Delete this deck permanently?")) {
      const newDecks = { ...decks };
      delete newDecks[id];
      setDecks(newDecks);
      localStorage.setItem('ygo_decks', JSON.stringify(newDecks));
      if (activeDeckId === id) {
        setActiveDeckId(Object.keys(newDecks)[0]);
      }
    }
  };

  // --- Search Logic ---
  const performSearch = async (query: string, offset: number, append: boolean, activeFilters: SearchFilters) => {
    if (!append) {
        setIsSearching(true);
        setSearchResults([]); // Clear for new search
    }
    
    const limit = 30;
    const results = await searchCards(query, offset, limit, activeFilters);
    
    if (append) {
      setSearchResults(prev => [...prev, ...results.data]);
    } else {
      setSearchResults(results.data);
    }
    
    setSearchMeta(results.meta);
    setSearchOffset(offset);
    setIsSearching(false);
  };

  const loadMoreResults = () => {
    if (searchMeta && searchMeta.rows_remaining > 0 && !isSearching) {
        performSearch(searchQuery, searchOffset + 30, true, filters);
    }
  };

  const updateFilter = (key: keyof SearchFilters, value: string) => {
    const newFilters = { ...filters, [key]: value };
    if (key === 'type' && (value === 'Spell' || value === 'Trap')) {
        newFilters.attribute = ''; newFilters.frameType = ''; newFilters.level = '';
    }
    setFilters(newFilters);
    performSearch(searchQuery, 0, false, newFilters);
  };

  // --- Infinite Scroll Effect ---
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && searchMeta?.rows_remaining > 0 && !isSearching) {
          performSearch(searchQuery, searchOffset + 30, true, filters);
        }
      },
      { threshold: 0.1 }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [searchMeta, isSearching, searchQuery, searchOffset, filters]);

  // --- Deck Manipulation ---
  const addCardToDeck = (card: Card, section: DeckSection = 'main') => {
    const currentDeck = decks[activeDeckId];
    if (!currentDeck) return;

    // Check limits (3 copies)
    const allCards = [...currentDeck.main, ...currentDeck.extra, ...currentDeck.side];
    const copies = allCards.filter(c => c.id === card.id).length;
    if (copies >= 3) return;

    // Check size limits
    if (section === 'main' && currentDeck.main.length >= 60) return;
    if (section === 'extra' && currentDeck.extra.length >= 15) return;
    if (section === 'side' && currentDeck.side.length >= 15) return;

    const newDeck = {
      ...currentDeck,
      [section]: [...currentDeck[section], card]
    };
    updateDeck(newDeck);
  };

  const removeCardFromDeckByObj = (card: Card, section: DeckSection) => {
     const currentDeck = decks[activeDeckId];
     const sectionCards = [...currentDeck[section]];
     // Find LAST instance of this card to remove (feels more natural)
     const idx = sectionCards.map(c => c.id).lastIndexOf(card.id);
     if (idx > -1) {
         sectionCards.splice(idx, 1);
         updateDeck({ ...currentDeck, [section]: sectionCards });
     }
  };

  const removeCardFromDeckByIndex = (index: number, section: DeckSection) => {
    const currentDeck = decks[activeDeckId];
    const newSection = [...currentDeck[section]];
    newSection.splice(index, 1);
    updateDeck({ ...currentDeck, [section]: newSection });
  };

  // --- Features ---
  
  // 1. Draw Simulator
  const drawTestHand = () => {
    const mainDeck = [...activeDeck.main];
    for (let i = mainDeck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [mainDeck[i], mainDeck[j]] = [mainDeck[j], mainDeck[i]];
    }
    setTestHand(mainDeck.slice(0, 5));
    setShowDrawSim(true);
  };

  // 2. Price Calculator
  const deckPrice = useMemo(() => {
    const allCards = [...activeDeck.main, ...activeDeck.extra, ...activeDeck.side];
    const total = allCards.reduce((sum, card) => {
      const price = parseFloat(card.card_prices?.[0]?.tcgplayer_price || "0");
      return sum + price;
    }, 0);
    return total.toFixed(2);
  }, [activeDeck]);

  // 3. Export .ydk
  const exportDeck = () => {
    let content = "#created by DuelMaster GX\n#main\n";
    activeDeck.main.forEach(c => content += `${c.id}\n`);
    content += "#extra\n";
    activeDeck.extra.forEach(c => content += `${c.id}\n`);
    content += "!side\n";
    activeDeck.side.forEach(c => content += `${c.id}\n`);

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeDeck.name.replace(/\s+/g, '_')}.ydk`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 4. Import .ydk
  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Production check: Database must be ready to resolve IDs
    if (getAllCards().length === 0) {
      alert("Database is still initializing. Please wait a moment before importing.");
      // Clear the input so user can try again
      e.target.value = ""; 
      return;
    }

    const text = await file.text();
    const lines = text.split('\n');
    let section: DeckSection = 'main';
    const newDeck = { ...activeDeck, main: [], extra: [], side: [] };

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed === '#main') section = 'main';
      else if (trimmed === '#extra') section = 'extra';
      else if (trimmed === '!side') section = 'side';
      else {
        // More robust ID parsing: grab the first sequence of digits
        const match = trimmed.match(/^(\d+)/);
        if (match) {
           const id = parseInt(match[1]);
           const card = getAllCards().find(c => c.id === id); 
           if (card) {
             // @ts-ignore
             newDeck[section].push(card);
           }
        }
      }
    }
    updateDeck(newDeck);
    // Reset input
    e.target.value = "";
    alert("Import complete.");
  };

  // --- AI Agent Handler ---
  const handleAIToolCall = async (name: string, args: any): Promise<string> => {
    switch (name) {
      case 'addCardToDeck': {
        const { cardName, count = 1, section = 'main' } = args;
        const card = getCardByName(cardName);
        if (!card) return `Error: Could not find card "${cardName}".`;
        
        // Use a local copy loop to avoid stale state in simple adds if called repeatedly
        let added = 0;
        let currentDeck = { ...decks[activeDeckId], main: [...decks[activeDeckId].main], extra: [...decks[activeDeckId].extra], side: [...decks[activeDeckId].side] };
        
        for (let i = 0; i < count; i++) {
            const allCards = [...currentDeck.main, ...currentDeck.extra, ...currentDeck.side];
            if (allCards.filter(c => c.id === card.id).length >= 3) continue;
            // Simplified check for brevity in tool (assuming user intent overrides strict sizing or it's checked loosely)
            if (section === 'main' && currentDeck.main.length >= 60) continue;
            // @ts-ignore
            currentDeck[section].push(card);
            added++;
        }
        updateDeck(currentDeck);
        return `Added ${added}x ${card.name} to ${section} deck.`;
      }
      case 'addListToDeck': {
         const { cards } = args;
         let currentDeck = { ...decks[activeDeckId], main: [...decks[activeDeckId].main], extra: [...decks[activeDeckId].extra], side: [...decks[activeDeckId].side] };
         let addedCount = 0;
         let notFound = [];

         if (Array.isArray(cards)) {
             for (const item of cards) {
                 const card = getCardByName(item.cardName);
                 if (!card) {
                    notFound.push(item.cardName);
                    continue;
                 }
                 
                 const count = item.count || 1;
                 const section = (item.section || 'main') as DeckSection;
                 
                 for(let i=0; i<count; i++) {
                     const allCards = [...currentDeck.main, ...currentDeck.extra, ...currentDeck.side];
                     if (allCards.filter(c => c.id === card.id).length >= 3) continue;
                     
                     if (section === 'main' && currentDeck.main.length >= 60) continue;
                     if (section === 'extra' && currentDeck.extra.length >= 15) continue;
                     if (section === 'side' && currentDeck.side.length >= 15) continue;
                     
                     currentDeck[section].push(card);
                     addedCount++;
                 }
             }
         }
         
         updateDeck(currentDeck);
         return `Bulk added ${addedCount} cards. ${notFound.length > 0 ? `Could not find: ${notFound.join(', ')}` : ''}`;
      }
      case 'removeCardFromDeck': {
        const { cardName, section = 'main' } = args;
        const currentDeck = decks[activeDeckId];
        const idx = currentDeck[section as DeckSection].findIndex(c => c.name.toLowerCase().includes(cardName.toLowerCase()));
        if (idx === -1) return `Error: Card "${cardName}" not found in ${section} deck.`;
        
        removeCardFromDeckByIndex(idx, section as DeckSection);
        return `Removed ${cardName} from ${section} deck.`;
      }
      case 'clearDeck': {
        updateDeck({ ...decks[activeDeckId], main: [], extra: [], side: [] });
        return "Deck cleared.";
      }
      case 'getDeckStats': {
        const d = decks[activeDeckId];
        return `Main: ${d.main.length}, Extra: ${d.extra.length}, Side: ${d.side.length}. Price: $${deckPrice}`;
      }
      default:
        return "Unknown tool.";
    }
  };

  // --- Render Helpers ---
  const stats = useMemo(() => {
    const monsters = activeDeck.main.filter(c => c.type.includes('Monster')).length;
    const spells = activeDeck.main.filter(c => c.type.includes('Spell')).length;
    const traps = activeDeck.main.filter(c => c.type.includes('Trap')).length;
    return { monsters, spells, traps, total: activeDeck.main.length };
  }, [activeDeck.main]);

  // Counts for Modal
  const getCardCounts = (cardId: number) => ({
      main: activeDeck.main.filter(c => c.id === cardId).length,
      extra: activeDeck.extra.filter(c => c.id === cardId).length,
      side: activeDeck.side.filter(c => c.id === cardId).length,
  });

  return (
    <div className="flex flex-col h-[100dvh] bg-gx-dark overflow-hidden relative font-sans">
      {/* --- GX Header --- */}
      <header className="h-16 bg-gx-panel border-b border-gx-cyber/30 flex items-center justify-between px-3 md:px-4 z-20 shrink-0 shadow-neon-blue relative">
        <div className="flex items-center gap-2 md:gap-4 overflow-hidden">
          <div 
            className="relative shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => window.location.reload()}
          >
             <Hexagon className="text-gx-slifer w-8 h-8 md:w-10 md:h-10 fill-gx-slifer/20 animate-pulse" />
             <div className="absolute inset-0 flex items-center justify-center font-display text-white text-[10px] md:text-xs">DB</div>
          </div>
          <div className="min-w-0">
            <h1 className="text-xl md:text-2xl font-display text-transparent bg-clip-text bg-gradient-to-r from-white to-gx-ra tracking-widest leading-none truncate">
              Dreck Builder
            </h1>
            <div className="flex items-center gap-2">
               <h2 className="text-[10px] md:text-xs text-gx-cyber font-tech tracking-[0.2em] truncate max-w-[100px] md:max-w-none">{activeDeck.name.toUpperCase()}</h2>
               <button onClick={() => setShowDeckManager(true)} className="text-[9px] md:text-[10px] bg-gx-obelisk px-2 rounded text-white hover:bg-white hover:text-black transition-colors shrink-0">SWITCH</button>
            </div>
          </div>
        </div>

        {/* Desktop Controls */}
        <div className="hidden md:flex items-center gap-2 md:gap-3">
           <div className="flex items-center gap-1 bg-black/40 px-2 md:px-3 py-1 rounded border border-gx-cyber/30">
              <DollarSign size={12} className="text-gx-ra" />
              <span className="text-gx-ra font-tech text-xs md:text-sm">{deckPrice}</span>
           </div>
           
           <div className="flex gap-1">
             <button onClick={drawTestHand} className="p-2 text-gx-cyber hover:bg-gx-cyber/20 rounded border border-transparent hover:border-gx-cyber/50 transition-all" title="Test Hand">
               <Hand className="w-5 h-5" />
             </button>
             <button onClick={exportDeck} className="p-2 text-gx-cyber hover:bg-gx-cyber/20 rounded border border-transparent hover:border-gx-cyber/50 transition-all" title="Export .ydk">
               <Download className="w-5 h-5" />
             </button>
             <label className="p-2 text-gx-cyber hover:bg-gx-cyber/20 rounded border border-transparent hover:border-gx-cyber/50 transition-all cursor-pointer" title="Import .ydk">
               <Upload className="w-5 h-5" />
               <input type="file" accept=".ydk" className="hidden" onChange={handleImport} />
             </label>
           </div>
        </div>

        {/* Mobile Hamburger Menu */}
        <div className="md:hidden relative z-50">
            <button 
              onClick={() => setShowMobileMenu(!showMobileMenu)} 
              className="p-2 text-gx-cyber hover:bg-gx-cyber/10 rounded"
            >
                {showMobileMenu ? <X size={24} /> : <Menu size={24} />}
            </button>

            {showMobileMenu && (
                <>
                <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setShowMobileMenu(false)} />
                <div className="absolute right-0 top-full mt-2 w-56 bg-gx-panel border border-gx-cyber/30 rounded-lg shadow-neon-blue p-2 flex flex-col gap-1 z-50 animate-in slide-in-from-top-2 fade-in duration-200">
                    <div className="flex justify-between items-center p-3 border-b border-white/10 mb-1">
                        <span className="text-white font-tech text-xs uppercase tracking-wider">Deck Options</span>
                         <div className="flex items-center gap-1 bg-black/40 px-2 py-0.5 rounded border border-gx-ra/30">
                            <DollarSign size={10} className="text-gx-ra" />
                            <span className="text-gx-ra font-tech text-xs">{deckPrice}</span>
                         </div>
                    </div>
                    
                    <button onClick={() => { drawTestHand(); setShowMobileMenu(false); }} className="flex items-center gap-3 text-slate-200 p-3 hover:bg-gx-cyber/20 rounded text-left transition-colors">
                        <Hand size={16} className="text-gx-cyber" /> 
                        <span className="font-tech text-sm">Test Hand</span>
                    </button>
                    
                    <button onClick={() => { exportDeck(); setShowMobileMenu(false); }} className="flex items-center gap-3 text-slate-200 p-3 hover:bg-gx-cyber/20 rounded text-left transition-colors">
                        <Download size={16} className="text-gx-cyber" />
                        <span className="font-tech text-sm">Export .ydk</span>
                    </button>
                    
                    <label className="flex items-center gap-3 text-slate-200 p-3 hover:bg-gx-cyber/20 rounded text-left transition-colors cursor-pointer">
                        <Upload size={16} className="text-gx-cyber" />
                        <span className="font-tech text-sm">Import .ydk</span>
                        <input type="file" accept=".ydk" className="hidden" onChange={(e) => { handleImport(e); setShowMobileMenu(false); }} />
                    </label>
                </div>
                </>
            )}
        </div>
      </header>

      {/* --- Main Workspace --- */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Left: Deck Panel */}
        <div className={`flex-1 flex flex-col min-w-0 bg-gx-dark border-r border-gx-cyber/20 relative transition-all duration-300 ${mobileTab === 'deck' ? 'flex' : 'hidden md:flex'}`}>
            {/* Deck Stats & Tabs */}
            <div className="p-3 bg-gx-panel/50 border-b border-gx-cyber/20 backdrop-blur-sm">
               <div className="flex justify-between items-center mb-2">
                 <input
                   value={activeDeck.name}
                   onChange={(e) => updateDeck({ ...activeDeck, name: e.target.value })}
                   className="bg-transparent text-xl font-display text-white focus:outline-none w-full border-b border-transparent focus:border-gx-ra transition-colors placeholder-white/20"
                   placeholder="DECK NAME"
                 />
                 <span className={`font-tech text-xs px-2 py-0.5 border ${stats.total >= 40 && stats.total <= 60 ? 'border-gx-cyber text-gx-cyber' : 'border-gx-slifer text-gx-slifer'}`}>
                   {stats.total}/60
                 </span>
               </div>
               
               {/* Stats & View Toggles */}
               <div className="flex justify-between items-center mb-3 px-1">
                 <div className="flex gap-3 text-[10px] xs:text-xs font-tech tracking-wider">
                   <span className="text-orange-400">MON: {stats.monsters}</span>
                   <span className="text-emerald-400">SPL: {stats.spells}</span>
                   <span className="text-pink-400">TRP: {stats.traps}</span>
                 </div>
                 
                 <div className="flex gap-0.5 bg-black/40 rounded p-0.5 border border-gx-cyber/20">
                    <button 
                       onClick={() => setViewMode('list')}
                       className={`p-1.5 rounded transition-all ${viewMode === 'list' ? 'bg-gx-cyber text-black shadow-neon-blue' : 'text-slate-500 hover:text-slate-300'}`}
                       title="List View"
                    >
                       <List size={12} />
                    </button>
                    <button 
                       onClick={() => setViewMode('grid')}
                       className={`p-1.5 rounded transition-all ${viewMode === 'grid' ? 'bg-gx-cyber text-black shadow-neon-blue' : 'text-slate-500 hover:text-slate-300'}`}
                       title="Grid View"
                    >
                       <LayoutGrid size={12} />
                    </button>
                    <button 
                       onClick={() => setViewMode('compact')}
                       className={`p-1.5 rounded transition-all ${viewMode === 'compact' ? 'bg-gx-cyber text-black shadow-neon-blue' : 'text-slate-500 hover:text-slate-300'}`}
                       title="Compact View"
                    >
                       <Grid3x3 size={12} />
                    </button>
                 </div>
               </div>

               <div className="flex gap-1">
                  {(['main', 'extra', 'side'] as DeckSection[]).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveDeckTab(tab)}
                      className={`flex-1 py-2 md:py-1 text-sm font-bold skew-x-[-10deg] border-t-2 transition-all ${activeDeckTab === tab ? 'bg-gx-obelisk/20 border-gx-obelisk text-white shadow-[0_-5px_10px_rgba(37,99,235,0.2)]' : 'bg-black/40 border-transparent text-slate-500 hover:text-slate-300'}`}
                    >
                      <span className="block skew-x-[10deg] uppercase">{tab} ({activeDeck[tab].length})</span>
                    </button>
                  ))}
               </div>
            </div>

            {/* Deck Grid */}
            <div className="flex-1 overflow-y-auto p-2 sm:p-4 custom-scrollbar bg-[linear-gradient(rgba(5,5,16,0.9),rgba(5,5,16,0.9)),url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] pb-20 md:pb-4">
                {activeDeck[activeDeckTab].length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-gx-cyber/30">
                    <Hexagon className="w-16 h-16 mb-4 animate-pulse opacity-20" />
                    <p className="font-tech text-sm tracking-widest">NO DATA</p>
                  </div>
                ) : (
                  <div className={`
                      ${viewMode === 'list' ? 'flex flex-col gap-1' : ''}
                      ${viewMode === 'grid' ? 'grid grid-cols-3 xs:grid-cols-4 sm:grid-cols-5 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-2' : ''}
                      ${viewMode === 'compact' ? 'grid grid-cols-5 xs:grid-cols-6 sm:grid-cols-8 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-1' : ''}
                  `}>
                    {activeDeck[activeDeckTab].map((card, idx) => (
                      <div key={`${card.id}-${idx}`} className="relative group">
                         <CardItem 
                            card={card} 
                            onClick={() => { setSelectedCard(card); setIsModalOpen(true); }}
                            onContextMenu={(e) => { e.preventDefault(); removeCardFromDeckByIndex(idx, activeDeckTab); }}
                            isDeckView
                            viewMode={viewMode}
                         />
                         {/* Desktop Hover Remove Button - Only in Grid/Compact modes for cleaner list view (context menu works) */}
                         {viewMode !== 'list' && (
                             <button 
                                onClick={(e) => { e.stopPropagation(); removeCardFromDeckByIndex(idx, activeDeckTab); }}
                                className="hidden md:flex absolute -top-1 -right-1 bg-gx-slifer text-white w-5 h-5 items-center justify-center clip-path-polygon-[100%_0,100%_100%,0_0] hover:bg-red-500 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                                title="Remove"
                             >
                               <span className="absolute top-0 right-0.5 text-[10px] font-bold">×</span>
                             </button>
                         )}
                      </div>
                    ))}
                  </div>
                )}
            </div>
        </div>

        {/* Right: Search Panel */}
        <div className={`flex flex-col border-l border-gx-cyber/20 bg-gx-panel/80 shrink-0 shadow-2xl z-10 transition-all duration-300 ${mobileTab === 'search' ? 'flex w-full' : 'hidden md:flex md:w-80 lg:w-96'}`}>
          {/* Search Header */}
          <div className="p-4 border-b border-gx-cyber/20 bg-gx-panel space-y-3">
             <div className="flex gap-2">
                <div className="relative flex-1 group">
                   <div className="absolute inset-0 bg-gx-cyber/20 blur-md rounded opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
                   <input
                    type="text"
                    className="relative w-full bg-black/60 border border-gx-cyber/40 text-gx-cyber placeholder-gx-cyber/30 text-sm px-3 py-2 outline-none focus:border-gx-cyber clip-path-polygon-[10px_0,100%_0,100%_100%,0_100%,0_10px] font-tech appearance-none"
                    placeholder="ACCESS DATABASE..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && performSearch(searchQuery, 0, false, filters)}
                   />
                </div>
                <button 
                  onClick={() => setShowFilters(!showFilters)}
                  className={`px-3 border border-gx-cyber/40 hover:bg-gx-cyber/20 transition-colors ${showFilters ? 'bg-gx-cyber/20' : ''} clip-path-polygon-[0_0,100%_0,100%_calc(100%-10px),calc(100%-10px)_100%,0_100%]`}
                >
                  <Filter className="w-5 h-5 text-gx-cyber" />
                </button>
             </div>
             
             {/* DB View Toggles */}
             <div className="flex justify-between items-center">
               <div className="flex gap-0.5 bg-black/40 rounded p-0.5 border border-gx-cyber/20">
                  <button 
                     onClick={() => setDbViewMode('list')}
                     className={`p-1.5 rounded transition-all ${dbViewMode === 'list' ? 'bg-gx-cyber text-black shadow-neon-blue' : 'text-slate-500 hover:text-slate-300'}`}
                     title="List View"
                  >
                     <List size={12} />
                  </button>
                  <button 
                     onClick={() => setDbViewMode('grid')}
                     className={`p-1.5 rounded transition-all ${dbViewMode === 'grid' ? 'bg-gx-cyber text-black shadow-neon-blue' : 'text-slate-500 hover:text-slate-300'}`}
                     title="Grid View"
                  >
                     <LayoutGrid size={12} />
                  </button>
                  <button 
                     onClick={() => setDbViewMode('compact')}
                     className={`p-1.5 rounded transition-all ${dbViewMode === 'compact' ? 'bg-gx-cyber text-black shadow-neon-blue' : 'text-slate-500 hover:text-slate-300'}`}
                     title="Compact View"
                  >
                     <Grid3x3 size={12} />
                  </button>
               </div>
               {searchResults.length > 0 && <span className="text-[10px] font-tech text-gx-cyber tracking-wider">{searchResults.length} RES</span>}
             </div>

            {/* Tech Filters */}
            {showFilters && (
                <div className="grid grid-cols-2 gap-2 pt-1 animate-in slide-in-from-top-2 duration-200">
                   {[
                     { k: 'type', o: ['Monster', 'Spell', 'Trap'], l: 'TYPE' },
                     { k: 'attribute', o: ATTRIBUTES, l: 'ATTR' },
                   ].map(f => (
                     <select 
                       key={f.k} 
                       onChange={(e) => updateFilter(f.k as any, e.target.value)}
                       className="bg-black/50 border border-gx-cyber/30 text-xs text-gx-cyber py-1 px-2 font-tech focus:border-gx-cyber outline-none"
                     >
                        <option value="">ALL {f.l}</option>
                        {f.o.map(v => <option key={v} value={v}>{v}</option>)}
                     </select>
                   ))}
                   <select 
                      onChange={(e) => updateFilter('level', e.target.value)}
                      className="bg-black/50 border border-gx-cyber/30 text-xs text-gx-cyber py-1 px-2 font-tech outline-none"
                   >
                     <option value="">LEVEL</option>
                     {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                   </select>
                   <button onClick={() => setFilters({ type: '', attribute: '', race: '', frameType: '', level: '' })} className="text-[10px] text-gx-slifer font-tech border border-gx-slifer/30 hover:bg-gx-slifer/10">RESET</button>
                </div>
            )}
          </div>

          {/* Results */}
          <div className="flex-1 overflow-y-auto p-2 custom-scrollbar pb-24 md:pb-2">
            {isSearching && searchResults.length === 0 ? (
               <div className="flex flex-col items-center justify-center p-8 text-gx-cyber">
                 <RefreshCw className="animate-spin w-8 h-8 mb-2" />
                 <span className="font-tech text-xs tracking-widest">SCANNING...</span>
               </div>
            ) : (
              <>
              <div className={`
                  ${dbViewMode === 'list' ? 'flex flex-col gap-1' : ''}
                  ${dbViewMode === 'grid' ? 'grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-3 gap-2' : ''}
                  ${dbViewMode === 'compact' ? 'grid grid-cols-4 xs:grid-cols-5 sm:grid-cols-6 md:grid-cols-5 gap-1' : ''}
              `}>
                {searchResults.map((card, index) => {
                  const inDeckCount = [...activeDeck.main, ...activeDeck.extra, ...activeDeck.side].filter(c => c.id === card.id).length;
                  return (
                    <div key={`${card.id}-${index}`} className="relative group">
                      <CardItem 
                          card={card} 
                          onClick={() => { setSelectedCard(card); setIsModalOpen(true); }}
                          count={inDeckCount}
                          viewMode={dbViewMode}
                      />
                      {/* Desktop Hover Add - Only in Grid/Compact */}
                      {dbViewMode !== 'list' && (
                          <button 
                            className="hidden md:block absolute bottom-0 right-0 bg-gx-cyber/90 text-black p-1 clip-path-polygon-[10px_0,100%_0,100%_100%,0_100%] opacity-0 group-hover:opacity-100 hover:scale-110 transition-all z-10 shadow-neon-blue"
                            onClick={(e) => { e.stopPropagation(); addCardToDeck(card, 'main'); }}
                          >
                            <Plus size={16} />
                          </button>
                      )}
                    </div>
                  );
                })}
              </div>
              
              {/* Load More / Infinite Scroll Area */}
              {searchMeta && searchMeta.rows_remaining > 0 && (
                 <div ref={observerTarget} className="py-8 flex justify-center w-full">
                    {isSearching && (
                        <div className="flex items-center gap-2 text-gx-cyber animate-pulse">
                            <RefreshCw className="animate-spin w-4 h-4" />
                            <span className="font-tech text-xs tracking-widest">LOADING MORE...</span>
                        </div>
                    )}
                 </div>
              )}
              </>
            )}
          </div>
        </div>

      </div>

      {/* Mobile Bottom Nav - Safe Area Aware */}
      <div className="md:hidden shrink-0 h-16 bg-gx-panel border-t border-gx-cyber/30 flex items-center justify-around z-30 pb-safe relative">
         <button onClick={() => setMobileTab('deck')} className={`flex-1 flex flex-col items-center justify-center h-full ${mobileTab === 'deck' ? 'text-gx-cyber bg-gx-cyber/5' : 'text-slate-600'}`}>
            <Layers className="w-5 h-5 mb-1" />
            <span className="text-[10px] font-tech tracking-wider">DECK</span>
         </button>
         <button onClick={() => setMobileTab('search')} className={`flex-1 flex flex-col items-center justify-center h-full ${mobileTab === 'search' ? 'text-gx-cyber bg-gx-cyber/5' : 'text-slate-600'}`}>
            <Search className="w-5 h-5 mb-1" />
            <span className="text-[10px] font-tech tracking-wider">DB</span>
         </button>
      </div>

      {/* --- Overlays --- */}

      {/* Deck Manager Modal */}
      {showDeckManager && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-gx-panel border border-gx-cyber/50 w-full max-w-md p-6 relative gx-panel shadow-neon-blue animate-in zoom-in-95 duration-200">
               <h2 className="text-xl font-display text-white mb-4 border-b border-gx-cyber/30 pb-2">DECK STORAGE</h2>
               <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar mb-4">
                  {Object.values(decks).map((d: Deck) => (
                     <div key={d.id} className={`flex justify-between items-center p-2 border ${activeDeckId === d.id ? 'border-gx-cyber bg-gx-cyber/10' : 'border-slate-800 bg-black/40'}`}>
                        <div onClick={() => { setActiveDeckId(d.id); setShowDeckManager(false); }} className="flex-1 cursor-pointer">
                           <div className="font-bold text-white font-tech">{d.name}</div>
                           <div className="text-xs text-slate-500">{d.main.length} Cards</div>
                        </div>
                        <button onClick={() => deleteDeck(d.id)} className="text-gx-slifer hover:bg-gx-slifer/10 p-2"><Trash2 size={16}/></button>
                     </div>
                  ))}
               </div>
               <div className="flex gap-2">
                 <button onClick={createNewDeck} className="flex-1 bg-gx-cyber/80 hover:bg-gx-cyber text-black font-bold py-2 font-tech gx-button">NEW DECK</button>
                 <button onClick={() => setShowDeckManager(false)} className="flex-1 border border-slate-600 hover:border-white text-slate-300 font-bold py-2 font-tech gx-button">CLOSE</button>
               </div>
            </div>
         </div>
      )}

      {/* Draw Simulator Modal */}
      {showDrawSim && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4" onClick={() => setShowDrawSim(false)}>
           <div className="w-full max-w-4xl" onClick={e => e.stopPropagation()}>
              <h2 className="text-center font-display text-2xl text-gx-ra mb-6 animate-pulse">OPENING HAND</h2>
              <div className="flex justify-center gap-2 sm:gap-4 overflow-x-auto pb-4">
                 {testHand.map((card, i) => (
                    <div key={i} className="w-1/3 sm:w-1/5 max-w-[150px] animate-in slide-in-from-bottom-10 fade-in" style={{ animationDelay: `${i * 100}ms` }}>
                       <CardItem card={card} />
                    </div>
                 ))}
              </div>
              <div className="flex justify-center mt-4 gap-4">
                 <button onClick={drawTestHand} className="bg-gx-obelisk hover:bg-blue-400 text-white px-6 py-2 font-tech font-bold gx-button shadow-neon-blue">REDRAW</button>
                 <button onClick={() => setShowDrawSim(false)} className="border border-white/20 text-white px-6 py-2 font-tech gx-button hover:bg-white/10">CLOSE</button>
              </div>
           </div>
        </div>
      )}

      {/* Mobile-Optimized Detail Modal */}
      <CardDetailModal 
        card={selectedCard}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddToDeck={addCardToDeck}
        onRemoveFromDeck={removeCardFromDeckByObj}
        currentCounts={selectedCard ? getCardCounts(selectedCard.id) : undefined}
      />
      
      {/* AI Agent */}
      <ChatBot onExecuteTool={handleAIToolCall} />
    </div>
  );
};