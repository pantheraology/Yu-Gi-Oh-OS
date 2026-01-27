import { useEffect } from 'react';

export const useKeyboardShortcut = (key: string, callback: () => void, deps: any[] = []) => {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.key === key) {
        // Prevent default only if necessary, though generally good for app shortcuts
        // event.preventDefault(); 
        callback();
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [key, callback, ...deps]);
};
