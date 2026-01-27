
import { useState, useEffect, useMemo, useCallback } from 'react';
import { Deck, Card, DeckSection } from '../../../shared/types/yugioh';
import { DatabaseService } from '../../../shared/services/database.service';
import { YugiohService } from '../../../shared/services/yugioh.service';
import { useAuth } from '../../../shared/contexts/AuthContext';
import { useNotification } from '../../../shared/contexts/NotificationContext';

const INITIAL_DECK: Deck = {
  id: 'deck-1',
  name: 'New Deck',
  main: [],
  extra: [],
  side: []
};

interface SavedDecksMap {
  [id: string]: Deck;
}

export const useDeckManager = () => {
  const [decks, setDecks] = useState<SavedDecksMap>({});
  const [activeDeckId, setActiveDeckId] = useState<string>('deck-1');
  const [isSaving, setIsSaving] = useState(false);
  const [cloudSynced, setCloudSynced] = useState(false);
  
  const { user } = useAuth();
  const { showNotification } = useNotification();

  const activeDeck = useMemo(() => decks[activeDeckId] || INITIAL_DECK, [decks, activeDeckId]);

  // Load Decks
  useEffect(() => {
    const loadDecks = async () => {
      let loadedDecks: SavedDecksMap | null = null;
      
      // Try Cloud First
      if (user) {
         const { data, error } = await DatabaseService.getUserDecks(user.uid); // Fix: user.uid not user.id
         if (!error && data && data.length > 0) {
           const cloudDecks: SavedDecksMap = {};
           data.forEach((d: Deck) => cloudDecks[d.id] = d);
           setDecks(cloudDecks);
           setActiveDeckId(data[0].id);
           setCloudSynced(true);
           loadedDecks = cloudDecks;
         }
      } 
      
      // Fallback to Local
      if (!loadedDecks) {
        try {
          const savedDecksStr = localStorage.getItem('ygo_decks');
          if (savedDecksStr) {
            const parsedDecks = JSON.parse(savedDecksStr);
            setDecks(parsedDecks);
            const ids = Object.keys(parsedDecks);
            if (ids.length > 0) setActiveDeckId(ids[0]);
          } else {
            setDecks({ [INITIAL_DECK.id]: INITIAL_DECK });
          }
        } catch (e) {
          setDecks({ [INITIAL_DECK.id]: INITIAL_DECK });
        }
      }
    };
    loadDecks();
  }, [user]);

  const updateDeck = useCallback((newDeck: Deck, silent: boolean = false) => {
    setDecks(prev => {
        const updated = { ...prev, [newDeck.id]: newDeck };
        localStorage.setItem('ygo_decks', JSON.stringify(updated));
        return updated;
    });
    setCloudSynced(false);
  }, []);

  const createNewDeck = useCallback(() => {
    const id = user ? crypto.randomUUID() : `deck-${Date.now()}`;
    const newDeck: Deck = { id, name: 'Untitled Deck', main: [], extra: [], side: [] };
    updateDeck(newDeck);
    setActiveDeckId(id);
    showNotification('New deck created', 'success');
  }, [user, updateDeck, showNotification]);

  const deleteDeck = useCallback(async (id: string) => {
    if (Object.keys(decks).length <= 1) {
      showNotification("Cannot delete the last deck", "error");
      return;
    }
    if (confirm("Delete this deck permanently?")) {
      const newDecks = { ...decks };
      delete newDecks[id];
      setDecks(newDecks);
      localStorage.setItem('ygo_decks', JSON.stringify(newDecks));
      if (user) await DatabaseService.deleteDeck(id);
      
      if (activeDeckId === id) setActiveDeckId(Object.keys(newDecks)[0]);
      showNotification('Deck deleted', 'info');
    }
  }, [decks, activeDeckId, user, showNotification]);

  const addCard = useCallback((card: Card, section: DeckSection = 'main') => {
    const currentDeck = decks[activeDeckId];
    if (!currentDeck) return;

    const allCards = [...currentDeck.main, ...currentDeck.extra, ...currentDeck.side];
    const copies = allCards.filter(c => c.id === card.id).length;
    if (copies >= 3) {
      showNotification(`Limit reached: 3 copies of ${card.name}`, 'warning');
      return;
    }

    if (section === 'main' && currentDeck.main.length >= 60) return showNotification('Main Deck full', 'warning');
    if (section === 'extra' && currentDeck.extra.length >= 15) return showNotification('Extra Deck full', 'warning');
    if (section === 'side' && currentDeck.side.length >= 15) return showNotification('Side Deck full', 'warning');

    const newDeck = { ...currentDeck, [section]: [...currentDeck[section], card] };
    updateDeck(newDeck, true);
  }, [decks, activeDeckId, updateDeck, showNotification]);

  const removeCard = useCallback((cardId: number, section: DeckSection) => {
    const currentDeck = decks[activeDeckId];
    const newSection = [...currentDeck[section]];
    const index = newSection.findIndex(c => c.id === cardId); // Remove first instance found
    if (index > -1) {
        newSection.splice(index, 1);
        updateDeck({ ...currentDeck, [section]: newSection });
    }
  }, [decks, activeDeckId, updateDeck]);

  const removeCardByIndex = useCallback((index: number, section: DeckSection) => {
    const currentDeck = decks[activeDeckId];
    const newSection = [...currentDeck[section]];
    newSection.splice(index, 1);
    updateDeck({ ...currentDeck, [section]: newSection });
  }, [decks, activeDeckId, updateDeck]);

  const handleCloudSave = async () => {
     if (!user) return showNotification("Sign in to save to cloud", "warning");
     setIsSaving(true);
     const { error } = await DatabaseService.saveDeck(activeDeck, user.uid);
     setIsSaving(false);
     if (error) showNotification("Save failed: " + error.message, "error");
     else {
       showNotification("Deck saved to cloud", "success");
       setCloudSynced(true);
     }
  };

  const importDeck = async (file: File) => {
    if (YugiohService.getAllCards().length === 0) return showNotification("Database initializing. Please wait.", "warning");

    const text = await file.text();
    const lines = text.split('\n');
    let section: DeckSection = 'main';
    const newDeck = { ...activeDeck, main: [], extra: [], side: [] };
    const allCards = YugiohService.getAllCards();

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed === '#main') section = 'main';
      else if (trimmed === '#extra') section = 'extra';
      else if (trimmed === '!side') section = 'side';
      else {
        const match = trimmed.match(/^(\d+)/);
        if (match) {
           const id = parseInt(match[1]);
           const card = allCards.find(c => c.id === id); 
           if (card) {
             // @ts-ignore
             newDeck[section].push(card);
           }
        }
      }
    }
    updateDeck(newDeck);
    showNotification('Deck imported successfully', 'success');
  };

  return {
    decks,
    activeDeck,
    activeDeckId,
    setActiveDeckId,
    updateDeck,
    createNewDeck,
    deleteDeck,
    addCard,
    removeCard,
    removeCardByIndex,
    handleCloudSave,
    importDeck,
    isSaving,
    cloudSynced
  };
};
