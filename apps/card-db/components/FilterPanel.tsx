
import React from 'react';
import { CardFilters } from '../types/card.types';
import { FilterX } from 'lucide-react';

interface FilterPanelProps {
  filters: CardFilters;
  setFilter: (key: keyof CardFilters, value: any) => void;
  clearFilters: () => void;
}

const ATTRIBUTES = ['DARK', 'EARTH', 'FIRE', 'LIGHT', 'WATER', 'WIND', 'DIVINE'];
const TYPES = ['Monster', 'Spell', 'Trap', 'Effect Monster', 'Normal Monster', 'Fusion Monster', 'Ritual Monster', 'Synchro Monster', 'XYZ Monster', 'Link Monster', 'Pendulum Effect Monster'];

export const FilterPanel: React.FC<FilterPanelProps> = ({ filters, setFilter, clearFilters }) => {
  return (
    <div className="p-4 space-y-4 bg-slate-900/50 h-full overflow-y-auto custom-scrollbar">
       <div className="flex justify-between items-center mb-2">
         <h3 className="font-display text-cyan-500 text-sm tracking-wider">FILTERS</h3>
         <button onClick={clearFilters} className="text-xs text-red-400 flex items-center gap-1 hover:text-white"><FilterX size={12}/> CLEAR</button>
       </div>

       <div className="space-y-1">
          <label className="text-[10px] font-tech text-slate-500 uppercase">Card Type</label>
          <select 
            className="w-full bg-black/50 border border-slate-700 text-slate-200 text-xs p-2 rounded focus:border-cyan-500 outline-none"
            value={filters.type || ''}
            onChange={(e) => setFilter('type', e.target.value)}
          >
            <option value="">Any Type</option>
            {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
       </div>

       <div className="space-y-1">
          <label className="text-[10px] font-tech text-slate-500 uppercase">Attribute</label>
          <select 
            className="w-full bg-black/50 border border-slate-700 text-slate-200 text-xs p-2 rounded focus:border-cyan-500 outline-none"
            value={filters.attribute || ''}
            onChange={(e) => setFilter('attribute', e.target.value)}
          >
            <option value="">Any Attribute</option>
            {ATTRIBUTES.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
       </div>

       <div className="grid grid-cols-2 gap-2">
         <div className="space-y-1">
            <label className="text-[10px] font-tech text-slate-500 uppercase">Level/Rank</label>
            <input 
              type="number" 
              className="w-full bg-black/50 border border-slate-700 text-slate-200 text-xs p-2 rounded focus:border-cyan-500 outline-none"
              placeholder="-"
              value={filters.level || ''}
              onChange={(e) => setFilter('level', e.target.value)}
            />
         </div>
         <div className="space-y-1">
            <label className="text-[10px] font-tech text-slate-500 uppercase">Race</label>
            <input 
              type="text" 
              className="w-full bg-black/50 border border-slate-700 text-slate-200 text-xs p-2 rounded focus:border-cyan-500 outline-none"
              placeholder="e.g. Dragon"
              value={filters.race || ''}
              onChange={(e) => setFilter('race', e.target.value)}
            />
         </div>
       </div>

       <div className="space-y-2 pt-2 border-t border-slate-800">
         <label className="text-[10px] font-tech text-slate-500 uppercase">ATK Range</label>
         <div className="flex gap-2">
            <input 
              type="number" 
              placeholder="Min"
              className="w-full bg-black/50 border border-slate-700 text-slate-200 text-xs p-2 rounded focus:border-cyan-500 outline-none"
              value={filters.atkMin || ''}
              onChange={(e) => setFilter('atkMin', e.target.value)}
            />
            <input 
              type="number" 
              placeholder="Max"
              className="w-full bg-black/50 border border-slate-700 text-slate-200 text-xs p-2 rounded focus:border-cyan-500 outline-none"
              value={filters.atkMax || ''}
              onChange={(e) => setFilter('atkMax', e.target.value)}
            />
         </div>
       </div>

       <div className="space-y-2">
         <label className="text-[10px] font-tech text-slate-500 uppercase">DEF Range</label>
         <div className="flex gap-2">
            <input 
              type="number" 
              placeholder="Min"
              className="w-full bg-black/50 border border-slate-700 text-slate-200 text-xs p-2 rounded focus:border-cyan-500 outline-none"
              value={filters.defMin || ''}
              onChange={(e) => setFilter('defMin', e.target.value)}
            />
            <input 
              type="number" 
              placeholder="Max"
              className="w-full bg-black/50 border border-slate-700 text-slate-200 text-xs p-2 rounded focus:border-cyan-500 outline-none"
              value={filters.defMax || ''}
              onChange={(e) => setFilter('defMax', e.target.value)}
            />
         </div>
       </div>
    </div>
  );
};
