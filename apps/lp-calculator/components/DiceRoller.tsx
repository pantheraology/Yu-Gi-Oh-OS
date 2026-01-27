import React, { useState } from 'react';
import { Dices } from 'lucide-react';

export const DiceRoller: React.FC = () => {
  const [rolling, setRolling] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [history, setHistory] = useState<number[]>([]);

  const roll = () => {
    if (rolling) return;
    setRolling(true);
    setResult(null);
    
    // Play animation logic here if needed
    setTimeout(() => {
      const val = Math.floor(Math.random() * 6) + 1;
      setResult(val);
      setHistory(prev => [val, ...prev].slice(0, 5));
      setRolling(false);
    }, 600);
  };

  return (
    <div className="bg-slate-900/50 border border-slate-700/50 rounded-lg p-2 flex flex-col items-center">
      <button 
        onClick={roll} 
        className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2 rounded mb-2 transition-colors border border-slate-600"
      >
        <Dices size={16} /> ROLL DICE
      </button>
      
      <div className="h-16 flex items-center justify-center w-full">
         {rolling ? (
           <Dices size={32} className="text-cyan-400 animate-spin" />
         ) : result !== null ? (
           <div className="text-4xl font-display text-cyan-400 animate-in zoom-in spin-in-12">{result}</div>
         ) : (
           <div className="text-xs text-slate-600">READY</div>
         )}
      </div>
      
      <div className="flex gap-1 mt-1 h-4">
        {history.map((h, i) => (
          <span key={i} className="text-[10px] bg-black/40 px-1.5 rounded text-slate-400">{h}</span>
        ))}
      </div>
    </div>
  );
};
