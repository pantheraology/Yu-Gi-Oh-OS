import React, { useEffect, useState, useRef } from 'react';
import { Player } from '../types/lp.types';

interface PlayerBoardProps {
  player: Player;
  reverse?: boolean; // For mobile layout flip if needed
}

export const PlayerBoard: React.FC<PlayerBoardProps> = ({ player }) => {
  const [prevLP, setPrevLP] = useState(player.lifePoints);
  const [flashClass, setFlashClass] = useState('');
  
  // Color logic
  const getColor = (lp: number) => {
    if (lp > 5000) return 'text-emerald-400';
    if (lp >= 3000) return 'text-yellow-400';
    if (lp >= 1000) return 'text-orange-400';
    return 'text-red-500 animate-pulse';
  };

  // Border color based on player ID/Theme
  const borderColor = player.color === 'cyan' ? 'border-cyan-500/30' : 'border-orange-500/30';
  const glowColor = player.color === 'cyan' ? 'shadow-[0_0_20px_rgba(6,182,212,0.1)]' : 'shadow-[0_0_20px_rgba(249,115,22,0.1)]';
  const cssVar = { '--board-color': player.color === 'cyan' ? '#06b6d4' : '#f97316', '--board-color-dim': player.color === 'cyan' ? 'rgba(6,182,212,0.3)' : 'rgba(249,115,22,0.3)' } as React.CSSProperties;

  useEffect(() => {
    if (player.lifePoints !== prevLP) {
      if (player.lifePoints > prevLP) {
        setFlashClass('flash-gain');
      } else {
        setFlashClass('flash-loss');
      }
      
      const timer = setTimeout(() => {
        setFlashClass('');
        setPrevLP(player.lifePoints);
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [player.lifePoints, prevLP]);

  return (
    <div 
      className={`player-board bg-black/40 border ${borderColor} rounded-xl p-4 flex flex-col items-center justify-center relative ${glowColor} ${flashClass}`}
      style={cssVar}
    >
      <div className="absolute top-2 left-3 font-tech text-xs tracking-[0.2em] text-slate-500 uppercase">
        {player.name}
      </div>
      
      <div className={`lp-number text-6xl md:text-8xl font-display tracking-wider ${getColor(player.lifePoints)}`}>
        {player.lifePoints}
      </div>
      
      {/* Difference Indicator (Briefly shown) */}
      {player.lifePoints !== prevLP && (
        <div className={`absolute bottom-2 right-4 text-sm font-bold font-tech ${player.lifePoints > prevLP ? 'text-emerald-400' : 'text-red-400'}`}>
          {player.lifePoints > prevLP ? '+' : ''}{player.lifePoints - prevLP}
        </div>
      )}
    </div>
  );
};
