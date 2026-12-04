import type { GameState } from './types';

export const initialState: GameState = {
  scene: 'intro',
  philosophyReturn: 'intro',
  act1: null,
  act1Summary: null,
  developer: { design: null, communication: null, pressure: 0, review: null },
  executive: { policy: null, criteria: null },
  act4Config: null,
  act4: null,
  act4Summary: null,
  runs: 0,
};
