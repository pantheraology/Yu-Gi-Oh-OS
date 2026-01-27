
import React from 'react';
import { Card } from '../types/card.types';
import { Modal } from '../../../shared/components/Modal';
import { Button } from '../../../shared/components/Button';
import { PlusCircle, ExternalLink, DollarSign } from 'lucide-react';

interface CardDetailsProps {
  card: Card | null;
  isOpen: boolean;
  onClose: () => void;
  onAdd: (card: Card) => void;
}

export const CardDetails: React.FC<CardDetailsProps> = ({ card, isOpen, onClose, onAdd }) => {
  if (!card) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={card.name}>
       <div className="flex flex-col md:flex-row gap-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
          <div className="w-full md:w-1/2 flex justify-center">
             <img src={card.card_images[0]?.image_url} alt={card.name} className="w-full max-w-sm rounded-lg shadow-lg" />
          </div>
          <div className="w-full md:w-1/2 space-y-4">
             <div className="grid grid-cols-2 gap-4 text-sm font-tech bg-slate-900/50 p-3 rounded border border-slate-700">
                <div>
                   <div className="text-slate-500 uppercase text-[10px]">Type</div>
                   <div className="text-cyan-400">{card.type}</div>
                </div>
                <div>
                   <div className="text-slate-500 uppercase text-[10px]">Attribute</div>
                   <div className="text-white">{card.attribute || 'N/A'}</div>
                </div>
                {card.atk !== undefined && (
                    <div>
                        <div className="text-slate-500 uppercase text-[10px]">ATK</div>
                        <div className="text-red-400">{card.atk}</div>
                    </div>
                )}
                {card.def !== undefined && (
                    <div>
                        <div className="text-slate-500 uppercase text-[10px]">DEF</div>
                        <div className="text-blue-400">{card.def}</div>
                    </div>
                )}
                {card.level && (
                    <div>
                        <div className="text-slate-500 uppercase text-[10px]">Level/Rank</div>
                        <div className="text-yellow-400">{card.level}</div>
                    </div>
                )}
                {card.linkval && (
                    <div>
                        <div className="text-slate-500 uppercase text-[10px]">Link Rating</div>
                        <div className="text-blue-500">{card.linkval}</div>
                    </div>
                )}
             </div>

             <div className="prose prose-invert prose-sm">
                <h4 className="text-xs font-bold text-slate-500 uppercase mb-1">Description</h4>
                <p className="text-slate-300 text-sm whitespace-pre-wrap leading-relaxed border border-slate-800 p-3 rounded bg-black/20">
                    {card.desc}
                </p>
             </div>
             
             {card.card_prices?.[0] && (
                 <div className="bg-emerald-900/20 border border-emerald-500/30 p-2 rounded flex items-center gap-2 text-emerald-400 text-sm font-tech">
                     <DollarSign size={14} />
                     <span>TCGPlayer: ${card.card_prices[0].tcgplayer_price}</span>
                 </div>
             )}

             <div className="pt-4 flex gap-2">
                <Button variant="primary" onClick={() => onAdd(card)} className="flex-1" leftIcon={<PlusCircle size={18} />}>
                   ADD TO DECK
                </Button>
                <a href={`https://yugipedia.com/wiki/${encodeURIComponent(card.name)}`} target="_blank" rel="noreferrer" className="flex-1">
                   <Button variant="secondary" className="w-full" leftIcon={<ExternalLink size={18} />}>
                      WIKI
                   </Button>
                </a>
             </div>
          </div>
       </div>
    </Modal>
  );
};
