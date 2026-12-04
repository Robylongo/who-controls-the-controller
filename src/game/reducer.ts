/* ------------------------------------------------------------------ *
 * Central game reducer. Every scene transition names the scene it is
 * leaving (`from`); a transition whose `from` no longer matches the
 * current scene is ignored. This makes accidental double-clicks and
 * repeated key presses harmless.
 * ------------------------------------------------------------------ */

import { classifySession, computePressure, developerBrief, performanceReview } from './consequences';
import { initialState } from './initialState';
import { BASELINE_CONFIG, composeAct4Config } from './platformConfig';
import { ACT1_SCENARIO, ACT4_SCENARIO } from './scenarios';
import { createSession, sessionReducer, summarizeSession } from './session';
import type { GameAction, GameState, PlatformConfig, SceneId } from './types';

/** The act number shown in the progress indicator for each scene. */
export const SCENE_ACT: Record<SceneId, number> = {
  intro: 0,
  act1: 1,
  'act1-debrief': 1,
  act2: 2,
  act3: 3,
  'act3-cascade': 3,
  act4: 4,
  reflection: 5,
  philosophy: 5,
};

export function configFor(state: GameState, act: 'act1' | 'act4'): PlatformConfig {
  return act === 'act1' ? BASELINE_CONFIG : (state.act4Config ?? BASELINE_CONFIG);
}

export function scenarioFor(act: 'act1' | 'act4') {
  return act === 'act1' ? ACT1_SCENARIO : ACT4_SCENARIO;
}

function enter(state: GameState, to: SceneId): GameState | null {
  switch (to) {
    case 'act1':
      return { ...state, scene: 'act1', act1: createSession(BASELINE_CONFIG), act1Summary: null };
    case 'act1-debrief': {
      if (!state.act1 || state.act1.view !== 'ended') return null;
      return { ...state, scene: to, act1Summary: summarizeSession(BASELINE_CONFIG, ACT1_SCENARIO, state.act1) };
    }
    case 'act2': {
      if (!state.act1Summary) return null;
      return {
        ...state,
        scene: to,
        developer: {
          design: null,
          communication: null,
          pressure: developerBrief(state.act1Summary).basePressure,
          review: null,
        },
      };
    }
    case 'act3':
      if (!state.developer.review) return null;
      return { ...state, scene: to };
    case 'act3-cascade': {
      const { design, communication } = state.developer;
      const { policy, criteria } = state.executive;
      if (!design || !communication || !policy || !criteria) return null;
      return { ...state, scene: to, act4Config: composeAct4Config({ design, communication, policy, criteria }) };
    }
    case 'act4':
      if (!state.act4Config) return null;
      return { ...state, scene: to, act4: createSession(state.act4Config), act4Summary: null };
    case 'reflection': {
      if (state.act4Summary) return { ...state, scene: to };
      if (!state.act4 || state.act4.view !== 'ended' || !state.act4Config) return null;
      return {
        ...state,
        scene: to,
        act4Summary: summarizeSession(state.act4Config, ACT4_SCENARIO, state.act4),
        runs: state.runs + 1,
      };
    }
    default:
      return { ...state, scene: to };
  }
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'GOTO': {
      if (state.scene !== action.from) return state;
      return enter(state, action.to) ?? state;
    }

    case 'SESSION': {
      if (state.scene !== action.act) return state;
      const session = state[action.act];
      if (!session) return state;
      const next = sessionReducer(configFor(state, action.act), scenarioFor(action.act), session, action.action);
      return next === session ? state : { ...state, [action.act]: next };
    }

    case 'CHOOSE_DESIGN': {
      if (state.scene !== 'act2' || !state.act1Summary) return state;
      const base = developerBrief(state.act1Summary).basePressure;
      return {
        ...state,
        developer: {
          design: action.design,
          communication: null,
          review: null,
          pressure: computePressure(base, action.design, null),
        },
      };
    }

    case 'CHOOSE_COMMUNICATION': {
      if (state.scene !== 'act2' || !state.act1Summary || !state.developer.design) return state;
      const base = developerBrief(state.act1Summary).basePressure;
      const pressure = computePressure(base, state.developer.design, action.communication);
      return {
        ...state,
        developer: {
          ...state.developer,
          communication: action.communication,
          pressure,
          review: performanceReview(
            state.developer.design,
            action.communication,
            classifySession(state.act1Summary),
            pressure,
          ),
        },
      };
    }

    case 'CHOOSE_POLICY':
      if (state.scene !== 'act3') return state;
      return { ...state, executive: { ...state.executive, policy: action.policy } };

    case 'CHOOSE_CRITERIA':
      if (state.scene !== 'act3') return state;
      return { ...state, executive: { ...state.executive, criteria: action.criteria } };

    case 'OPEN_PHILOSOPHY':
      if (state.scene === 'philosophy') return state;
      return { ...state, philosophyReturn: state.scene, scene: 'philosophy' };

    case 'CLOSE_PHILOSOPHY':
      if (state.scene !== 'philosophy') return state;
      return { ...state, scene: state.philosophyReturn };

    case 'RESTART':
      return { ...initialState, runs: state.runs };

    case 'EXPLORE_DIFFERENT_PATH': {
      if (!state.act1Summary) return { ...initialState, runs: state.runs };
      const next: GameState = {
        ...initialState,
        runs: state.runs,
        act1: state.act1,
        act1Summary: state.act1Summary,
        scene: 'act1-debrief',
      };
      return enter(next, 'act2') ?? next;
    }
  }
}
