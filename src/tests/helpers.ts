import { BASELINE_CONFIG, composeAct4Config, type Decisions } from '../game/platformConfig';
import { ACT1_SCENARIO, ACT4_SCENARIO } from '../game/scenarios';
import { createSession, sessionReducer, summarizeSession } from '../game/session';
import type { PlatformConfig, SessionAction, SessionScenario, SessionState } from '../game/types';

export function run(config: PlatformConfig, scenario: SessionScenario, actions: SessionAction[]): SessionState {
  return actions.reduce((s, a) => sessionReducer(config, scenario, s, a), createSession(config));
}

/** Act I: watch the lecture, let autoplay run twice, then leave. */
export const DRIFTING: SessionAction[] = [
  { type: 'watch', videoId: 'bayes-visual', source: 'featured' },
  { type: 'continueAutoplay' },
  { type: 'continueAutoplay' },
  { type: 'stopAutoplay' },
  { type: 'requestExit' },
];

/** Act I: watch the lecture, turn autoplay off, stop, leave. */
export const FOCUSED: SessionAction[] = [
  { type: 'toggleAutoplay' },
  { type: 'watch', videoId: 'bayes-visual', source: 'featured' },
  { type: 'requestExit' },
];

export const act1Summary = (actions: SessionAction[]) =>
  summarizeSession(BASELINE_CONFIG, ACT1_SCENARIO, run(BASELINE_CONFIG, ACT1_SCENARIO, actions));

export const config4 = (d: Decisions) => composeAct4Config(d);
export { ACT1_SCENARIO, ACT4_SCENARIO, BASELINE_CONFIG };
