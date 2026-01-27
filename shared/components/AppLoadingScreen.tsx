import React from 'react';
import { LoadingSpinner } from './LoadingSpinner';

export const AppLoadingScreen: React.FC = () => {
  return (
    <div className="h-screen w-full bg-slate-950 flex flex-col items-center justify-center animate-out fade-out duration-500">
      <LoadingSpinner size="lg" text="LOADING MODULE..." />
    </div>
  );
};
