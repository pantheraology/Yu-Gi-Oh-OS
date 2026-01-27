import React, { useState } from 'react';
import { Button } from '../../../shared/components/Button';
import { Modal } from '../../../shared/components/Modal';
import { RotateCcw, Undo2 } from 'lucide-react';

interface GameControlsProps {
  onReset: () => void;
  onUndo: () => void;
  canUndo: boolean;
}

export const GameControls: React.FC<GameControlsProps> = ({ onReset, onUndo, canUndo }) => {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleReset = () => {
    onReset();
    setShowConfirm(false);
  };

  return (
    <div className="flex gap-2">
      <Button 
        variant="secondary" 
        className="flex-1" 
        onClick={onUndo} 
        disabled={!canUndo}
        leftIcon={<Undo2 size={16}/>}
      >
        UNDO
      </Button>
      <Button 
        variant="danger" 
        className="flex-1" 
        onClick={() => setShowConfirm(true)}
        leftIcon={<RotateCcw size={16}/>}
      >
        RESET
      </Button>

      <Modal isOpen={showConfirm} onClose={() => setShowConfirm(false)} title="Reset Duel?">
        <p className="text-slate-300 mb-6">Are you sure you want to reset the game? Both players will be restored to 8000 LP and history will be cleared.</p>
        <div className="flex gap-4">
          <Button variant="danger" onClick={handleReset} className="flex-1">CONFIRM RESET</Button>
          <Button variant="secondary" onClick={() => setShowConfirm(false)} className="flex-1">CANCEL</Button>
        </div>
      </Modal>
    </div>
  );
};
