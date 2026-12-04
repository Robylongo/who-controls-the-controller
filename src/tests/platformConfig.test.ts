import { describe, expect, it } from 'vitest';
import { availableControls, composeAct4Config, wasOverridden } from '../game/platformConfig';
import type { CommunicationStrategy, DesignStrategy, EvaluationCriteria, ExecutivePolicy } from '../game/types';

const designs: DesignStrategy[] = ['engagement', 'user-directed', 'negotiated'];
const comms: CommunicationStrategy[] = ['silent', 'evidence', 'metrics', 'ethics'];
const policies: ExecutivePolicy[] = ['retain', 'redefine', 'constrain'];
const criteria: EvaluationCriteria[] = ['engagement', 'combined', 'user-centered'];

const fingerprint = (c: ReturnType<typeof composeAct4Config>) => {
  const rest: Partial<typeof c> = { ...c };
  delete rest.notes;
  delete rest.buildName;
  return JSON.stringify(rest);
};

describe('composeAct4Config', () => {
  it('produces several genuinely different interfaces across the 108 combinations', () => {
    const prints = new Set<string>();
    for (const d of designs) for (const m of comms) for (const p of policies) for (const c of criteria) {
      prints.add(fingerprint(composeAct4Config({ design: d, communication: m, policy: p, criteria: c })));
    }
    expect(prints.size).toBeGreaterThan(15);
  });

  it('engagement-first policies produce the engagement interface', () => {
    const c = composeAct4Config({ design: 'engagement', communication: 'silent', policy: 'retain', criteria: 'engagement' });
    expect(c.autoplayDefault).toBe(true);
    expect(c.autoplayControl).toBe('settings');
    expect(c.exitFriction).toBe(true);
    expect(c.discoveryShelf).toBe(true);
    expect(c.stoppingPoints).toBe(false);
    expect(c.recommendationCount).toBe(6);
  });

  it('user-directed policies produce the user-directed interface', () => {
    const c = composeAct4Config({ design: 'user-directed', communication: 'silent', policy: 'redefine', criteria: 'user-centered' });
    expect(c.autoplayDefault).toBe(false);
    expect(c.asksIntent).toBe(true);
    expect(c.goalCompleteBanner).toBe(true);
    expect(c.upNextPolicy).toBe('goal-first');
    expect(c.exitFriction).toBe(false);
  });

  it('negotiated design keeps controls prominent and recommendations explained', () => {
    const c = composeAct4Config({ design: 'negotiated', communication: 'silent', policy: 'constrain', criteria: 'combined' });
    expect(c.autoplayControl).toBe('prominent');
    expect(c.explainRecommendations).toBe(true);
    expect(c.reminder).toBe('optional');
  });

  it('the same executive choice yields different results for different developer designs', () => {
    const a = composeAct4Config({ design: 'engagement', communication: 'silent', policy: 'constrain', criteria: 'combined' });
    const b = composeAct4Config({ design: 'user-directed', communication: 'silent', policy: 'constrain', criteria: 'combined' });
    expect(a.autoplayDefault).not.toBe(b.autoplayDefault);
  });

  it('makes executive overrides of the developer explicit', () => {
    const c = composeAct4Config({ design: 'user-directed', communication: 'evidence', policy: 'retain', criteria: 'engagement' });
    expect(wasOverridden(c)).toBe(true);
    expect(c.autoplayDefault).toBe(true);
    expect(c.intentUsedForAds).toBe(true);
    expect(c.notes.filter((n) => n.overridden).length).toBeGreaterThan(0);
    const kept = composeAct4Config({ design: 'user-directed', communication: 'evidence', policy: 'redefine', criteria: 'user-centered' });
    expect(wasOverridden(kept)).toBe(false);
  });

  it('evaluation criteria change the platform even under the same policy', () => {
    const e = composeAct4Config({ design: 'negotiated', communication: 'silent', policy: 'redefine', criteria: 'engagement' });
    const u = composeAct4Config({ design: 'negotiated', communication: 'silent', policy: 'redefine', criteria: 'user-centered' });
    expect(e.upNextPolicy).toBe('engagement');
    expect(u.upNextPolicy).toBe('goal-first');
    expect(e.searchInterleave).toBe(true);
    expect(u.searchInterleave).toBe(false);
  });

  it('developer communication can reach the interface', () => {
    const silent = composeAct4Config({ design: 'engagement', communication: 'silent', policy: 'redefine', criteria: 'combined' });
    const ethics = composeAct4Config({ design: 'engagement', communication: 'ethics', policy: 'redefine', criteria: 'combined' });
    expect(silent.explainRecommendations).toBe(false);
    expect(ethics.explainRecommendations).toBe(true);
  });

  it('lists available controls for display', () => {
    const c = composeAct4Config({ design: 'negotiated', communication: 'silent', policy: 'constrain', criteria: 'combined' });
    expect(availableControls(c)).toContain('Session reminder');
  });
});
