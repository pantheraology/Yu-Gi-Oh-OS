import React, { useState, useEffect } from 'react';
import { Wifi, Globe, ShieldCheck, Clock } from 'lucide-react';

export const SystemInfo: React.FC = () => {
  const [time, setTime] = useState<string>('');
  
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const InfoItem = ({ icon: Icon, label, value }: { icon: any, label: string, value: string }) => (
    <div className="flex items-center gap-2 text-slate-500 font-tech text-[10px] md:text-xs">
      <Icon size={12} className="text-cyan-600" />
      <span className="hidden md:inline text-slate-600">{label}:</span>
      <span className="text-cyan-500/80">{value}</span>
    </div>
  );

  return (
    <div className="absolute bottom-0 w-full bg-slate-950/80 border-t border-slate-800/50 backdrop-blur-sm p-2 px-4 md:px-6 flex justify-between items-center z-20">
      <div className="flex gap-4 md:gap-8">
        <div className="flex items-center gap-1.5 text-[10px] md:text-xs font-bold text-emerald-500 animate-pulse">
          <div className="w-2 h-2 bg-emerald-500 rounded-full box-shadow-neon" />
          ONLINE
        </div>
        <InfoItem icon={Globe} label="SERVER" value="NA-EAST-1" />
        <InfoItem icon={Wifi} label="PING" value="24ms" />
      </div>
      
      <div className="flex gap-4 md:gap-8">
        <InfoItem icon={ShieldCheck} label="SECURE" value="GX-8842" />
        <div className="flex items-center gap-1.5 text-slate-400 font-tech text-[10px] md:text-xs">
          <Clock size={12} className="text-cyan-600" />
          {time}
        </div>
      </div>
    </div>
  );
};
