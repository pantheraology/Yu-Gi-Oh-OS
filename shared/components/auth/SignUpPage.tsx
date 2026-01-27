import React, { useState } from 'react';
import { auth, db } from '../../config/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { Button } from '../Button';
import { Hexagon, UserPlus } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useNotification } from '../../contexts/NotificationContext';

export const SignUpPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // 1. Create Auth User
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Update Auth Profile (Display Name)
      await updateProfile(user, { displayName: username });

      // 3. Create Firestore Profile Document
      await setDoc(doc(db, "users", user.uid), {
        username: username,
        email: email,
        createdAt: new Date().toISOString()
      });

      showNotification('Registration successful!', 'success');
      navigate('/');
    } catch (error: any) {
      console.error(error);
      let msg = "Registration failed";
      if (error.code === 'auth/email-already-in-use') msg = "Email already in use.";
      else if (error.code === 'auth/weak-password') msg = "Password is too weak.";
      else msg = error.message;
      
      showNotification(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 launcher-bg">
      <div className="w-full max-w-md bg-gx-panel border border-gx-cyber/30 p-8 rounded-xl shadow-neon-blue relative overflow-hidden">
         <div className="flex flex-col items-center mb-8">
            <Hexagon className="text-cyan-500 w-12 h-12 mb-2" />
            <h1 className="text-3xl font-display text-white tracking-wider">NEW REGISTRATION</h1>
            <p className="font-tech text-cyan-700 text-xs tracking-[0.3em]">CREATE DUELIST ID</p>
         </div>

         <form onSubmit={handleSignUp} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-tech text-slate-400 uppercase">Duelist Name</label>
              <input 
                type="text" 
                required
                className="w-full bg-black/50 border border-slate-700 focus:border-cyan-500 text-white p-3 rounded font-sans outline-none"
                placeholder="Seto Kaiba"
                value={username}
                onChange={e => setUsername(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-tech text-slate-400 uppercase">Email</label>
              <input 
                type="email" 
                required
                className="w-full bg-black/50 border border-slate-700 focus:border-cyan-500 text-white p-3 rounded font-sans outline-none"
                placeholder="user@duel-os.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-xs font-tech text-slate-400 uppercase">Passcode (Min 8 chars)</label>
              <input 
                type="password" 
                required
                minLength={8}
                className="w-full bg-black/50 border border-slate-700 focus:border-cyan-500 text-white p-3 rounded font-sans outline-none"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            <Button 
              type="submit" 
              variant="primary" 
              className="w-full py-4 mt-4" 
              isLoading={loading}
              leftIcon={<UserPlus size={20} />}
            >
              REGISTER
            </Button>
         </form>

         <div className="mt-6 text-center">
            <Link to="/login" className="text-sm text-cyan-400 hover:text-white font-tech transition-colors">
              Return to Login
            </Link>
         </div>
      </div>
    </div>
  );
};
