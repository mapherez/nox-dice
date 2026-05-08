import { create } from 'zustand';

type GameStoreState = {
  initialized: boolean;
};

export const useGameStore = create<GameStoreState>(() => ({
  initialized: true,
}));
