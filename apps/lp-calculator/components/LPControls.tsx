import React, { useState } from 'react';
import { Button } from '../../../shared/components/Button';
import { Edit3 } from 'lucide-react';
import { Modal } from '../../../shared/components/Modal';

interface LPControlsProps {
  playerId: string;
  onAdjust: (id: string, amount: number) => void;
  onSet: (id: string, amount: number) => void;
}

export const LPControls: React.FC<LPControlsProps> = ({ playerId, onAdjust, onSet }) => {
  const [isCustomOpen, setIsCustomOpen] = useState(false);
  const [customVal, setCustomVal] = useState('');
  const [mode, setMode] = useState<'add' | 'sub' | 'set'>('sub');

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(customVal);
    if (!isNaN(val)) {
      if (mode === 'set') {
        onSet(playerId, val);
      } else {
        onAdjust(playerId, mode === 'sub' ? -val : val);
      }
      setIsCustomOpen(false);
      setCustomVal('');
    }
  };

  return (
    <div className="p-2">
      <div className="lp-controls-grid mb-2">
         {/* Adds */}
         <Button size="sm" variant="secondary" onClick={() => onAdjust(playerId, 1000)} className="text-emerald-400 border-emerald-500/20 hover:bg-emerald-900/20">+1000</Button>
         <Button size="sm" variant="secondary" onClick={() => onAdjust(playerId, 500)} className="text-emerald-400 border-emerald-500/20 hover:bg-emerald-900/20">+500</Button>
         <Button size="sm" variant="secondary" onClick={() => onAdjust(playerId, 100)} className="text-emerald-400 border-emerald-500/20 hover:bg-emerald-900/20">+100</Button>
         
         {/* Custom */}
         <Button size="sm" variant="ghost" onClick={() => { setMode('sub'); setIsCustomOpen(true); }} className="col-span-3 border border-slate-700 bg-slate-900/50 text-xs">
           <Edit3 size={12} className="mr-2"/> CUSTOM INPUT
         </Button>
         
         {/* Subs - Ordered -100 to -1000 as per spec */}
         <Button size="sm" variant="secondary" onClick={() => onAdjust(playerId, -100)} className="text-red-400 border-red-500/20 hover:bg-red-900/20">-100</Button>
         <Button size="sm" variant="secondary" onClick={() => onAdjust(playerId, -500)} className="text-red-400 border-red-500/20 hover:bg-red-900/20">-500</Button>
         <Button size="sm" variant="secondary" onClick={() => onAdjust(playerId, -1000)} className="text-red-400 border-red-500/20 hover:bg-red-900/20">-1000</Button>
      </div>

      <Modal isOpen={isCustomOpen} onClose={() => setIsCustomOpen(false)} title="Custom LP Adjustment">
         <div className="flex gap-2 mb-4">
            <button onClick={() => setMode('sub')} className={`flex-1 py-2 rounded text-sm font-bold ${mode === 'sub' ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-400'}`}>DAMAGE</button>
            <button onClick={() => setMode('add')} className={`flex-1 py-2 rounded text-sm font-bold ${mode === 'add' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'}`}>RECOVER</button>
            <button onClick={() => setMode('set')} className={`flex-1 py-2 rounded text-sm font-bold ${mode === 'set' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'}`}>SET</button>
         </div>
         <form onSubmit={handleCustomSubmit}>
            <input 
              type="number" 
              autoFocus
              className="w-full bg-black/50 border border-slate-600 rounded p-4 text-2xl text-center text-white font-display mb-4 focus:border-cyan-500 outline-none"
              placeholder="0"
              value={customVal}
              onChange={(e) => setCustomVal(e.target.value)}
            />
            <Button variant="primary" className="w-full" type="submit">CONFIRM</Button>
         </form>
      </Modal>
    </div>
  );
};
