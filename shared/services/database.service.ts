import { db } from '../config/firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  getDoc,
  query, 
  where, 
  orderBy, 
  deleteDoc, 
  addDoc 
} from 'firebase/firestore';
import { Deck } from '../../apps/deck-builder/types';

// Helper for consistent error returns
const fail = (msg: string) => ({ data: null, error: { message: msg } });
const success = (data: any) => ({ data, error: null });

export const DatabaseService = {
  // === DECK OPERATIONS ===
  
  async saveDeck(deck: Deck, userId: string) {
    if (!userId) return fail('User not authenticated');
    
    try {
      // Use Firestore 'decks' collection. 
      // Doc ID = deck.id (if valid) or auto-id if we wanted, but keeping UUID logic is good.
      const deckRef = doc(db, 'decks', deck.id);
      
      const deckData = {
        userId,
        name: deck.name,
        // Firestore supports nested objects/arrays natively
        main: deck.main,
        extra: deck.extra,
        side: deck.side,
        updatedAt: new Date().toISOString()
      };

      await setDoc(deckRef, deckData, { merge: true });
      return success(deckData);
    } catch (e: any) {
      console.error("Save Deck Error:", e);
      return fail(e.message);
    }
  },
  
  async getUserDecks(userId: string) {
    if (!userId) return fail('User not authenticated');

    try {
      const q = query(
        collection(db, 'decks'), 
        where('userId', '==', userId),
        orderBy('updatedAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const decks: Deck[] = [];
      
      querySnapshot.forEach((doc) => {
        const d = doc.data();
        decks.push({
          id: doc.id,
          name: d.name || 'Untitled',
          main: d.main || [],
          extra: d.extra || [],
          side: d.side || []
        });
      });

      return success(decks);
    } catch (e: any) {
      // Index might be missing for compound query
      console.error("Get Decks Error:", e);
      return fail(e.message);
    }
  },
  
  async deleteDeck(deckId: string) {
    try {
      await deleteDoc(doc(db, 'decks', deckId));
      return success(true);
    } catch (e: any) {
      return fail(e.message);
    }
  },
  
  // === MATCH HISTORY ===
  
  async saveMatchHistory(matchData: any, userId: string) {
    if (!userId) return fail('User not authenticated');

    try {
      await addDoc(collection(db, 'match_history'), {
        userId,
        ...matchData,
        createdAt: new Date().toISOString()
      });
      return success(true);
    } catch (e: any) {
      return fail(e.message);
    }
  },
  
  async getUserMatchHistory(userId: string) {
    if (!userId) return fail('User not authenticated');

    try {
      const q = query(
        collection(db, 'match_history'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
        // .limit(50) // limit can be added to query if needed
      );
      
      const querySnapshot = await getDocs(q);
      const history = querySnapshot.docs.map(doc => ({
         id: doc.id,
         ...doc.data()
      }));
      
      return success(history.slice(0, 50)); // Client side slice if limit not in query
    } catch (e: any) {
      console.error("Match History Error:", e);
      return fail(e.message);
    }
  },
  
  // === USER PROFILE ===
  
  async updateUserProfile(userId: string, updates: { username?: string, avatar_url?: string }) {
    try {
      const userRef = doc(db, 'users', userId);
      await setDoc(userRef, { 
        ...updates, 
        updatedAt: new Date().toISOString() 
      }, { merge: true });
      return success(true);
    } catch (e: any) {
      return fail(e.message);
    }
  }
};
