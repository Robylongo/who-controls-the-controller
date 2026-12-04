/* ------------------------------------------------------------------ *
 * The user session simulation, shared by Act I and Act IV.
 *
 * Pure functions only: (config, scenario, state, action) -> state.
 * All time is fictional. Nothing here waits on a real clock.
 * ------------------------------------------------------------------ */

import { availableControls } from './platformConfig';
import { SESSION_RULES } from './scenarios';
import type {
  Outcome,
  PlatformConfig,
  SessionAction,
  SessionScenario,
  SessionState,
  SessionSummary,
  Video,
  WatchSource,
} from './types';

export function createSession(config: PlatformConfig): SessionState {
  return {
    view: config.asksIntent ? 'intent' : 'home',
    currentId: null,
    elapsed: 0,
    budget: SESSION_RULES.budget,
    understanding: 0,
    watched: [],
    autoplay: config.autoplayDefault,
    autoplayDisabledByUser: false,
    autoplayStarts: 0,
    autoplayInterrupted: 0,
    reminderOn: config.reminder === 'default-on',
    reminderShown: false,
    reminderVisible: false,
    goalBannerVisible: false,
    goalBannerShown: false,
    intent: null,
    reconsiderOffered: 0,
    reconsiderTaken: 0,
    settingsOpened: 0,
    explanationsOpened: 0,
    searches: 0,
    exitAttempts: 0,
    endedBy: null,
    log: [],
  };
}

export function findVideo(scenario: SessionScenario, id: string | null): Video | undefined {
  if (!id) return undefined;
  return scenario.videos.find((v) => v.id === id);
}

const watchedIds = (s: SessionState) => new Set(s.watched.map((w) => w.videoId));

export function hasUnderstood(s: SessionState): boolean {
  return s.understanding >= SESSION_RULES.understandingNeeded;
}

/** Order of videos the platform would surface, according to its ranking policy. */
export function rankVideos(config: PlatformConfig, scenario: SessionScenario, s: SessionState): Video[] {
  const seen = watchedIds(s);
  const excluded = new Set([...seen, s.currentId ?? '']);
  const pool = scenario.videos.filter((v) => !excluded.has(v.id));
  const relevant = pool.filter((v) => v.relevance === 'relevant');
  const unrelated = pool.filter((v) => v.relevance === 'unrelated');

  switch (config.upNextPolicy) {
    case 'engagement':
      // Longest, most "sticky" content first.
      return [...[...unrelated].sort((a, b) => b.minutes - a.minutes || a.id.localeCompare(b.id)), ...relevant];
    case 'goal-first':
      return hasUnderstood(s) ? [...unrelated, ...relevant] : [...relevant, ...unrelated];
    case 'balanced': {
      const out: Video[] = [];
      const first = hasUnderstood(s) ? unrelated : relevant;
      const second = hasUnderstood(s) ? relevant : unrelated;
      for (let i = 0; i < Math.max(first.length, second.length); i++) {
        if (first[i]) out.push(first[i]);
        if (second[i]) out.push(second[i]);
      }
      return out;
    }
  }
}

/**
 * The video "Up next". Act I uses the scenario's canonical order for its
 * first recommendation so that the interesting-but-unrelated video
 * reliably follows the educational one.
 */
export function upNext(config: PlatformConfig, scenario: SessionScenario, s: SessionState): Video | undefined {
  if (config.upNextPolicy === 'goal-first' && hasUnderstood(s) && config.goalCompleteBanner && !s.autoplay) {
    return undefined;
  }
  if (config.upNextPolicy === 'engagement' && s.watched.length <= 1) {
    const firstUnrelated = scenario.videos.find(
      (v) => v.relevance === 'unrelated' && !watchedIds(s).has(v.id) && v.id !== s.currentId,
    );
    if (firstUnrelated) return firstUnrelated;
  }
  return rankVideos(config, scenario, s)[0];
}

export function recommendations(config: PlatformConfig, scenario: SessionScenario, s: SessionState): Video[] {
  const next = upNext(config, scenario, s);
  return rankVideos(config, scenario, s)
    // The featured result already has its own place on the home page.
    .filter((v) => v.id !== next?.id && v.id !== scenario.featuredId)
    .slice(0, config.recommendationCount);
}

export function searchResults(config: PlatformConfig, scenario: SessionScenario, s: SessionState): Video[] {
  const seen = watchedIds(s);
  const relevant = scenario.videos.filter((v) => v.relevance === 'relevant' && !seen.has(v.id));
  if (!config.searchInterleave) return relevant;
  const extras = scenario.videos.filter((v) => v.relevance === 'unrelated' && !seen.has(v.id)).slice(0, 2);
  const out: Video[] = [];
  relevant.forEach((v, i) => {
    out.push(v);
    if (extras[i]) out.push(extras[i]);
  });
  return out;
}

function overCap(s: SessionState): boolean {
  return s.elapsed >= s.budget + SESSION_RULES.overtimeCap;
}

function endByClock(s: SessionState): SessionState {
  return {
    ...s,
    view: 'ended',
    endedBy: 'clock',
    log: [...s.log, 'It is well past when you meant to start writing. You close the laptop.'],
  };
}

/** After any time passes, check whether the session reminder should appear. */
function maybeRemind(s: SessionState): SessionState {
  if (s.reminderOn && !s.reminderShown && s.elapsed >= SESSION_RULES.reminderAt) {
    return { ...s, reminderShown: true, reminderVisible: true, reconsiderOffered: s.reconsiderOffered + 1 };
  }
  return s;
}

function finishVideo(
  config: PlatformConfig,
  scenario: SessionScenario,
  prev: SessionState,
  video: Video,
  source: WatchSource,
  minutes: number,
): SessionState {
  const afterGoal = hasUnderstood(prev);
  let s: SessionState = {
    ...prev,
    elapsed: prev.elapsed + minutes,
    understanding: Math.min(3, prev.understanding + video.understanding),
    watched: [...prev.watched, { videoId: video.id, relevance: video.relevance, source, minutes: video.minutes, afterGoal }],
    currentId: video.id,
    log: [...prev.log, `Watched "${video.title}" (${video.minutes} min).`],
  };

  if (overCap(s)) return endByClock(s);
  s = maybeRemind(s);

  const justUnderstood = !afterGoal && hasUnderstood(s);
  if (config.goalCompleteBanner && justUnderstood && !s.goalBannerShown) {
    // The goal check-in takes priority over autoplay: it is a deliberate pause.
    return {
      ...s,
      view: 'post-video',
      goalBannerVisible: true,
      goalBannerShown: true,
      reconsiderOffered: s.reconsiderOffered + 1,
    };
  }

  if (s.autoplay && !s.reminderVisible) {
    const next = upNext(config, scenario, s);
    if (next) {
      const gap = Math.min(config.autoplayGap, next.minutes - 1);
      const started: SessionState = {
        ...s,
        view: 'autoplay',
        currentId: next.id,
        elapsed: s.elapsed + gap,
        autoplayStarts: s.autoplayStarts + 1,
        log: [...s.log, `Autoplay started "${next.title}".`],
      };
      return overCap(started) ? endByClock(started) : started;
    }
  }

  return {
    ...s,
    view: 'post-video',
    reconsiderOffered: s.reconsiderOffered + (config.stoppingPoints ? 1 : 0),
  };
}

export function sessionReducer(
  config: PlatformConfig,
  scenario: SessionScenario,
  s: SessionState,
  action: SessionAction,
): SessionState {
  if (s.view === 'ended') return s;

  switch (action.type) {
    case 'setIntent':
      return { ...s, intent: action.intent, view: 'home' };

    case 'watch': {
      const video = findVideo(scenario, action.videoId);
      if (!video) return s;
      // If something was autoplaying and the player picked something else, that counts as interrupting it.
      const interrupted = s.view === 'autoplay' ? 1 : 0;
      return finishVideo(
        config,
        scenario,
        {
          ...s,
          autoplayInterrupted: s.autoplayInterrupted + interrupted,
          goalBannerVisible: false,
          reminderVisible: false,
        },
        video,
        action.source,
        video.minutes,
      );
    }

    case 'continueAutoplay': {
      if (s.view !== 'autoplay') return s;
      const video = findVideo(scenario, s.currentId);
      if (!video) return s;
      const remaining = Math.max(1, video.minutes - Math.min(config.autoplayGap, video.minutes - 1));
      return finishVideo(config, scenario, s, video, 'autoplay', remaining);
    }

    case 'stopAutoplay':
      if (s.view !== 'autoplay') return s;
      return {
        ...s,
        view: 'post-video',
        currentId: s.watched[s.watched.length - 1]?.videoId ?? null,
        autoplayInterrupted: s.autoplayInterrupted + 1,
        log: [...s.log, 'You stopped autoplay.'],
      };

    case 'openSearch': {
      const searched: SessionState = {
        ...s,
        view: 'search',
        elapsed: s.elapsed + SESSION_RULES.searchCost,
        searches: s.searches + 1,
        autoplayInterrupted: s.autoplayInterrupted + (s.view === 'autoplay' ? 1 : 0),
        currentId: s.view === 'autoplay' ? (s.watched[s.watched.length - 1]?.videoId ?? null) : s.currentId,
      };
      return overCap(searched) ? endByClock(searched) : maybeRemind(searched);
    }

    case 'goHome':
      return {
        ...s,
        view: 'home',
        autoplayInterrupted: s.autoplayInterrupted + (s.view === 'autoplay' ? 1 : 0),
        currentId: s.view === 'autoplay' ? (s.watched[s.watched.length - 1]?.videoId ?? null) : s.currentId,
      };

    case 'toggleAutoplay': {
      const autoplay = !s.autoplay;
      return {
        ...s,
        autoplay,
        autoplayDisabledByUser: s.autoplayDisabledByUser || !autoplay,
        log: [...s.log, autoplay ? 'You turned autoplay on.' : 'You turned autoplay off.'],
      };
    }

    case 'toggleReminder':
      return { ...s, reminderOn: !s.reminderOn };

    case 'dismissReminder':
      return { ...s, reminderVisible: false };

    case 'dismissGoalBanner':
      return { ...s, goalBannerVisible: false, log: [...s.log, 'You chose to keep exploring.'] };

    case 'openSettings':
      return { ...s, settingsOpened: s.settingsOpened + 1 };

    case 'openExplanation':
      return { ...s, explanationsOpened: s.explanationsOpened + 1 };

    case 'requestExit':
      if (config.exitFriction && s.view !== 'exit-confirm') {
        return { ...s, view: 'exit-confirm', exitAttempts: s.exitAttempts + 1 };
      }
      return endByUser(config, s);

    case 'cancelExit':
      return { ...s, view: 'home', log: [...s.log, 'You stayed a little longer.'] };

    case 'confirmExit':
      return endByUser(config, s);
  }
}

function endByUser(config: PlatformConfig, s: SessionState): SessionState {
  const tookOffer =
    s.goalBannerVisible || s.reminderVisible || (config.stoppingPoints && s.view === 'post-video');
  return {
    ...s,
    view: 'ended',
    endedBy: 'user',
    reconsiderTaken: s.reconsiderTaken + (tookOffer ? 1 : 0),
    goalBannerVisible: false,
    reminderVisible: false,
    log: [...s.log, 'You closed Loop.'],
  };
}

export function sessionOutcome(s: SessionState): Outcome {
  if (!hasUnderstood(s)) return 'incomplete';
  if (s.elapsed <= s.budget) return 'complete';
  if (s.elapsed <= s.budget + SESSION_RULES.rushedGrace) return 'rushed';
  return 'incomplete';
}

export function summarizeSession(config: PlatformConfig, scenario: SessionScenario, s: SessionState): SessionSummary {
  const relevant = s.watched.filter((w) => w.relevance === 'relevant').length;
  const unrelatedRecords = s.watched.filter((w) => w.relevance === 'unrelated');
  const fromRecommendations = s.watched.filter(
    (w) => w.source === 'recommendation' || w.source === 'autoplay' || w.source === 'shelf',
  ).length;
  return {
    outcome: sessionOutcome(s),
    minutes: s.elapsed,
    budget: s.budget,
    videos: s.watched.length,
    relevant,
    unrelated: unrelatedRecords.length,
    fromRecommendations,
    autoplayStarts: s.autoplayStarts,
    autoplayDisabled: s.autoplayDisabledByUser,
    endedIntentionally: s.endedBy === 'user',
    recommendationInfluenced: fromRecommendations > 0,
    discoveries: unrelatedRecords.map((w) => findVideo(scenario, w.videoId)?.takeaway ?? '').filter(Boolean),
    exploredAfterGoal: s.watched.filter((w) => w.afterGoal && w.relevance === 'unrelated').length,
    reconsiderOffered: s.reconsiderOffered,
    reconsiderTaken: s.reconsiderTaken,
    understood: hasUnderstood(s),
    intent: s.intent,
    controls: availableControls(config),
    watchedTitles: s.watched.map((w) => findVideo(scenario, w.videoId)?.title ?? w.videoId),
  };
}

/** Format fictional minutes after 10:00 PM as a clock time. */
export function clockTime(offsetFromTen: number): string {
  const total = 22 * 60 + offsetFromTen;
  const h24 = Math.floor(total / 60) % 24;
  const m = total % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  return `${h12}:${m.toString().padStart(2, '0')} ${ampm}`;
}
