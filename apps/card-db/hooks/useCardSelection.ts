
import { useNavigate } from 'react-router-dom';
import { Card } from '../types/card.types';
import { useNotification } from '../../../shared/contexts/NotificationContext';

export function useCardSelection() {
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const addToDeckBuilder = (card: Card) => {
    // Navigate to Deck Builder with state
    navigate('/deck-builder', { state: { cardToAdd: card } });
    showNotification(`${card.name} sent to Deck Builder`, 'success');
  };

  return { addToDeckBuilder };
}
