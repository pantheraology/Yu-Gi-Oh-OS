
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertOctagon, RotateCcw, Home } from 'lucide-react';
import { Button } from './Button';

interface ErrorBoundaryProps {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 text-center">
          <div className="max-w-md w-full bg-slate-900/50 border border-red-900/50 p-8 rounded-xl backdrop-blur-sm">
            <div className="flex justify-center mb-6">
              <div className="p-4 bg-red-900/20 rounded-full border border-red-500/20">
                <AlertOctagon size={48} className="text-red-500 animate-pulse" />
              </div>
            </div>
            
            <h1 className="text-2xl font-display text-red-500 mb-2">SYSTEM CRITICAL FAILURE</h1>
            <p className="font-tech text-slate-400 text-sm mb-6 uppercase tracking-wider">
              An unrecoverable error has occurred in this module.
            </p>
            
            <div className="bg-black/50 p-3 rounded border border-red-900/30 mb-8 text-left">
              <code className="text-xs text-red-300 font-mono break-all">
                {this.state.error?.message || "Unknown Error"}
              </code>
            </div>

            <div className="flex gap-3 justify-center">
               <Button 
                  variant="secondary" 
                  onClick={() => window.location.reload()} 
                  leftIcon={<RotateCcw size={16} />}
               >
                 Reboot System
               </Button>
               <Button 
                  variant="primary" 
                  onClick={() => window.location.href = '#/'} 
                  leftIcon={<Home size={16} />}
               >
                 Return to Hub
               </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
