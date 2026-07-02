import type { Guess } from "../types/guess";

export interface SavedGame {
   secretWord: string;
   guesses: Guess[];
   isWon: boolean;
   isGameOver: boolean;
}

const STORAGE_KEY = "clueless-game";
export function saveGame(game: SavedGame) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(game));
}

export function loadGame(): SavedGame | null {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return null;
  }

  try {
    return JSON.parse(saved) as SavedGame;
  } catch {
    return null;
  }
}

export function clearGame() {
  localStorage.removeItem(STORAGE_KEY);
}