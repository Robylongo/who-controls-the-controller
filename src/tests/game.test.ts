import { describe, expect, it } from 'vitest';
import {
  classifySession,
  compareSessions,
  developerBrief,
  interpret,
  performanceReview,
  quarterlyReport,
} from '../game/consequences';
import { initialState } from '../game/initialState';
import { gameReducer } from '../game/reducer';
import { summarizeSession } from '../game/session';
import type { GameAction, GameState, SessionAction } from '../game/types';
import { ACT1_SCENARIO, ACT4_SCENARIO, BASELINE_CONFIG, DRIFTING, FOCUSED, act1Summary, config4, run } from './helpers';

const play = (state: GameState, actions: GameAction[]) => actions.reduce(gameReducer, state);
const sess = (act: 'act1' | 'act4', actions: SessionAction[]): GameAction[] =>
  actions.map((action) => ({ type: 'SESSION', act, action }));

function fullRun(act1: SessionAction[], act4: SessionAction[]): GameState {
  return play(initialState, [
    { type: 'GOTO', from: 'intro', to: 'act1' },
    ...sess('act1', act1),
    { type: 'GOTO', from: 'act1', to: 'act1-debrief' },
    { type: 'GOTO', from: 'act1-debrief', to: 'act2' },
    { type: 'CHOOSE_DESIGN', design: 'negotiated' },
    { type: 'CHOOSE_COMMUNICATION', communication: 'metrics' },
    { type: 'GOTO', from: 'act2', to: 'act3' },
    { type: 'CHOOSE_POLICY', policy: 'constrain' },
    { type: 'CHOOSE_CRITERIA', criteria: 'combined' },
    { type: 'GOTO', from: 'act3', to: 'act3-cascade' },
    { type: 'GOTO', from: 'act3-cascade', to: 'act4' },
    ...sess('act4', act4),
    { type: 'GOTO', from: 'act4', to: 'reflection' },
  ]);
}

describe('full experience', () => {
  it('completes every act and reaches the reflection', () => {
    const s = fullRun(DRIFTING, [{ type: 'watch', videoId: 'recursion-frames', source: 'featured' }, { type: 'requestExit' }]);
    expect(s.scene).toBe('reflection');
    expect(s.act1Summary).not.toBeNull();
    expect(s.act4Summary).not.toBeNull();
    expect(s.act4Config?.buildName).toContain('Choice');
  });

  it('replaying resets all state', () => {
    const s = fullRun(FOCUSED, [{ type: 'requestExit' }]);
    const reset = gameReducer(s, { type: 'RESTART' });
    expect({ ...reset, runs: 0 }).toEqual(initialState);
  });

  it('exploring a different path keeps Act I but clears later decisions', () => {
    const s = fullRun(FOCUSED, [{ type: 'requestExit' }]);
    const next = gameReducer(s, { type: 'EXPLORE_DIFFERENT_PATH' });
    expect(next.scene).toBe('act2');
    expect(next.act1Summary).toEqual(s.act1Summary);
    expect(next.developer.design).toBeNull();
    expect(next.executive.policy).toBeNull();
    expect(next.act4Summary).toBeNull();
  });

  it('ignores stale transitions, so a double click cannot skip a scene', () => {
    const once = gameReducer(initialState, { type: 'GOTO', from: 'intro', to: 'act1' });
    const twice = gameReducer(once, { type: 'GOTO', from: 'intro', to: 'act1' });
    expect(twice).toBe(once);
    // Cannot leave a session that has not ended.
    expect(gameReducer(once, { type: 'GOTO', from: 'act1', to: 'act1-debrief' }).scene).toBe('act1');
  });
});

describe('Act I behaviour shapes the developer dashboard', () => {
  it('reads a long session as success and a short one as a retention problem', () => {
    const deep = developerBrief(act1Summary(DRIFTING));
    const brief = developerBrief(act1Summary(FOCUSED));
    expect(deep.profile).toBe('deep');
    expect(brief.profile).toBe('brief');
    expect(deep.headline).toMatch(/working/i);
    expect(brief.headline).toMatch(/retention/i);
    expect(deep.managerMessage).not.toEqual(brief.managerMessage);
    expect(deep.metrics[0].value).not.toEqual(brief.metrics[0].value);
  });

  it('records the required Act I facts', () => {
    const s = act1Summary(DRIFTING);
    expect(s.videos).toBe(3);
    expect(s.relevant).toBe(1);
    expect(s.unrelated).toBe(2);
    expect(s.recommendationInfluenced).toBe(true);
    expect(s.autoplayDisabled).toBe(false);
    expect(s.endedIntentionally).toBe(true);
    expect(s.discoveries).toHaveLength(2);

    const f = act1Summary(FOCUSED);
    expect(f.outcome).toBe('complete');
    expect(f.autoplayDisabled).toBe(true);
    expect(f.recommendationInfluenced).toBe(false);
  });

  it('ends the session automatically when the night runs out', () => {
    const actions: SessionAction[] = [
      { type: 'watch', videoId: 'bayes-visual', source: 'featured' },
      ...Array.from({ length: 10 }, () => ({ type: 'continueAutoplay' }) as SessionAction),
    ];
    const s = run(BASELINE_CONFIG, ACT1_SCENARIO, actions);
    expect(s.view).toBe('ended');
    expect(s.endedBy).toBe('clock');
    expect(summarizeSession(BASELINE_CONFIG, ACT1_SCENARIO, s).endedIntentionally).toBe(false);
  });
});

describe('developer decisions change the executive report', () => {
  it('different designs produce different projections', () => {
    const a = quarterlyReport('engagement', 'silent', 'deep');
    const b = quarterlyReport('user-directed', 'silent', 'deep');
    expect(a.metrics[0].value).not.toEqual(b.metrics[0].value);
    expect(a.shortTermRevenue).not.toEqual(b.shortTermRevenue);
  });

  it('raising concerns changes what the executive can see', () => {
    const silent = quarterlyReport('engagement', 'silent', 'deep');
    const evidence = quarterlyReport('engagement', 'evidence', 'deep');
    const ethics = quarterlyReport('engagement', 'ethics', 'deep');
    expect(silent.memo).toBeNull();
    expect(silent.ethicsFlag).toBeNull();
    expect(silent.metrics.find((m) => m.label === 'User task completion')?.available).toBe(false);
    expect(evidence.memo).not.toBeNull();
    expect(ethics.ethicsFlag).not.toBeNull();
    expect(ethics.metrics.find((m) => m.label === 'User trust')?.available).toBe(true);
  });

  it('ethical resistance is not costless', () => {
    const silent = performanceReview('engagement', 'silent', 'deep', 20);
    const resist = performanceReview('user-directed', 'ethics', 'brief', 97);
    expect(silent.standing).toBe('strong');
    expect(resist.standing).toBe('precarious');
  });

  it('never assumes ethical design must lose money: long-term ranges overlap', () => {
    const e = quarterlyReport('engagement', 'silent', 'deep').longTermRevenue;
    const u = quarterlyReport('user-directed', 'silent', 'deep').longTermRevenue;
    expect(e).toMatch(/−\d+% to \+\d+%/);
    expect(u).toMatch(/−\d+% to \+\d+%/);
  });
});

describe('users keep their agency in any environment', () => {
  it('a user can finish under the most distracting design', () => {
    const cfg = config4({ design: 'engagement', communication: 'silent', policy: 'retain', criteria: 'engagement' });
    const s = run(cfg, ACT4_SCENARIO, [
      { type: 'watch', videoId: 'recursion-frames', source: 'featured' },
      { type: 'stopAutoplay' },
      { type: 'requestExit' },
      { type: 'confirmExit' },
    ]);
    expect(s.view).toBe('ended');
    expect(summarizeSession(cfg, ACT4_SCENARIO, s).outcome).toBe('complete');
    expect(s.exitAttempts).toBe(1); // it took an extra step
  });

  it('a user can waste the evening under the most supportive design', () => {
    const cfg = config4({ design: 'user-directed', communication: 'ethics', policy: 'redefine', criteria: 'user-centered' });
    const s = run(cfg, ACT4_SCENARIO, [
      { type: 'setIntent', intent: 'browse' },
      { type: 'watch', videoId: 'octopus', source: 'recommendation' },
      { type: 'watch', videoId: 'speedrun', source: 'recommendation' },
      { type: 'watch', videoId: 'moon', source: 'recommendation' },
      { type: 'requestExit' },
    ]);
    const sum = summarizeSession(cfg, ACT4_SCENARIO, s);
    expect(sum.outcome).toBe('incomplete');
    expect(sum.unrelated).toBe(3);
  });

  it('the goal check-in can be ignored', () => {
    const cfg = config4({ design: 'user-directed', communication: 'silent', policy: 'redefine', criteria: 'user-centered' });
    let s = run(cfg, ACT4_SCENARIO, [
      { type: 'setIntent', intent: 'goal' },
      { type: 'watch', videoId: 'recursion-frames', source: 'featured' },
    ]);
    expect(s.goalBannerVisible).toBe(true);
    s = run(cfg, ACT4_SCENARIO, [
      { type: 'setIntent', intent: 'goal' },
      { type: 'watch', videoId: 'recursion-frames', source: 'featured' },
      { type: 'dismissGoalBanner' },
      { type: 'watch', videoId: 'octopus', source: 'recommendation' },
    ]);
    expect(s.watched[1].afterGoal).toBe(true);
  });
});

describe('the final comparison reflects recorded behaviour', () => {
  it('reports the actual numbers from both sessions', () => {
    const a = act1Summary(DRIFTING);
    const cfg = config4({ design: 'negotiated', communication: 'silent', policy: 'constrain', criteria: 'combined' });
    const b = summarizeSession(
      cfg,
      ACT4_SCENARIO,
      run(cfg, ACT4_SCENARIO, [{ type: 'toggleAutoplay' }, { type: 'watch', videoId: 'recursion-frames', source: 'featured' }, { type: 'requestExit' }]),
    );
    const rows = compareSessions(a, b);
    const row = (l: string) => rows.find((r) => r.label === l)!;
    expect(row('Time spent').first).toContain(`${a.minutes} min`);
    expect(row('Time spent').second).toContain(`${b.minutes} min`);
    expect(row('Relevant content viewed').first).toBe(String(a.relevant));
    expect(row('Original objective').second).toBe('Completed');
    expect(row('Unplanned exploration').first).toContain('2 videos');
  });

  it('interprets without a numeric score', () => {
    const a = act1Summary(DRIFTING);
    const cfg = config4({ design: 'engagement', communication: 'silent', policy: 'retain', criteria: 'engagement' });
    const b = summarizeSession(cfg, ACT4_SCENARIO, run(cfg, ACT4_SCENARIO, [{ type: 'requestExit' }, { type: 'confirmExit' }]));
    const r = interpret('engagement', 'silent', 'retain', 'engagement', cfg, a, b);
    expect(r.headline).toMatch(/commercial sustainability/);
    expect(r.headline + r.body.join(' ')).not.toMatch(/score|\/100|points/i);
    expect(classifySession(a)).toBe('deep');
  });
});
