import React, { useRef, useEffect } from 'react';
import { HistoryEntry } from '../types/lp.types';
import { ScrollText, Trash2 } from 'lucide-react';

interface HistoryLogProps {
  history: HistoryEntry[];
  onClear: () => void;
}

export const HistoryLog: React.FC<HistoryLogProps> = ({ history, onClear }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  return (
    <div className="bg-slate-900/50 border-t border-slate-800 flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between p-2 px-4 bg-slate-950/50 border-b border-slate-800">
         <div className="flex items-center gap-2 text-xs font-tech text-slate-400">
           <ScrollText size={14} /> DUEL LOG
         </div>
         <button onClick={onClear} className="text-[10px] text-slate-500 hover:text-red-400 flex items-center gap-1">
           <Trash2 size={10} /> CLEAR
         </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
         {history.length === 0 ? (
           <div className="text-center text-slate-600 text-xs italic mt-4">No activity recorded.</div>
         ) : (
           <div className="flex flex-col-reverse gap-1">
             {history.map((entry) => (
               <div key={entry.id} className="text-xs font-mono flex items-center gap-2 p-1 hover:bg-white/5 rounded">
                 <span className="text-slate-600">[{entry.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}]</span>
                 <span className={entry.playerId === 'p1' ? 'text-cyan-400' : 'text-orange-400'}>{entry.playerName}:</span>
                 <span className={entry.change > 0 ? 'text-emerald-400' : entry.change < 0 ? 'text-red-400' : 'text-slate-400'}>
                    {entry.change > 0 ? '+' : ''}{entry.change}
                 </span>
                 <span className="text-slate-500 ml-auto">({entry.newTotal})</span>
               </div>
             ))}
           </div>
         )}
         <div ref={bottomRef} />
      </div>
    </div>
  );
};
