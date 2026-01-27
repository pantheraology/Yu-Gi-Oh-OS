import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = 'md', text, className = '' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  return (
    <div className={`flex flex-col items-center justify-center text-cyan-500 ${className}`}>
      <Loader2 className={`${sizeClasses[size]} animate-spin`} />
      {text && (
        <span className="mt-2 font-tech text-xs tracking-widest uppercase animate-pulse">
          {text}
        </span>
      )}
    </div>
  );
};
