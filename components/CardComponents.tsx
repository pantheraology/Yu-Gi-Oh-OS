import React, { useState } from 'react';
import { Card } from '../types';
import { Sparkles, X, BrainCircuit, Globe, BookOpen, ExternalLink, Loader2, Trash2, PlusCircle, MinusCircle } from 'lucide-react';
import { getCardStrategy, getDeepCardAnalysis, getCardRulings, GroundingSource } from '../services/api';

// --- Small Card Item (for grids/lists) ---

interface CardItemProps {
  card: Card;
  onClick?: (card: Card) => void;
  onContextMenu?: (e: React.MouseEvent, card: Card) => void;
  count?: number; // How many copies in deck
  isDeckView?: boolean;
  viewMode?: 'grid' | 'compact' | 'list';
}

export const CardItem: React.FC<CardItemProps> = ({ card, onClick, onContextMenu, count, isDeckView, viewMode = 'grid' }) => {
  const handleContextMenu = (e: React.MouseEvent) => {
    if (onContextMenu) {
      e.preventDefault();
      onContextMenu(e, card);
    }
  };

  if (viewMode === 'list') {
    return (
      <div 
        className="flex items-center gap-3 p-2 bg-slate-900/60 border border-slate-800 rounded hover:border-gx-cyber/50 hover:bg-slate-800 transition-colors cursor-pointer group relative active:scale-[0.99] select-none"
        onClick={() => onClick && onClick(card)}
        onContextMenu={handleContextMenu}
      >
        <img 
          src={card.card_images[0].image_url_small} 
          alt={card.name} 
          className="h-12 w-9 object-cover rounded border border-slate-700"
          loading="lazy"
        />
        <div className="flex-1 min-w-0 flex flex-col justify-center">
           <h4 className="font-bold text-slate-200 text-sm truncate font-display tracking-wide">{card.name}</h4>
           <div className="flex items-center gap-2 text-[10px] text-slate-400 font-tech">
              <span className="uppercase text-gx-cyber">{card.type}</span>
              {card.attribute && <span className="text-slate-500">| {card.attribute}</span>}
              {(card.atk !== undefined) && <span className="text-slate-500">| ATK {card.atk}</span>}
           </div>
        </div>
        
        {/* Count Badge for List View (Mainly for Search) */}
        {count !== undefined && count > 0 && (
          <div className="bg-gx-obelisk text-white text-xs font-bold px-2 py-1 rounded font-tech shadow-neon-blue">
            x{count}
          </div>
        )}

        {/* Deck View: Remove Button on Hover (List View) */}
        {isDeckView && (
           <div className="md:opacity-0 md:group-hover:opacity-100 transition-opacity">
              {/* Using a subtle indicator or relying on context menu. Adding a small remove icon for utility. */}
              {/* Since logic for removal is in parent, we won't add a button here unless passed as prop. 
                  Keeping it clean as requested. */}
           </div>
        )}
      </div>
    );
  }

  // Grid / Compact View (Image only)
  return (
    <div 
      className={`relative group cursor-pointer aspect-[2/3] select-none active:scale-95 transition-transform duration-100 ${isDeckView ? 'w-full' : ''}`}
      onClick={() => onClick && onClick(card)}
      onContextMenu={handleContextMenu}
    >
      <img 
        src={card.card_images[0].image_url_small} 
        alt={card.name} 
        className="w-full h-full object-cover rounded shadow-md border border-slate-700 md:group-hover:border-blue-500 card-hover"
        loading="lazy"
      />
      
      {/* Count Badge for Deck View - Always visible */}
      {count !== undefined && count > 0 && (
        <div className="absolute top-1 right-1 bg-blue-600 text-white text-xs font-bold w-6 h-6 flex items-center justify-center rounded-full shadow-lg border border-white/20 z-10 font-tech">
          {count}
        </div>
      )}
      
      {/* Type Badge (Simple overlay) */}
      <div className="absolute inset-0 bg-black/60 opacity-0 md:group-hover:opacity-100 transition-opacity rounded flex items-center justify-center pointer-events-none">
        <span className="text-white text-xs font-semibold px-2 text-center">{card.type}</span>
      </div>
    </div>
  );
};

// --- Card Detail Modal ---

interface DeckCounts {
  main: number;
  extra: number;
  side: number;
}

interface CardDetailModalProps {
  card: Card | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToDeck: (card: Card, section: 'main' | 'extra' | 'side') => void;
  onRemoveFromDeck?: (card: Card, section: 'main' | 'extra' | 'side') => void; // Added for mobile management
  currentCounts?: DeckCounts; // To show current state
}

type AIView = 'none' | 'strategy' | 'deep' | 'rulings';

export const CardDetailModal: React.FC<CardDetailModalProps> = ({ 
  card, isOpen, onClose, onAddToDeck, onRemoveFromDeck, currentCounts = { main: 0, extra: 0, side: 0 } 
}) => {
  const [activeAIView, setActiveAIView] = useState<AIView>('none');
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<string>('');
  const [sources, setSources] = useState<GroundingSource[]>([]);

  React.useEffect(() => {
    if (isOpen) {
      setActiveAIView('none');
      setContent('');
      setSources([]);
      setLoading(false);
    }
  }, [isOpen, card]);

  if (!isOpen || !card) return null;

  const isExtraDeck = card.type.includes("Fusion") || card.type.includes("Synchro") || card.type.includes("XYZ") || card.type.includes("Link");

  const handleFetchAI = async (view: AIView) => {
    if (loading) return;
    setActiveAIView(view);
    setLoading(true);
    setContent('');
    setSources([]);

    let result = "";
    if (view === 'strategy') {
      result = await getCardStrategy(card);
    } else if (view === 'deep') {
      result = await getDeepCardAnalysis(card);
    } else if (view === 'rulings') {
      const data = await getCardRulings(card);
      result = data.text;
      setSources(data.sources);
    }

    setContent(result);
    setLoading(false);
  };

  const ActionRow = ({ section, count, disabled }: { section: 'main' | 'extra' | 'side', count: number, disabled: boolean }) => (
    <div className={`flex items-center justify-between bg-slate-900/50 p-2 rounded border border-slate-700/50 ${disabled ? 'opacity-50 pointer-events-none' : ''}`}>
      <span className="text-xs font-bold uppercase text-slate-400 w-12">{section}</span>
      
      <div className="flex items-center gap-3">
        {onRemoveFromDeck && (
          <button 
            onClick={() => onRemoveFromDeck(card, section)}
            disabled={count === 0}
            className={`p-2 rounded-full transition-colors ${count > 0 ? 'bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white' : 'text-slate-600'}`}
          >
            <MinusCircle size={18} />
          </button>
        )}
        
        <span className="text-lg font-display text-white w-6 text-center">{count}</span>
        
        <button 
          onClick={() => onAddToDeck(card, section)}
          disabled={count >= 3}
          className={`p-2 rounded-full transition-colors ${count < 3 ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white' : 'text-slate-600'}`}
        >
          <PlusCircle size={18} />
        </button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-0 md:p-4" onClick={onClose}>
      <div 
        className="bg-slate-900 md:border md:border-slate-700 md:rounded-xl w-full max-w-4xl h-[100dvh] md:h-auto md:max-h-[85vh] overflow-hidden flex flex-col md:flex-row shadow-2xl animate-in fade-in zoom-in-95 duration-200" 
        onClick={e => e.stopPropagation()}
      >
        {/* Mobile Close Button (Top Right) */}
        <button onClick={onClose} className="md:hidden absolute top-4 right-4 z-20 bg-black/50 text-white p-2 rounded-full backdrop-blur">
            <X size={20} />
        </button>

        {/* Left: Image */}
        <div className="w-full md:w-1/3 bg-slate-950 flex items-center justify-center p-6 md:p-6 shrink-0 relative">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900 md:hidden pointer-events-none"></div>
          <img 
            src={card.card_images[0].image_url} 
            alt={card.name} 
            className="rounded-lg shadow-xl max-h-[35vh] md:max-h-[50vh] object-contain relative z-10"
          />
        </div>

        {/* Right: Info */}
        <div className="flex-1 flex flex-col overflow-hidden bg-slate-900 relative">
          
          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-6 pb-24 md:pb-6">
            <div className="hidden md:flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold text-white font-display tracking-wide">{card.name}</h2>
                <div className="flex gap-2 mt-1">
                  <span className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded border border-slate-700 font-tech">{card.type}</span>
                  {card.attribute && <span className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded border border-slate-700 font-tech">{card.attribute}</span>}
                </div>
              </div>
              <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Mobile Title */}
            <div className="md:hidden mb-4">
               <h2 className="text-xl font-bold text-white font-display">{card.name}</h2>
               <p className="text-xs text-gx-cyber font-tech mt-1">{card.type} / {card.attribute}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4 text-sm text-slate-300 bg-slate-800/50 p-3 rounded-lg border border-slate-700/30">
              {card.level && <div><span className="text-slate-500 text-xs uppercase">Level/Rank</span> <div className="text-white font-display text-lg">{card.level}</div></div>}
              {card.atk !== undefined && <div><span className="text-slate-500 text-xs uppercase">ATK</span> <div className="text-red-400 font-display text-lg">{card.atk}</div></div>}
              {card.def !== undefined && <div><span className="text-slate-500 text-xs uppercase">DEF</span> <div className="text-blue-400 font-display text-lg">{card.def}</div></div>}
              {card.linkval !== undefined && <div><span className="text-slate-500 text-xs uppercase">Link</span> <div className="text-blue-400 font-display text-lg">{card.linkval}</div></div>}
            </div>

            <div className="prose prose-invert prose-sm mb-6 max-w-none">
              <h3 className="text-xs font-bold text-slate-500 uppercase mb-2 flex items-center gap-2 font-tech">
                 <BookOpen size={14} /> Card Text
              </h3>
              <p className="whitespace-pre-wrap text-slate-200 leading-relaxed bg-black/20 p-3 rounded border border-slate-700/50 text-sm">{card.desc}</p>
            </div>

            {/* AI Section */}
            <div className="mb-2 bg-slate-900/50 border border-indigo-900/50 rounded-lg overflow-hidden">
               {/* AI Tabs */}
               <div className="flex border-b border-indigo-900/50 bg-indigo-950/20">
                  <button 
                    onClick={() => handleFetchAI('strategy')}
                    className={`flex-1 py-3 md:py-2 text-xs font-bold uppercase flex items-center justify-center gap-1 md:gap-2 transition-colors ${activeAIView === 'strategy' ? 'bg-indigo-600 text-white' : 'text-indigo-300 hover:bg-indigo-900/40'}`}
                  >
                    <Sparkles size={14} /> <span className="hidden xs:inline">Strategy</span>
                  </button>
                  <button 
                    onClick={() => handleFetchAI('deep')}
                    className={`flex-1 py-3 md:py-2 text-xs font-bold uppercase flex items-center justify-center gap-1 md:gap-2 transition-colors ${activeAIView === 'deep' ? 'bg-purple-600 text-white' : 'text-purple-300 hover:bg-purple-900/40'}`}
                  >
                    <BrainCircuit size={14} /> <span className="hidden xs:inline">Analysis</span>
                  </button>
                  <button 
                    onClick={() => handleFetchAI('rulings')}
                    className={`flex-1 py-3 md:py-2 text-xs font-bold uppercase flex items-center justify-center gap-1 md:gap-2 transition-colors ${activeAIView === 'rulings' ? 'bg-emerald-600 text-white' : 'text-emerald-300 hover:bg-emerald-900/40'}`}
                  >
                    <Globe size={14} /> <span className="hidden xs:inline">Rulings</span>
                  </button>
               </div>
               
               {/* AI Content */}
               {(activeAIView !== 'none' || loading) && (
                 <div className="p-4 bg-indigo-950/10 min-h-[120px]">
                   {loading ? (
                      <div className="flex flex-col items-center justify-center h-full py-4 text-indigo-300">
                         <Loader2 className="w-6 h-6 animate-spin mb-2" />
                         <span className="text-xs font-medium font-tech">
                           {activeAIView === 'deep' ? 'THINKING DEEPLY...' : 'ACCESSING ARCHIVE...'}
                         </span>
                      </div>
                   ) : (
                      <div className="animate-in fade-in duration-300">
                          <div className="text-sm text-slate-200 space-y-2 leading-relaxed" 
                               dangerouslySetInnerHTML={{ __html: content.replace(/\n/g, '<br/>').replace(/\*\*(.*?)\*\*/g, '<strong class="text-indigo-300">$1</strong>') }} 
                          />
                          
                          {/* Sources for Rulings */}
                          {sources.length > 0 && (
                            <div className="mt-4 pt-3 border-t border-slate-700/50">
                               <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Sources</h4>
                               <ul className="space-y-1">
                                 {sources.map((source, i) => (
                                   <li key={i}>
                                     <a href={source.uri} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-blue-400 hover:underline truncate">
                                       <ExternalLink size={10} /> {source.title || source.uri}
                                     </a>
                                   </li>
                                 ))}
                               </ul>
                            </div>
                          )}
                      </div>
                   )}
                 </div>
               )}
            </div>
          </div>

          {/* Sticky Actions Footer */}
          <div className="absolute bottom-0 left-0 right-0 p-4 bg-slate-900 border-t border-gx-cyber/30 backdrop-blur-lg pb-safe">
            <div className="grid grid-cols-1 gap-2">
               {!isExtraDeck && (
                 <ActionRow section="main" count={currentCounts.main} disabled={false} />
               )}
               {isExtraDeck && (
                 <ActionRow section="extra" count={currentCounts.extra} disabled={false} />
               )}
               <ActionRow section="side" count={currentCounts.side} disabled={false} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};