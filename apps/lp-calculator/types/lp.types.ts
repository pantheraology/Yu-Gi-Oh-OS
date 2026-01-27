export interface Player {
  id: string;
  name: string;
  lifePoints: number;
  color: string; // 'cyan' | 'orange' usually
}

export interface HistoryEntry {
  id: string;
  timestamp: Date;
  playerId: string;
  playerName: string;
  change: number; // Positive or negative
  newTotal: number;
  reason?: string;
}

export interface GameState {
  players: Player[];
  history: HistoryEntry[];
  startingLP: number;
  gameStartTime: Date;
}
