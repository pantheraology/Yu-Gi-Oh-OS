import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle, AlertTriangle, Info, AlertOctagon } from 'lucide-react';

type NotificationType = 'success' | 'error' | 'info' | 'warning';

interface Notification {
  id: string;
  message: string;
  type: NotificationType;
}

interface NotificationContextType {
  showNotification: (message: string, type?: NotificationType) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const showNotification = useCallback((message: string, type: NotificationType = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications(prev => [...prev, { id, message, type }]);

    // Auto dismiss
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 3000);
  }, []);

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <NotificationContext.Provider value={{ showNotification }}>
      {children}
      {/* Toast Container */}
      <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
        {notifications.map(n => (
          <div 
            key={n.id}
            className={`
              pointer-events-auto min-w-[300px] max-w-sm p-4 rounded-lg shadow-xl 
              flex items-start gap-3 border backdrop-blur-md animate-in slide-in-from-right fade-in duration-300
              ${n.type === 'success' ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-100' : ''}
              ${n.type === 'error' ? 'bg-red-950/90 border-red-500/50 text-red-100' : ''}
              ${n.type === 'warning' ? 'bg-amber-950/90 border-amber-500/50 text-amber-100' : ''}
              ${n.type === 'info' ? 'bg-slate-900/90 border-cyan-500/50 text-cyan-100' : ''}
            `}
          >
            <div className="mt-0.5">
              {n.type === 'success' && <CheckCircle size={16} className="text-emerald-400" />}
              {n.type === 'error' && <AlertOctagon size={16} className="text-red-400" />}
              {n.type === 'warning' && <AlertTriangle size={16} className="text-amber-400" />}
              {n.type === 'info' && <Info size={16} className="text-cyan-400" />}
            </div>
            <p className="flex-1 text-sm font-medium font-sans">{n.message}</p>
            <button onClick={() => removeNotification(n.id)} className="opacity-70 hover:opacity-100">
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error('useNotification must be used within a NotificationProvider');
  return context;
};
