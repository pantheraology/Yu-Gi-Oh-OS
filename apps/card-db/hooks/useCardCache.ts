
import { useEffect, useState } from 'react';
import { Card } from '../types/card.types';
import { YGOProDeckService } from '../services/ygoprodeck.service';

export function useCardCache() {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadCards = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await YGOProDeckService.getAllCards();
      setCards(data);
    } catch (e: any) {
      console.error(e);
      setError(e?.message || 'Failed to load cards');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCards();
  }, []);

  return {
    cards,
    loading,
    error,
    reload: loadCards,
  };
}
