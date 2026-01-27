
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Hexagon, Calculator, Database, ShieldAlert, Settings, Layers, LogIn, User } from 'lucide-react';
import { AppIcon } from '../components/AppIcon';
import { SystemInfo } from '../components/SystemInfo';
import { useAuth } from '../../shared/contexts/AuthContext';
import '../styles/launcher.css';

export const LauncherHome: React.FC = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center relative overflow-hidden launcher-bg font-sans">
      <div className="scan-line" />
      
      {/* Auth Controls (Top Right) */}
      <div className="absolute top-4 right-4 z-20">
        {user ? (
           <button 
             onClick={() => navigate('/profile')} 
             className="flex items-center gap-2 bg-slate-900/80 hover:bg-slate-800 text-cyan-400 border border-cyan-500/30 px-3 py-2 rounded-lg transition-all font-tech text-xs"
           >
             <User size={14} />
             <span>{profile?.username || 'DUELIST'}</span>
           </button>
        ) : (
           <button 
             onClick={() => navigate('/login')} 
             className="flex items-center gap-2 bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 px-3 py-2 rounded-lg transition-all font-tech text-xs"
           >
             <LogIn size={14} />
             <span>SIGN IN</span>
           </button>
        )}
      </div>
      
      {/* Header */}
      <div className="text-center mb-12 relative z-10 animate-in fade-in slide-in-from-top-10 duration-700">
        <div className="flex items-center justify-center gap-3 mb-2">
          <Hexagon className="text-cyan-500 fill-cyan-500/10 animate-pulse" size={48} strokeWidth={1.5} />
          <h1 className="text-5xl font-display text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 tracking-wider">
            DUEL OS
          </h1>
        </div>
        <div className="flex items-center justify-center gap-2">
          <div className="h-px w-8 bg-cyan-900" />
          <p className="font-tech text-xs text-cyan-700 tracking-[0.3em]">SYSTEM V1.0.4.7 ONLINE</p>
          <div className="h-px w-8 bg-cyan-900" />
        </div>
      </div>

      {/* App Grid */}
      <div className="launcher-grid px-6 z-10 animate-in fade-in zoom-in-95 duration-500 delay-150">
        <AppIcon 
          name="Deck Builder" 
          icon={Layers} 
          onClick={() => navigate('/deck-builder')} 
          color="text-cyan-400"
        />
        
        <AppIcon 
          name="LP Calculator" 
          icon={Calculator} 
          onClick={() => navigate('/lp-calculator')} 
          color="text-emerald-400"
        />
        
        <AppIcon 
          name="Card Database" 
          icon={Database} 
          onClick={() => navigate('/card-db')} 
          color="text-amber-400"
        />
        
        <AppIcon 
          name="Banlist" 
          icon={ShieldAlert} 
          onClick={() => {}} 
          color="text-red-400"
          disabled={true}
        />
        
        <AppIcon 
          name="System" 
          icon={Settings} 
          onClick={() => {}} 
          color="text-slate-400"
          disabled={true}
        />
      </div>

      <SystemInfo />
    </div>
  );
};

export default LauncherHome;
