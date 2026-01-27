
import React from 'react';
import { Card } from '../types/card.types';
import { Plus } from 'lucide-react';

interface CardItemProps {
  card: Card;
  viewMode: 'grid' | 'list';
  onClick: (card: Card) => void;
  onAdd: (card: Card, e: React.MouseEvent) => void;
}

export const CardItem: React.FC<CardItemProps> = React.memo(({ card, viewMode, onClick, onAdd }) => {
  if (viewMode === 'list') {
    return (
      <div 
        onClick={() => onClick(card)}
        className="flex items-center gap-3 p-2 bg-slate-900/60 border border-slate-800 rounded hover:border-cyan-500/50 hover:bg-slate-800 transition-all cursor-pointer group active:scale-[0.99] select-none"
      >
        <img 
          src={card.card_images[0]?.image_url_small} 
          alt={card.name} 
          className="h-12 w-9 object-cover rounded border border-slate-700"
          loading="lazy"
        />
        <div className="flex-1 min-w-0 flex flex-col justify-center">
           <h4 className="font-bold text-slate-200 text-sm truncate font-display tracking-wide group-hover:text-cyan-400 transition-colors">{card.name}</h4>
           <div className="flex items-center gap-2 text-[10px] text-slate-400 font-tech">
              <span className="uppercase text-cyan-600">{card.type}</span>
              {card.attribute && <span className="text-slate-500">| {card.attribute}</span>}
              {(card.atk !== undefined) && <span className="text-slate-500">| ATK {card.atk}</span>}
           </div>
        </div>
        <button 
           onClick={(e) => onAdd(card, e)}
           className="p-2 text-slate-500 hover:text-emerald-400 hover:bg-emerald-900/20 rounded transition-colors"
           title="Add to Deck"
        >
           <Plus size={18} />
        </button>
      </div>
    );
  }

  // Grid View
  return (
    <div 
      className="relative group cursor-pointer aspect-[2/3] select-none active:scale-95 transition-transform duration-100"
      onClick={() => onClick(card)}
    >
      <img 
        src={card.card_images[0]?.image_url_small} 
        alt={card.name} 
        className="w-full h-full object-cover rounded shadow-md border border-slate-700 group-hover:border-cyan-500 transition-colors"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded flex flex-col items-center justify-center pointer-events-none p-2 text-center">
        <span className="text-cyan-400 font-bold font-display text-sm mb-1">{card.name}</span>
        <span className="text-white text-xs">{card.type}</span>
      </div>
      <button 
        className="absolute top-1 right-1 bg-emerald-600 text-white p-1.5 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-emerald-500 hover:scale-110 z-10"
        onClick={(e) => onAdd(card, e)}
      >
        <Plus size={16} />
      </button>
    </div>
  );
});
