import React, { createContext, useContext } from 'react';
import { useGameStore, GameStore } from '../store/useGameStore';

export type GameContextType = GameStore;

const GameContext = createContext<GameContextType | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const store = useGameStore();

  return <GameContext.Provider value={store}>{children}</GameContext.Provider>;
};

export const useGame = (): GameContextType => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
