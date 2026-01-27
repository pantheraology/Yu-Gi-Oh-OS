import React, { useState } from 'react';
import { CircleDot } from 'lucide-react';

export const CoinFlipper: React.FC = () => {
  const [flipping, setFlipping] = useState(false);
  const [result, setResult] = useState<'HEADS' | 'TAILS' | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  const flip = () => {
    if (flipping) return;
    setFlipping(true);
    setResult(null);
    
    setTimeout(() => {
      const val = Math.random() < 0.5 ? 'HEADS' : 'TAILS';
      setResult(val);
      setHistory(prev => [val === 'HEADS' ? 'H' : 'T', ...prev].slice(0, 5));
      setFlipping(false);
    }, 800);
  };

  return (
    <div className="bg-slate-900/50 border border-slate-700/50 rounded-lg p-2 flex flex-col items-center">
      <button 
        onClick={flip} 
        className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 py-2 rounded mb-2 transition-colors border border-slate-600"
      >
        <CircleDot size={16} /> FLIP COIN
      </button>
      
      <div className="h-16 flex items-center justify-center w-full perspective-500">
         {flipping ? (
           <div className="w-8 h-8 rounded-full border-4 border-amber-400 animate-spin" style={{ transformStyle: 'preserve-3d', transform: 'rotateY(0deg)' }} />
         ) : result !== null ? (
           <div className={`text-xl font-display ${result === 'HEADS' ? 'text-amber-400' : 'text-slate-300'} animate-in zoom-in`}>{result}</div>
         ) : (
           <div className="text-xs text-slate-600">READY</div>
         )}
      </div>

      <div className="flex gap-1 mt-1 h-4">
        {history.map((h, i) => (
          <span key={i} className={`text-[10px] bg-black/40 px-1.5 rounded ${h === 'H' ? 'text-amber-500' : 'text-slate-400'}`}>{h}</span>
        ))}
      </div>
    </div>
  );
};
