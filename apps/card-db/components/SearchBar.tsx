
import React from 'react';
import { Search } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
  count: number;
}

export const SearchBar: React.FC<SearchBarProps> = ({ value, onChange, count }) => {
  return (
    <div className="flex gap-2 items-center bg-gx-panel p-2 border-b border-cyan-900/30">
        <div className="relative flex-1 group">
           <div className="absolute inset-0 bg-cyan-500/10 blur-md rounded opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
           <Search className="absolute left-3 top-2.5 text-cyan-600 w-4 h-4" />
           <input
            type="text"
            className="relative w-full bg-black/40 border border-cyan-900/50 text-cyan-100 placeholder-cyan-900 text-sm pl-9 pr-3 py-2 outline-none focus:border-cyan-500 font-tech rounded-sm transition-colors"
            placeholder="SEARCH NEURAL NETWORK..."
            value={value}
            onChange={(e) => onChange(e.target.value)}
           />
        </div>
        <div className="px-3 py-2 bg-black/40 border border-cyan-900/30 rounded-sm min-w-[80px] text-center">
             <span className="text-xs font-tech text-cyan-600 tracking-widest">{count} FOUND</span>
        </div>
    </div>
  );
};
