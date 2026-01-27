import React, { useState } from 'react';
import { LucideIcon, Loader2 } from 'lucide-react';

interface AppIconProps {
  name: string;
  icon: LucideIcon;
  onClick: () => void;
  color?: string;
  disabled?: boolean;
}

export const AppIcon: React.FC<AppIconProps> = ({ name, icon: Icon, onClick, color = 'text-cyan-400', disabled = false }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async () => {
    if (disabled || isLoading) return;
    
    setIsLoading(true);
    // Simulate slight delay/transition for feel or real async loading
    try {
      await onClick();
    } finally {
      // If we navigate away, this component unmounts anyway. 
      // If we stay (error/modal), stop loading.
      setTimeout(() => setIsLoading(false), 500); 
    }
  };

  return (
    <div 
      onClick={handleClick}
      className={`
        app-icon-container group relative flex flex-col items-center justify-center p-6 
        bg-slate-900/40 border border-slate-700/50 rounded-xl 
        transition-all duration-300 select-none
        ${disabled ? 'opacity-50 cursor-not-allowed grayscale' : 'cursor-pointer hover:bg-slate-800/60'}
      `}
    >
      <div className={`
        icon-ring mb-4 p-4 rounded-full bg-slate-950/50 border border-slate-800 
        transition-all duration-300 relative
        ${disabled ? '' : 'group-hover:border-cyan-500/30'}
      `}>
        {isLoading ? (
          <Loader2 size={40} className="text-cyan-400 animate-spin" />
        ) : (
          <Icon size={40} className={`${color} ${disabled ? '' : 'group-hover:animate-pulse'}`} />
        )}
      </div>
      
      <span className={`
        font-tech text-sm tracking-widest font-bold uppercase
        ${disabled ? 'text-slate-500' : 'text-slate-300 group-hover:text-cyan-400'}
      `}>
        {name}
      </span>
      
      {!disabled && (
        <div className="app-tooltip absolute -bottom-8 bg-slate-800 text-cyan-400 text-[10px] px-2 py-1 rounded border border-cyan-900/50 font-tech uppercase tracking-wider shadow-lg z-20 pointer-events-none">
          Launch Module
        </div>
      )}

      {!disabled && (
        <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-transparent group-hover:ring-cyan-500/20 pointer-events-none" />
      )}
    </div>
  );
};
