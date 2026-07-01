import React, { createContext, useContext } from 'react';
import { useGameStore } from '../store/useGameStore';
import { GameState, Position, TowerType, TargetPriority } from '../types';

export interface GameContextType extends GameState {
  startGame: () => void;
  startWave: () => void;
  buildTower: (type: TowerType, pos: Position) => void;
  upgradeTower: (id: string, upgradeType: TowerType) => void;
  sellTower: (id: string) => void;
  selectGrid: (pos: Position) => void;
  selectTower: (id: string | null) => void;
  updateGame: (deltaTime: number) => void;
  setTargetPriority: (id: string, priority: TargetPriority) => void;
  castLightningStrike: () => void;
  castGlobalFreeze: () => void;
}

const GameContext = createContext<GameContextType | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const store = useGameStore();

  return (
    <GameContext.Provider value={store}>
      {children}
    </GameContext.Provider>
  );
};

export const useGame = (): GameContextType => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
