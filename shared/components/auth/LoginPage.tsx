import React, { useState } from 'react';
import { auth } from '../../config/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Button } from '../Button';
import { Hexagon, LogIn } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useNotification } from '../../contexts/NotificationContext';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await signInWithEmailAndPassword(auth, email, password);
      showNotification('Welcome back to DuelOS', 'success');
      navigate('/');
    } catch (error: any) {
      // Firebase errors are usually 'auth/wrong-password' etc.
      let msg = "Login failed";
      if (error.code === 'auth/invalid-credential') msg = "Invalid email or password.";
      else if (error.code === 'auth/too-many-requests') msg = "Too many attempts. Try again later.";
      else msg = error.message;
      
      showNotification(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 launcher-bg">
      <div className="w-full max-w-md bg-gx-panel border border-gx-cyber/30 p-8 rounded-xl shadow-neon-blue relative overflow-hidden">
         {/* Decorative Header */}
         <div className="flex flex-col items-center mb-8">
            <Hexagon className="text-cyan-500 w-12 h-12 mb-2 animate-pulse" />
            <h1 className="text-3xl font-display text-white tracking-wider">SYSTEM LOGIN</h1>
            <p className="font-tech text-cyan-700 text-xs tracking-[0.3em]">FIREBASE AUTH GATEWAY</p>
         </div>

         <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-tech text-slate-400 uppercase">Email Credentials</label>
              <input 
                type="email" 
                required
                className="w-full bg-black/50 border border-slate-700 focus:border-cyan-500 text-white p-3 rounded font-sans outline-none transition-colors"
                placeholder="duelist@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-tech text-slate-400 uppercase">Passcode</label>
              <input 
                type="password" 
                required
                className="w-full bg-black/50 border border-slate-700 focus:border-cyan-500 text-white p-3 rounded font-sans outline-none transition-colors"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            <Button 
              type="submit" 
              variant="primary" 
              className="w-full py-4 text-lg" 
              isLoading={loading}
              leftIcon={<LogIn size={20} />}
            >
              INITIALIZE SESSION
            </Button>
         </form>

         <div className="mt-6 text-center space-y-2">
            <Link to="/signup" className="block text-sm text-cyan-400 hover:text-white font-tech transition-colors">
              New User? Register ID
            </Link>
         </div>
      </div>
    </div>
  );
};
