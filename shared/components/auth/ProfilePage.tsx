import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { DatabaseService } from '../../services/database.service';
import { Button } from '../Button';
import { User, Save, LogOut, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../../contexts/NotificationContext';

export const ProfilePage: React.FC = () => {
  const { user, profile, signOut } = useAuth();
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  useEffect(() => {
    if (profile) {
      setUsername(profile.username || '');
    } else if (user) {
      setUsername(user.displayName || '');
    }
  }, [profile, user]);

  const handleUpdate = async () => {
    if (!user) return;
    setLoading(true);
    
    // Update Firestore Profile
    const { error } = await DatabaseService.updateUserProfile(user.uid, { username });
    
    if (error) {
      showNotification('Failed to update profile: ' + error.message, 'error');
    } else {
      showNotification('Profile updated successfully', 'success');
    }
    setLoading(false);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center p-4">
       <div className="w-full max-w-2xl mt-12">
          <button onClick={() => navigate('/')} className="flex items-center gap-2 text-slate-400 hover:text-white mb-6">
             <ArrowLeft size={20} /> Back to Hub
          </button>
          
          <div className="bg-gx-panel border border-gx-cyber/30 rounded-xl p-8 shadow-neon-blue">
             <div className="flex items-center gap-4 mb-8 border-b border-slate-800 pb-4">
                <div className="w-16 h-16 bg-gx-cyber/20 rounded-full flex items-center justify-center border border-gx-cyber text-gx-cyber">
                   <User size={32} />
                </div>
                <div>
                   <h1 className="text-2xl font-display text-white">DUELIST PROFILE</h1>
                   <p className="text-slate-400 font-tech text-xs">{user?.email}</p>
                </div>
             </div>

             <div className="space-y-6">
                <div>
                   <label className="block text-xs font-tech text-slate-500 uppercase mb-2">Display Name</label>
                   <div className="flex gap-4">
                      <input 
                        type="text" 
                        value={username} 
                        onChange={(e) => setUsername(e.target.value)}
                        className="flex-1 bg-black/50 border border-slate-700 text-white p-3 rounded font-sans focus:border-cyan-500 outline-none"
                      />
                      <Button onClick={handleUpdate} isLoading={loading} leftIcon={<Save size={16} />}>
                        SAVE
                      </Button>
                   </div>
                </div>

                <div className="pt-8 border-t border-slate-800">
                   <Button variant="danger" onClick={handleSignOut} leftIcon={<LogOut size={16} />} className="w-full sm:w-auto">
                      TERMINATE SESSION
                   </Button>
                </div>
             </div>
          </div>
       </div>
    </div>
  );
};
