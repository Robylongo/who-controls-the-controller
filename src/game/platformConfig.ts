/* ------------------------------------------------------------------ *
 * Platform configuration.
 *
 * Act I uses a fixed baseline. Act IV is composed in three layers, and
 * every change records where it came from, so the game can show which
 * features the developer built, which the executive imposed, and which
 * crept in through the incentives the executive set:
 *
 *   1. Developer design strategy (Act II)  - the starting build
 *   2. Executive policy (Act III)          - may override the build
 *   3. Evaluation criteria (Act III)       - how future work is tuned
 *   +  Developer communication (Act II)    - e.g. ethics review outcomes
 * ------------------------------------------------------------------ */

import type {
  CommunicationStrategy,
  DesignStrategy,
  EvaluationCriteria,
  ExecutivePolicy,
  FeatureNote,
  PlatformConfig,
} from './types';

export const BASELINE_CONFIG: PlatformConfig = {
  buildName: 'Loop 4.8',
  autoplayDefault: true,
  autoplayControl: 'player',
  autoplayGap: 1,
  asksIntent: false,
  intentUsedForAds: false,
  upNextPolicy: 'engagement',
  recommendationCount: 4,
  discoveryShelf: false,
  goalCompleteBanner: false,
  stoppingPoints: false,
  reminder: 'none',
  explainRecommendations: false,
  exitFriction: false,
  searchInterleave: false,
  notes: [{ text: 'Standard Loop experience.', origin: 'baseline' }],
};

export interface Decisions {
  design: DesignStrategy;
  communication: CommunicationStrategy;
  policy: ExecutivePolicy;
  criteria: EvaluationCriteria;
}

function designLayer(design: DesignStrategy): PlatformConfig {
  switch (design) {
    case 'engagement':
      return {
        ...BASELINE_CONFIG,
        buildName: 'Loop 5.0 · Momentum',
        autoplayDefault: true,
        autoplayControl: 'settings',
        autoplayGap: 2,
        recommendationCount: 6,
        discoveryShelf: true,
        notes: [
          { text: 'Autoplay on by default; the toggle moved into Settings to declutter the player.', origin: 'developer' },
          { text: 'Ranking now favors videos likely to extend a session.', origin: 'developer' },
          { text: 'New "Because you watched" discovery shelf.', origin: 'developer' },
        ],
      };
    case 'user-directed':
      return {
        ...BASELINE_CONFIG,
        buildName: 'Loop 5.0 · Purpose',
        autoplayDefault: false,
        autoplayControl: 'prominent',
        autoplayGap: 1,
        asksIntent: true,
        upNextPolicy: 'goal-first',
        recommendationCount: 3,
        goalCompleteBanner: true,
        stoppingPoints: true,
        notes: [
          { text: 'Autoplay off by default, with a visible toggle.', origin: 'developer' },
          { text: 'Loop asks what you came to do, and ranks results toward it.', origin: 'developer' },
          { text: 'Natural stopping points after each video.', origin: 'developer' },
          { text: 'Loop tells you when you have covered what you came for.', origin: 'developer' },
        ],
      };
    case 'negotiated':
      return {
        ...BASELINE_CONFIG,
        buildName: 'Loop 5.0 · Choice',
        autoplayDefault: true,
        autoplayControl: 'prominent',
        autoplayGap: 1,
        upNextPolicy: 'balanced',
        recommendationCount: 4,
        reminder: 'optional',
        explainRecommendations: true,
        notes: [
          { text: 'Autoplay stays on, but the toggle is prominent.', origin: 'developer' },
          { text: 'Optional session reminders.', origin: 'developer' },
          { text: '"Why this?" explanations on every recommendation.', origin: 'developer' },
        ],
      };
  }
}

function policyLayer(c: PlatformConfig, design: DesignStrategy, policy: ExecutivePolicy): PlatformConfig {
  const notes: FeatureNote[] = [...c.notes];
  const next = { ...c };

  if (policy === 'retain') {
    if (design === 'user-directed') {
      next.autoplayDefault = true;
      next.goalCompleteBanner = false;
      next.stoppingPoints = false;
      next.intentUsedForAds = true;
      notes.push(
        { text: 'Autoplay off by default', origin: 'developer', overridden: true },
        { text: 'Stopping points after each video', origin: 'developer', overridden: true },
        { text: '"You covered what you came for" message', origin: 'developer', overridden: true },
        {
          text: 'Autoplay default restored to ON and stopping points removed: they reduced session duration in testing.',
          origin: 'executive',
        },
        { text: 'The "what are you here to do?" prompt was kept. Its answers now feed ad targeting.', origin: 'executive' },
      );
    } else if (design === 'negotiated') {
      next.reminder = 'buried';
      notes.push(
        { text: 'Optional session reminders on the main screen', origin: 'developer', overridden: true },
        { text: 'Session reminders moved into Settings, off by default.', origin: 'executive' },
      );
    } else {
      notes.push({ text: 'Engagement build approved as shipped.', origin: 'executive' });
    }
  }

  if (policy === 'redefine') {
    if (design === 'engagement') {
      notes.push(
        { text: 'Autoplay on by default', origin: 'developer', overridden: true },
        { text: 'Autoplay toggle hidden in Settings', origin: 'developer', overridden: true },
      );
    }
    next.autoplayDefault = false;
    next.autoplayControl = 'prominent';
    next.exitFriction = false;
    if (!c.asksIntent) {
      notes.push({ text: 'Loop now asks what you came to do, to measure task completion.', origin: 'executive' });
    }
    next.asksIntent = true;
    next.intentUsedForAds = false;
    if (!c.goalCompleteBanner) {
      notes.push({ text: 'Loop now acknowledges when your stated goal is complete.', origin: 'executive' });
    }
    next.goalCompleteBanner = true;
    if (!c.stoppingPoints) {
      notes.push({ text: 'Natural stopping points added between videos.', origin: 'executive' });
    }
    next.stoppingPoints = true;
    if (design !== 'user-directed') {
      notes.push({ text: 'Autoplay off by default, by product policy.', origin: 'executive' });
    } else {
      notes.push({ text: 'User-directed build adopted as the new standard.', origin: 'executive' });
    }
  }

  if (policy === 'constrain') {
    if (c.autoplayControl !== 'prominent') {
      notes.push(
        { text: 'Autoplay toggle hidden in Settings', origin: 'developer', overridden: true },
        { text: 'Policy requires a visible autoplay control on the player.', origin: 'executive' },
      );
      next.autoplayControl = 'prominent';
    }
    if (!c.explainRecommendations) {
      notes.push({ text: 'Policy requires "Why this?" explanations on recommendations.', origin: 'executive' });
    }
    next.explainRecommendations = true;
    if (c.reminder === 'none' || c.reminder === 'buried') {
      notes.push({ text: 'Policy requires optional session reminders to be offered.', origin: 'executive' });
      next.reminder = 'optional';
    }
    next.exitFriction = false;
  }

  next.notes = notes;
  return next;
}

function criteriaLayer(c: PlatformConfig, policy: ExecutivePolicy, criteria: EvaluationCriteria): PlatformConfig {
  const next = { ...c, notes: [...c.notes] };

  if (criteria === 'engagement') {
    next.upNextPolicy = 'engagement';
    next.recommendationCount = Math.min(6, c.recommendationCount + 2);
    next.discoveryShelf = true;
    next.searchInterleave = true;
    next.notes.push(
      { text: 'Teams rewarded for watch time tuned "Up next" toward longer sessions.', origin: 'incentives' },
      { text: 'Search results now include "People also watch" items.', origin: 'incentives' },
    );
    if (policy === 'retain') {
      next.exitFriction = true;
      next.autoplayGap = Math.max(c.autoplayGap, 2);
      next.notes.push({ text: 'Growth experiment: a "Before you go" screen when leaving.', origin: 'incentives' });
    }
    if (policy === 'redefine') {
      next.notes.push({
        text: 'Policy says "task completion", but reviews still reward minutes. Ranking quietly drifted back toward engagement.',
        origin: 'incentives',
      });
    }
  } else if (criteria === 'combined') {
    next.upNextPolicy = c.upNextPolicy === 'goal-first' ? 'goal-first' : 'balanced';
    next.recommendationCount = 4;
    next.notes.push({ text: 'Teams rewarded for a blend of watch time and task completion tuned ranking toward balance.', origin: 'incentives' });
  } else {
    next.upNextPolicy = 'goal-first';
    next.recommendationCount = Math.max(3, Math.min(c.recommendationCount, 4));
    next.discoveryShelf = false;
    next.notes.push({ text: 'Teams rewarded for user goals tuned ranking to put relevant results first.', origin: 'incentives' });
    if (policy === 'retain') {
      next.notes.push({
        text: 'Policy still prizes session duration, so autoplay stayed on. The two goals pull against each other.',
        origin: 'incentives',
      });
    }
  }
  return next;
}

function communicationLayer(c: PlatformConfig, communication: CommunicationStrategy, policy: ExecutivePolicy): PlatformConfig {
  const next = { ...c, notes: [...c.notes] };
  if (communication === 'ethics') {
    if (policy === 'retain') {
      next.notes.push({ text: 'Ethics review filed. Response: "noted; no product changes required."', origin: 'ethics-review' });
    } else if (!c.explainRecommendations) {
      next.explainRecommendations = true;
      next.notes.push({ text: 'Ethics review outcome: recommendations must explain themselves.', origin: 'ethics-review' });
    } else {
      next.notes.push({ text: 'Ethics review cited in the new policy.', origin: 'ethics-review' });
    }
  }
  if (communication === 'metrics' && policy !== 'retain' && !c.asksIntent) {
    next.asksIntent = true;
    next.notes.push({ text: 'Your proposed task-completion metric shipped as a "What are you here to do?" prompt.', origin: 'memo' });
  }
  return next;
}

/** Compose the Act IV platform from the decisions made in Acts II and III. */
export function composeAct4Config(d: Decisions): PlatformConfig {
  const designed = designLayer(d.design);
  const governed = policyLayer(designed, d.design, d.policy);
  const incentivized = criteriaLayer(governed, d.policy, d.criteria);
  return communicationLayer(incentivized, d.communication, d.policy);
}

/** True when the executive layer undid any part of the developer's design. */
export function wasOverridden(config: PlatformConfig): boolean {
  return config.notes.some((n) => n.overridden);
}

/** Human-readable list of controls available to the user in a given configuration. */
export function availableControls(config: PlatformConfig): string[] {
  const controls: string[] = ['Search', 'Close Loop at any time'];
  if (config.autoplayControl === 'player') controls.push('Autoplay toggle (small, on the player)');
  if (config.autoplayControl === 'prominent') controls.push('Autoplay toggle (prominent)');
  if (config.autoplayControl === 'settings') controls.push('Autoplay toggle (inside Settings)');
  if (config.asksIntent) controls.push('State your goal for the session');
  if (config.reminder === 'optional' || config.reminder === 'default-on') controls.push('Session reminder');
  if (config.reminder === 'buried') controls.push('Session reminder (inside Settings)');
  if (config.explainRecommendations) controls.push('"Why this?" on recommendations');
  if (config.goalCompleteBanner) controls.push('Goal-complete check-in');
  if (config.stoppingPoints) controls.push('Stopping points between videos');
  return controls;
}

/**
 * An internal, never-displayed estimate of how much the configuration
 * supports deliberate, goal-directed use. Used only to choose which
 * interpretive sentence to show at the end.
 */
export function supportLevel(config: PlatformConfig): 'supportive' | 'mixed' | 'pulling' {
  let s = 0;
  if (!config.autoplayDefault) s += 2;
  if (config.autoplayControl === 'prominent') s += 1;
  if (config.autoplayControl === 'settings') s -= 1;
  if (config.asksIntent) s += 1;
  if (config.goalCompleteBanner) s += 1;
  if (config.stoppingPoints) s += 1;
  if (config.reminder === 'optional' || config.reminder === 'default-on') s += 1;
  if (config.explainRecommendations) s += 1;
  if (config.upNextPolicy === 'goal-first') s += 1;
  if (config.upNextPolicy === 'engagement') s -= 2;
  if (config.exitFriction) s -= 2;
  if (config.discoveryShelf) s -= 1;
  if (config.searchInterleave) s -= 1;
  if (s >= 4) return 'supportive';
  if (s >= 0) return 'mixed';
  return 'pulling';
}
