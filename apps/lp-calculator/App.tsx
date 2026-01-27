import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calculator, Save } from 'lucide-react';
import { useLPTracker } from './hooks/useLPTracker';
import { PlayerBoard } from './components/PlayerBoard';
import { LPControls } from './components/LPControls';
import { HistoryLog } from './components/HistoryLog';
import { DiceRoller } from './components/DiceRoller';
import { CoinFlipper } from './components/CoinFlipper';
import { GameControls } from './components/GameControls';
import { useNotification } from '../../shared/contexts/NotificationContext';
import { useKeyboardShortcut } from '../../shared/hooks/useKeyboardShortcut';
import { useAuth } from '../../shared/contexts/AuthContext';
import { DatabaseService } from '../../shared/services/database.service';
import './styles/lp-calculator.css';

const LPCalculator: React.FC = () => {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const { players, history, adjustLP, setLP, resetGame, undo } = useLPTracker();
  const { user } = useAuth();

  const handleReset = () => {
    resetGame();
    showNotification("Duel Reset!", "info");
  };

  const handleUndo = () => {
    if (undo()) {
      showNotification("Last action undone", "info");
    }
  };

  const handleSaveMatch = async () => {
    if (!user) {
      showNotification("Sign in to save match history", "warning");
      return;
    }
    
    // Determine winner (Simple logic: highest LP or if one is 0)
    let winner = 'draw';
    if (players[0].lifePoints > players[1].lifePoints) winner = 'player1';
    else if (players[1].lifePoints > players[0].lifePoints) winner = 'player2';
    
    const matchData = {
      player1_name: players[0].name,
      player2_name: players[1].name,
      player1_final_lp: players[0].lifePoints,
      player2_final_lp: players[1].lifePoints,
      winner: winner,
      history_log: history,
      duration_seconds: 0 // Placeholder or calculate from history timestamps
    };

    const { error } = await DatabaseService.saveMatchHistory(matchData, user.id);
    
    if (error) {
      showNotification("Failed to save match", "error");
    } else {
      showNotification("Match saved to history", "success");
    }
  };

  // --- Keyboard Shortcuts ---
  
  // Helper to prevent shortcuts firing when typing in inputs
  const safeAction = (action: () => void) => {
    if (document.activeElement?.tagName === 'INPUT') return;
    action();
  };

  useKeyboardShortcut('Escape', () => navigate('/'));
  
  // Player 1: Q (-100), W (+100)
  useKeyboardShortcut('q', () => safeAction(() => adjustLP(players[0].id, -100)));
  useKeyboardShortcut('w', () => safeAction(() => adjustLP(players[0].id, 100)));

  // Player 2: O (-100), P (+100)
  useKeyboardShortcut('o', () => safeAction(() => adjustLP(players[1].id, -100)));
  useKeyboardShortcut('p', () => safeAction(() => adjustLP(players[1].id, 100)));

  // Global: Z (Undo)
  useKeyboardShortcut('z', () => safeAction(handleUndo));

  return (
    <div className="h-[100dvh] bg-gx-dark flex flex-col font-sans overflow-hidden">
      {/* Header */}
      <header className="h-14 bg-gx-panel border-b border-gx-cyber/30 flex items-center justify-between px-4 shrink-0 shadow-neon-blue z-20">
        <div className="flex items-center gap-3">
          <button 
             onClick={() => navigate('/')} 
             className="text-gx-cyber hover:text-white transition-colors"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="flex items-center gap-2 text-white">
            <Calculator size={20} className="text-gx-accent" />
            <h1 className="font-display tracking-wider text-lg">LP CALCULATOR</h1>
          </div>
        </div>
        <div className="flex items-center gap-4">
           {user && (
             <button onClick={handleSaveMatch} className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1">
                <Save size={16} /> <span className="hidden sm:inline text-xs font-tech">SAVE MATCH</span>
             </button>
           )}
           <div className="text-xs font-tech text-slate-500">DUEL OS v1.2</div>
        </div>
      </header>

      {/* Main Content Grid */}
      <div className="flex-1 overflow-hidden flex flex-col md:flex-row relative">
        
        {/* Left Player (P1) */}
        <div className="flex-1 flex flex-col p-2 md:p-4 gap-2 border-b md:border-b-0 md:border-r border-slate-800/50 bg-slate-900/20">
           <PlayerBoard player={players[0]} />
           <LPControls playerId={players[0].id} onAdjust={adjustLP} onSet={setLP} />
        </div>

        {/* Center Tools (Desktop) / Bottom Tools (Mobile) */}
        <div className="w-full md:w-64 bg-slate-950/50 flex flex-col border-l border-slate-800/50 shrink-0 z-10">
           {/* Tools Container */}
           <div className="p-3 grid grid-cols-2 gap-2 border-b border-slate-800">
              <DiceRoller />
              <CoinFlipper />
           </div>
           
           <div className="p-3 border-b border-slate-800">
              <GameControls 
                onReset={handleReset} 
                onUndo={handleUndo} 
                canUndo={history.length > 0} 
              />
           </div>

           {/* History Log - Fills remaining space */}
           <div className="flex-1 min-h-0">
              <HistoryLog history={history} onClear={resetGame} />
           </div>
        </div>

        {/* Right Player (P2) - Mobile: Rendered 2nd in DOM but visually handled via order if needed */}
        <div className="flex-1 flex flex-col p-2 md:p-4 gap-2 border-t md:border-t-0 md:border-l border-slate-800/50 bg-slate-900/20 order-first md:order-last">
           <PlayerBoard player={players[1]} />
           <LPControls playerId={players[1].id} onAdjust={adjustLP} onSet={setLP} />
        </div>

      </div>
    </div>
  );
};

export default LPCalculator;
