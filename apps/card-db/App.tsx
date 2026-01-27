
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, LayoutGrid, List, SlidersHorizontal, ArrowDownAZ, ArrowUpAZ, RefreshCw } from 'lucide-react';
import { useCardCache } from './hooks/useCardCache';
import { useCardSearch } from './hooks/useCardSearch';
import { useCardSelection } from './hooks/useCardSelection';
import { SearchBar } from './components/SearchBar';
import { FilterPanel } from './components/FilterPanel';
import { CardItem } from './components/CardItem';
import { CardDetails } from './components/CardDetails';
import { LoadingSpinner } from '../../shared/components/LoadingSpinner';
import { ErrorBoundary } from '../../shared/components/ErrorBoundary';

import './styles/card-db.css';

const CardDatabase: React.FC = () => {
  const navigate = useNavigate();
  const { cards, loading, error, reload } = useCardCache();
  const { 
    query, setQuery, 
    filters, setFilter, clearFilters,
    filteredCards, resultCount,
    sortBy, setSortBy, sortOrder, setSortOrder
  } = useCardSearch(cards);
  
  const { addToDeckBuilder } = useCardSelection();
  
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCard, setSelectedCard] = useState<any>(null);

  const handleAdd = (card: any, e?: React.MouseEvent) => {
    e?.stopPropagation();
    addToDeckBuilder(card);
  };

  if (error) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-slate-950 text-red-400 p-8 text-center">
         <h2 className="text-2xl font-display mb-4">CONNECTION FAILURE</h2>
         <p className="mb-6 text-slate-500 font-tech">{error}</p>
         <button onClick={reload} className="px-6 py-2 bg-red-900/30 border border-red-500/50 rounded hover:bg-red-900/50 transition-colors">
            RETRY UPLINK
         </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[100dvh] bg-slate-950 overflow-hidden font-sans">
       {/* Header */}
       <header className="h-14 bg-gx-panel border-b border-cyan-900/30 flex items-center justify-between px-4 shrink-0 shadow-lg z-20">
          <div className="flex items-center gap-4">
             <button onClick={() => navigate('/')} className="text-cyan-600 hover:text-white transition-colors">
               <ArrowLeft size={24} />
             </button>
             <div>
                <h1 className="text-xl font-display text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 tracking-wider">
                   CARD DATABASE
                </h1>
                <div className="text-[10px] text-cyan-800 font-tech tracking-[0.2em]">ACCESSING MAINFRAME</div>
             </div>
          </div>
          <div className="flex items-center gap-2">
             <button 
                onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')} 
                className="p-2 text-cyan-600 hover:bg-cyan-900/20 rounded"
                title="Sort Order"
             >
                {sortOrder === 'asc' ? <ArrowDownAZ size={18} /> : <ArrowUpAZ size={18} />}
             </button>
             <div className="h-4 w-px bg-cyan-900/50 mx-1" />
             <button 
                onClick={() => setViewMode('grid')} 
                className={`p-2 rounded ${viewMode === 'grid' ? 'text-cyan-400 bg-cyan-900/20' : 'text-slate-500 hover:text-slate-300'}`}
             >
                <LayoutGrid size={18} />
             </button>
             <button 
                onClick={() => setViewMode('list')} 
                className={`p-2 rounded ${viewMode === 'list' ? 'text-cyan-400 bg-cyan-900/20' : 'text-slate-500 hover:text-slate-300'}`}
             >
                <List size={18} />
             </button>
          </div>
       </header>

       {/* Main Content */}
       <div className="flex-1 flex overflow-hidden">
          {/* Filters Sidebar (Desktop) */}
          <div className={`
             fixed inset-y-0 left-0 z-30 w-64 bg-gx-panel border-r border-cyan-900/30 transform transition-transform duration-300 
             md:relative md:translate-x-0
             ${showFilters ? 'translate-x-0' : '-translate-x-full'}
          `}>
              <FilterPanel filters={filters} setFilter={setFilter} clearFilters={clearFilters} />
              {/* Mobile Close */}
              <button 
                onClick={() => setShowFilters(false)} 
                className="md:hidden absolute top-2 right-2 p-2 text-slate-500"
              >
                 <ArrowLeft size={16} />
              </button>
          </div>

          {/* Overlay for mobile filters */}
          {showFilters && <div className="fixed inset-0 bg-black/50 z-20 md:hidden" onClick={() => setShowFilters(false)} />}

          {/* Right Content */}
          <div className="flex-1 flex flex-col min-w-0 bg-slate-900/20">
             <div className="flex gap-2 p-2 md:hidden">
                 <button 
                   onClick={() => setShowFilters(true)}
                   className="flex items-center gap-2 px-3 py-2 bg-slate-800 border border-slate-700 rounded text-slate-300 text-xs font-tech"
                 >
                    <SlidersHorizontal size={14} /> FILTERS
                 </button>
                 <div className="flex-1">
                    <SearchBar value={query} onChange={setQuery} count={resultCount} />
                 </div>
             </div>
             
             <div className="hidden md:block">
                 <SearchBar value={query} onChange={setQuery} count={resultCount} />
             </div>

             {/* Results */}
             <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                {loading ? (
                   <div className="h-full flex flex-col items-center justify-center">
                      <LoadingSpinner size="lg" text="DOWNLOADING CARD DATA..." />
                   </div>
                ) : filteredCards.length === 0 ? (
                   <div className="h-full flex flex-col items-center justify-center text-slate-600">
                      <RefreshCw size={48} className="mb-4 opacity-20" />
                      <p className="font-tech text-sm">NO RESULTS FOUND</p>
                   </div>
                ) : (
                   viewMode === 'grid' ? (
                     <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                        {/* Virtualization recommended for large lists, simple map for demo */}
                        {filteredCards.slice(0, 100).map((card) => (
                           <CardItem 
                             key={card.id} 
                             card={card} 
                             viewMode="grid" 
                             onClick={setSelectedCard} 
                             onAdd={handleAdd}
                           />
                        ))}
                        {filteredCards.length > 100 && (
                            <div className="col-span-full py-8 text-center text-slate-500 font-tech text-xs">
                               DISPLAYING FIRST 100 RESULTS. REFINE SEARCH.
                            </div>
                        )}
                     </div>
                   ) : (
                     <div className="flex flex-col gap-2">
                        {filteredCards.slice(0, 100).map((card) => (
                           <CardItem 
                             key={card.id} 
                             card={card} 
                             viewMode="list" 
                             onClick={setSelectedCard} 
                             onAdd={handleAdd}
                           />
                        ))}
                        {filteredCards.length > 100 && (
                            <div className="py-8 text-center text-slate-500 font-tech text-xs">
                               DISPLAYING FIRST 100 RESULTS. REFINE SEARCH.
                            </div>
                        )}
                     </div>
                   )
                )}
             </div>
          </div>
       </div>

       <CardDetails 
          card={selectedCard} 
          isOpen={!!selectedCard} 
          onClose={() => setSelectedCard(null)} 
          onAdd={handleAdd}
       />
    </div>
  );
};

export default () => (
    <ErrorBoundary>
        <CardDatabase />
    </ErrorBoundary>
);
