/* ------------------------------------------------------------------ *
 * Core types for "Who Controls the Controller?"
 *
 * The game is a pipeline: a user session produces a summary, which the
 * developer act interprets, which produces a report for the executive act,
 * whose decisions (together with the developer's) produce the platform
 * configuration for the second user session.
 * ------------------------------------------------------------------ */

export type SceneId =
  | 'intro'
  | 'act1'
  | 'act1-debrief'
  | 'act2'
  | 'act3'
  | 'act3-cascade'
  | 'act4'
  | 'reflection'
  | 'philosophy';

export type ActNumber = 0 | 1 | 2 | 3 | 4 | 5;

/* ---------------------------- Content ----------------------------- */

export type Relevance = 'relevant' | 'unrelated';

export type ThumbShape = 'orbit' | 'wave' | 'grid' | 'stack' | 'bars' | 'spiral' | 'tree' | 'dots';

export interface Video {
  id: string;
  title: string;
  channel: string;
  /** Fictional minutes the video takes to watch. */
  minutes: number;
  relevance: Relevance;
  /** How much this video moves the player toward understanding the assignment concept. */
  understanding: number;
  /** One-line tagline shown on cards. */
  hook: string;
  /** What the player takes away after watching. Exploration can be valuable. */
  takeaway: string;
  /** Explanation shown when a configuration explains recommendations. */
  why: string;
  /** Visual seed for the generated thumbnail. */
  hue: number;
  shape: ThumbShape;
}

export interface Assignment {
  course: string;
  title: string;
  prompt: string;
  topic: string;
  due: string;
  /** Fictional clock time when the session begins, in minutes after 10:00 PM. */
  startOffset: number;
  searchQuery: string;
}

export interface SessionScenario {
  id: 'act1' | 'act4';
  assignment: Assignment;
  /** The educational video that opens the session. */
  featuredId: string;
  videos: Video[];
}

/* ------------------------- Platform config ------------------------ */

export type UpNextPolicy = 'engagement' | 'balanced' | 'goal-first';
export type ControlPlacement = 'player' | 'prominent' | 'settings';
export type ReminderMode = 'none' | 'buried' | 'optional' | 'default-on';

export type FeatureOrigin = 'baseline' | 'developer' | 'executive' | 'incentives' | 'ethics-review' | 'memo';

export interface FeatureNote {
  /** Short description of a feature or change, written as a release note. */
  text: string;
  origin: FeatureOrigin;
  /** If true, this note records something the developer built that was overridden. */
  overridden?: boolean;
}

export interface PlatformConfig {
  /** Internal build name shown in small print. */
  buildName: string;
  autoplayDefault: boolean;
  autoplayControl: ControlPlacement;
  /** Fictional minutes that pass before the user notices autoplay has started the next video. */
  autoplayGap: number;
  asksIntent: boolean;
  /** The goal prompt exists, but answers are used for ad targeting rather than ranking. */
  intentUsedForAds: boolean;
  upNextPolicy: UpNextPolicy;
  recommendationCount: number;
  /** Large "because you watched" shelf of unrelated content. */
  discoveryShelf: boolean;
  goalCompleteBanner: boolean;
  stoppingPoints: boolean;
  reminder: ReminderMode;
  explainRecommendations: boolean;
  exitFriction: boolean;
  /** Search results interleave unrelated "people also watch" items. */
  searchInterleave: boolean;
  notes: FeatureNote[];
}

/* ----------------------------- Session ---------------------------- */

export type WatchSource = 'featured' | 'search' | 'recommendation' | 'autoplay' | 'shelf';

export interface WatchRecord {
  videoId: string;
  relevance: Relevance;
  source: WatchSource;
  minutes: number;
  /** True when the player had already understood the concept before watching. */
  afterGoal: boolean;
}

export type SessionView = 'intent' | 'home' | 'post-video' | 'autoplay' | 'search' | 'exit-confirm' | 'ended';

export type Intent = 'goal' | 'browse' | 'skipped';

export interface SessionState {
  view: SessionView;
  /** Last finished video, or video currently autoplaying. */
  currentId: string | null;
  /** Fictional minutes spent on Loop. */
  elapsed: number;
  /** Minutes the player planned to spend before writing. */
  budget: number;
  understanding: number;
  watched: WatchRecord[];
  autoplay: boolean;
  autoplayDisabledByUser: boolean;
  autoplayStarts: number;
  /** Autoplayed videos the player chose to stop. */
  autoplayInterrupted: number;
  reminderOn: boolean;
  reminderShown: boolean;
  reminderVisible: boolean;
  goalBannerVisible: boolean;
  goalBannerShown: boolean;
  intent: Intent | null;
  /** Every moment the interface explicitly offered a chance to stop or reconsider. */
  reconsiderOffered: number;
  /** Times the player took such an opportunity (or stopped autoplay). */
  reconsiderTaken: number;
  settingsOpened: number;
  explanationsOpened: number;
  searches: number;
  exitAttempts: number;
  endedBy: 'user' | 'clock' | null;
  /** Narrative messages for the session log. */
  log: string[];
}

export type SessionAction =
  | { type: 'setIntent'; intent: Intent }
  | { type: 'watch'; videoId: string; source: WatchSource }
  | { type: 'continueAutoplay' }
  | { type: 'stopAutoplay' }
  | { type: 'openSearch' }
  | { type: 'goHome' }
  | { type: 'toggleAutoplay' }
  | { type: 'toggleReminder' }
  | { type: 'dismissReminder' }
  | { type: 'dismissGoalBanner' }
  | { type: 'openSettings' }
  | { type: 'openExplanation' }
  | { type: 'requestExit' }
  | { type: 'cancelExit' }
  | { type: 'confirmExit' };

export type Outcome = 'complete' | 'rushed' | 'incomplete';

export interface SessionSummary {
  outcome: Outcome;
  minutes: number;
  budget: number;
  videos: number;
  relevant: number;
  unrelated: number;
  /** Videos reached through recommendations, autoplay, or shelves. */
  fromRecommendations: number;
  autoplayStarts: number;
  autoplayDisabled: boolean;
  endedIntentionally: boolean;
  recommendationInfluenced: boolean;
  /** Takeaways from unrelated videos: genuine discoveries. */
  discoveries: string[];
  /** Unrelated videos watched after the concept was already understood. */
  exploredAfterGoal: number;
  reconsiderOffered: number;
  reconsiderTaken: number;
  understood: boolean;
  intent: Intent | null;
  controls: string[];
  watchedTitles: string[];
}

/* ----------------------------- Decisions -------------------------- */

export type DesignStrategy = 'engagement' | 'user-directed' | 'negotiated';
export type CommunicationStrategy = 'silent' | 'evidence' | 'metrics' | 'ethics';
export type ExecutivePolicy = 'retain' | 'redefine' | 'constrain';
export type EvaluationCriteria = 'engagement' | 'combined' | 'user-centered';

export type SessionProfile = 'deep' | 'mixed' | 'brief';

export interface ReviewOutcome {
  rating: string;
  /** Plain-language label of the developer's standing. */
  standing: 'strong' | 'steady' | 'strained' | 'precarious';
  managerNote: string;
  consequences: string[];
}

export interface DeveloperState {
  design: DesignStrategy | null;
  communication: CommunicationStrategy | null;
  /** Internal 0–100 measure; shown to the player only as concrete descriptions. */
  pressure: number;
  review: ReviewOutcome | null;
}

export interface ExecutiveState {
  policy: ExecutivePolicy | null;
  criteria: EvaluationCriteria | null;
}

/* ------------------------------ Game ------------------------------ */

export interface GameState {
  scene: SceneId;
  /** Scene to return to when leaving the philosophy screen. */
  philosophyReturn: SceneId;
  act1: SessionState | null;
  act1Summary: SessionSummary | null;
  developer: DeveloperState;
  executive: ExecutiveState;
  act4Config: PlatformConfig | null;
  act4: SessionState | null;
  act4Summary: SessionSummary | null;
  /** Count of completed playthroughs, for "explore a different path" messaging. */
  runs: number;
}

export type GameAction =
  | { type: 'GOTO'; from: SceneId; to: SceneId }
  | { type: 'SESSION'; act: 'act1' | 'act4'; action: SessionAction }
  | { type: 'CHOOSE_DESIGN'; design: DesignStrategy }
  | { type: 'CHOOSE_COMMUNICATION'; communication: CommunicationStrategy }
  | { type: 'CHOOSE_POLICY'; policy: ExecutivePolicy }
  | { type: 'CHOOSE_CRITERIA'; criteria: EvaluationCriteria }
  | { type: 'OPEN_PHILOSOPHY' }
  | { type: 'CLOSE_PHILOSOPHY' }
  | { type: 'RESTART' }
  | { type: 'EXPLORE_DIFFERENT_PATH' };
