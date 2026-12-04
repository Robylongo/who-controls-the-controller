/* ------------------------------------------------------------------ *
 * Consequence logic: how each act's decisions are interpreted by the
 * next.
 * ------------------------------------------------------------------ */

import { supportLevel, wasOverridden } from './platformConfig';
import { COMMUNICATION_LABEL, CRITERIA_LABEL, DESIGN_LABEL, MANAGER, POLICY_LABEL } from './scenarios';
import type {
  CommunicationStrategy,
  DesignStrategy,
  EvaluationCriteria,
  ExecutivePolicy,
  PlatformConfig,
  ReviewOutcome,
  SessionProfile,
  SessionSummary,
} from './types';

/* ------------------------------ Act I ------------------------------ */

export function classifySession(s: SessionSummary): SessionProfile {
  if (s.unrelated >= 2 || s.minutes > 25) return 'deep';
  if (s.unrelated === 0 && s.minutes <= s.budget) return 'brief';
  return 'mixed';
}

export const OUTCOME_TEXT = {
  complete: 'Assignment answered, with time to spare',
  rushed: 'Assignment answered, but rushed',
  incomplete: 'Assignment not finished tonight',
} as const;

export function experienceLines(s: SessionSummary): string[] {
  const lines: string[] = [OUTCOME_TEXT[s.outcome]];
  if (!s.understood) lines.push('Still unsure how the concept actually works');
  else lines.push('You understood the concept');
  if (s.discoveries.length === 1) lines.push('One genuinely interesting discovery');
  if (s.discoveries.length > 1) lines.push(`${s.discoveries.length} genuinely interesting discoveries`);
  const over = s.minutes - s.budget;
  if (over > 0) lines.push(`${over} minutes more than you planned to spend`);
  else lines.push(`Left with ${-over} of your ${s.budget} planned minutes unused`);
  if (s.autoplayDisabled) lines.push('You turned autoplay off');
  return lines;
}

export function platformRecordLines(s: SessionSummary): string[] {
  const duration = s.minutes > 25 ? 'high' : s.minutes > 14 ? 'average' : 'low';
  const recShare = s.videos === 0 ? 0 : s.fromRecommendations / s.videos;
  const recLabel = recShare >= 0.5 ? 'strong' : recShare > 0 ? 'moderate' : 'none';
  return [
    `${s.videos} video${s.videos === 1 ? '' : 's'} viewed`,
    `Session duration: ${s.minutes} min (${duration})`,
    `Recommendation engagement: ${recLabel} (${s.fromRecommendations} of ${s.videos})`,
    `Autoplay starts: ${s.autoplayStarts}`,
    s.endedIntentionally ? 'Session ended by user' : 'Session ended (inactivity)',
    'Assignment outcome: not observed',
  ];
}

/* ------------------------------ Act II ----------------------------- */

export interface DashboardMetric {
  label: string;
  value: string;
  note: string;
  trend: 'up' | 'down' | 'flat';
}

export interface DeveloperBrief {
  profile: SessionProfile;
  sessionId: string;
  headline: string;
  managerMessage: string;
  metrics: DashboardMetric[];
  /** What the dashboard cannot see. */
  blindSpots: string[];
  basePressure: number;
}

export function developerBrief(s: SessionSummary): DeveloperBrief {
  const profile = classifySession(s);
  const recPct = s.videos ? Math.round((s.fromRecommendations / s.videos) * 100) : 0;
  const sessionId = '#4471';

  const shared: DashboardMetric[] = [
    {
      label: `Session ${sessionId} duration`,
      value: `${s.minutes} min`,
      note: 'Sampled session, student segment',
      trend: s.minutes > 20 ? 'up' : 'down',
    },
    {
      label: 'Videos in session',
      value: String(s.videos),
      note: `${s.fromRecommendations} reached through recommendations or autoplay`,
      trend: s.videos > 2 ? 'up' : 'flat',
    },
    {
      label: 'Recommendation share',
      value: `${recPct}%`,
      note: 'Of views in this session',
      trend: recPct >= 50 ? 'up' : recPct > 0 ? 'flat' : 'down',
    },
    {
      label: 'Autoplay continuation',
      value: s.autoplayStarts ? `${s.autoplayStarts} start${s.autoplayStarts > 1 ? 's' : ''}` : 'none',
      note: s.autoplayDisabled ? 'User disabled autoplay during session' : 'Autoplay left at default',
      trend: s.autoplayStarts > 1 ? 'up' : 'flat',
    },
  ];

  const blindSpots = [
    'Whether the user finished what they came to do',
    'Whether the time spent felt worthwhile to them',
    'What else they would have done with that time',
  ];

  if (profile === 'deep') {
    return {
      profile,
      sessionId,
      headline: 'Recommendations are working',
      managerMessage:
        `Look at ${sessionId}: a student came in for one lecture and stayed for ${s.videos}. ` +
        `${recPct}% of the session came from recommendations. That is exactly the behavior we want more of. ` +
        'Your project this cycle: scale it. Leadership wants session duration up again this quarter.',
      metrics: shared,
      blindSpots,
      basePressure: 35,
    };
  }
  if (profile === 'brief') {
    return {
      profile,
      sessionId,
      headline: 'Possible retention problem',
      managerMessage:
        `${sessionId} is the pattern I am worried about: one search, ${s.videos === 1 ? 'one video' : `${s.videos} videos`}, gone in ${s.minutes} minutes. ` +
        'We had their attention and we let it walk out the door. Recommendations are not converting. ' +
        'Your project this cycle: fix retention. Leadership wants session duration up this quarter.',
      metrics: shared,
      blindSpots,
      basePressure: 55,
    };
  }
  return {
    profile,
    sessionId,
    headline: 'Mixed signals',
    managerMessage:
      `${sessionId} stayed ${s.minutes} minutes and picked up ${s.fromRecommendations === 1 ? 'one recommendation' : `${s.fromRecommendations} recommendations`}, then left. ` +
      'Decent, not great. The recommendation engine gets people to one more video, but not to the second or third. ' +
      'Your project this cycle: close that gap. Leadership wants session duration up this quarter.',
    metrics: shared,
    blindSpots,
    basePressure: 45,
  };
}

const DESIGN_PRESSURE: Record<DesignStrategy, number> = { engagement: -15, negotiated: 5, 'user-directed': 20 };
const COMM_PRESSURE: Record<CommunicationStrategy, number> = { silent: 0, evidence: 10, metrics: 6, ethics: 22 };

export function computePressure(base: number, design: DesignStrategy | null, comm: CommunicationStrategy | null): number {
  let p = base;
  if (design) p += DESIGN_PRESSURE[design];
  if (comm) p += COMM_PRESSURE[comm];
  return Math.max(0, Math.min(100, p));
}

export function pressureLabel(p: number): { manager: string; review: string; level: 'low' | 'moderate' | 'high' | 'severe' } {
  if (p < 35) return { manager: 'Confident in you', review: 'Strong', level: 'low' };
  if (p < 55) return { manager: 'Steady', review: 'On track', level: 'moderate' };
  if (p < 75) return { manager: 'Strained', review: 'Uncertain', level: 'high' };
  return { manager: 'Frustrated', review: 'At risk', level: 'severe' };
}

export function performanceReview(
  design: DesignStrategy,
  comm: CommunicationStrategy,
  profile: SessionProfile,
  pressure: number,
): ReviewOutcome {
  const label = pressureLabel(pressure);
  const standing: ReviewOutcome['standing'] =
    label.level === 'low' ? 'strong' : label.level === 'moderate' ? 'steady' : label.level === 'high' ? 'strained' : 'precarious';
  const rating =
    standing === 'strong'
      ? 'Exceeds expectations'
      : standing === 'steady'
        ? 'Meets expectations'
        : standing === 'strained'
          ? 'Partially meets expectations'
          : 'Below expectations';

  const designNote: Record<DesignStrategy, string> = {
    engagement:
      'Session duration in the test cohort is up. Clean execution, shipped on time. This is the kind of result that gets noticed.',
    'user-directed':
      profile === 'brief'
        ? 'I asked for a fix to retention, and the build makes it easier to leave. I understand the reasoning, but it is the opposite of the brief.'
        : 'The build lowered session duration in testing. Some users rated it highly, but that is not the metric we are accountable for.',
    negotiated:
      'Session duration is roughly flat. The controls are thoughtful, though I had to defend the explanation panels in two meetings.',
  };

  const commNote: Record<CommunicationStrategy, string> = {
    silent: '',
    evidence:
      'Your memo on user sessions was well argued. It also landed the week before planning, and it read to some people as a critique of the roadmap.',
    metrics:
      'Your proposal for a task-completion metric is interesting. I have passed it up, no promises. It did cost us a sprint.',
    ethics:
      'I would have preferred you came to me before filing with Responsible Product. The project was paused for nine days during review.',
  };

  const consequences: string[] = [];
  if (design === 'engagement' && comm === 'silent') consequences.push('Nominated for the promotion track.');
  if (design === 'user-directed') consequences.push('Two of your four planned features were cut to fit the deadline.');
  if (design === 'user-directed' && comm === 'silent')
    consequences.push('Without an explanation attached, leadership sees only the drop in watch time.');
  if (comm === 'ethics') consequences.push('Your concern is now on the executive agenda, attached to your name.');
  if (comm === 'evidence') consequences.push('Your memo will be included in the quarterly report.');
  if (comm === 'metrics') consequences.push('A pilot task-completion metric will appear in the quarterly report.');
  if (comm !== 'silent' && design === 'engagement')
    consequences.push('You built the engagement design and also flagged its risks. Some colleagues find that hard to read.');
  if (standing === 'precarious') consequences.push('You are placed on a performance plan for next cycle.');
  if (standing === 'strained') consequences.push('No bonus this cycle.');
  if (standing === 'steady' && design !== 'engagement') consequences.push('Bonus at target. No promotion discussion yet.');
  if (consequences.length === 0) consequences.push('Bonus at target.');

  return {
    rating,
    standing,
    managerNote: [designNote[design], commNote[comm]].filter(Boolean).join(' '),
    consequences,
  };
}

/* ------------------------------ Act III ---------------------------- */

export interface ReportMetric {
  label: string;
  value: string;
  detail: string;
  /** False when the institution simply does not have this information. */
  available: boolean;
}

export interface QuarterlyReport {
  metrics: ReportMetric[];
  shortTermRevenue: string;
  longTermRevenue: string;
  memo: { from: string; subject: string; body: string[] } | null;
  ethicsFlag: string | null;
  employeeConcerns: string;
  context: { label: string; value: string }[];
}

interface DesignProjection {
  session: string;
  recEngagement: string;
  revenueShort: string;
  revenueLong: string;
  taskCompletion: string;
  trust: string;
}

const PROJECTIONS: Record<DesignStrategy, DesignProjection> = {
  engagement: {
    session: '+14% to +19%',
    recEngagement: '+22%',
    revenueShort: '+3% to +6%',
    revenueLong: '−5% to +7% (depends on whether users come to resent the product)',
    taskCompletion: '−9% in pilot cohort',
    trust: '−6 pts (survey)',
  },
  'user-directed': {
    session: '−8% to −12%',
    recEngagement: '−7%',
    revenueShort: '−5% to +1%',
    revenueLong: '−4% to +8% (depends on whether trust brings users back more often)',
    taskCompletion: '+15% in pilot cohort',
    trust: '+8 pts (survey)',
  },
  negotiated: {
    session: '+1% to +4%',
    recEngagement: '+5%',
    revenueShort: '−1% to +3%',
    revenueLong: '−3% to +5% (depends on how many users change the defaults)',
    taskCompletion: '+4% in pilot cohort',
    trust: '+3 pts (survey)',
  },
};

export function quarterlyReport(
  design: DesignStrategy,
  comm: CommunicationStrategy,
  profile: SessionProfile,
): QuarterlyReport {
  const p = PROJECTIONS[design];
  // The user-directed build asks users for their goal, which by itself makes task completion measurable.
  const taskMeasured = comm === 'metrics' || comm === 'ethics' || design === 'user-directed';
  const trustMeasured = comm === 'ethics' || comm === 'evidence';

  const metrics: ReportMetric[] = [
    { label: 'Average session duration', value: p.session, detail: 'Change vs. last quarter, test cohort', available: true },
    { label: 'Recommendation engagement', value: p.recEngagement, detail: 'Clicks on recommended videos', available: true },
    {
      label: 'User task completion',
      value: taskMeasured ? p.taskCompletion : 'Not measured',
      detail: taskMeasured
        ? comm === 'metrics'
          ? 'Pilot metric proposed by the Discovery team'
          : comm === 'ethics'
            ? 'Measured at the request of the ethics review'
            : 'Possible because the new build asks users what they came to do'
        : 'Loop does not currently record whether users accomplish what they came for',
      available: taskMeasured,
    },
    {
      label: 'User trust',
      value: trustMeasured ? p.trust : 'No survey run',
      detail: trustMeasured ? 'Commissioned after an internal concern was raised' : 'App store rating stable at 4.3; no deeper signal',
      available: trustMeasured,
    },
  ];

  let memo: QuarterlyReport['memo'] = null;
  if (comm === 'evidence' || comm === 'ethics') {
    memo = {
      from: 'Discovery Engineering',
      subject: comm === 'ethics' ? 'Formal concern: autonomy risks in Discovery' : 'What our session data does not show',
      body: [
        profile === 'deep'
          ? 'Session #4471, cited internally as a success, came from a student who opened Loop to study for one assignment and stayed well past their plan.'
          : profile === 'brief'
            ? 'Session #4471, flagged internally as a retention problem, looks like a student who found what they needed and left. That may be a success we are counting as a failure.'
            : 'Session #4471 shows a user drifting from their goal to recommended content and back. Our metrics count all of it the same way.',
        'Our dashboards record time and clicks. They do not record whether users accomplished what they came to do, or whether they wanted to stay.',
        design === 'engagement'
          ? 'The build I shipped will raise session time. I recommend we also measure whether that time is wanted.'
          : 'I recommend measuring task completion and stated satisfaction alongside watch time before we set next year’s targets.',
      ],
    };
  }

  return {
    metrics,
    shortTermRevenue: p.revenueShort,
    longTermRevenue: p.revenueLong,
    memo,
    ethicsFlag:
      comm === 'ethics'
        ? 'Responsible Product has logged a formal concern from Discovery Engineering. A written leadership response is required.'
        : null,
    employeeConcerns:
      comm === 'silent'
        ? 'None raised this quarter'
        : comm === 'ethics'
          ? '1 formal escalation'
          : comm === 'evidence'
            ? '1 memo from Discovery Engineering'
            : '1 proposal for new success metrics',
    context: [
      { label: 'Investor expectation', value: '10% annual revenue growth' },
      { label: 'Competitor', value: 'Flick launched an endless feed; session time up' },
      { label: 'Employees', value: '412 people, including 96 in engineering' },
      { label: 'Ad market', value: 'Softening; two large advertisers paused spend' },
    ],
  };
}

export interface ExecutiveOutcome {
  investors: string;
  employees: string;
  developerIncentive: string;
  users: string;
}

export function executiveOutcome(policy: ExecutivePolicy, criteria: EvaluationCriteria): ExecutiveOutcome {
  const investors: Record<ExecutivePolicy, string> = {
    retain: 'Investors are reassured. The stock holds steady.',
    redefine: 'Investors ask hard questions. You have two quarters to show the new metrics connect to revenue.',
    constrain: 'Investors are mostly neutral. Some ask whether the constraints will slow growth.',
  };
  const employees: Record<ExecutivePolicy, string> = {
    retain: 'The current plan is protected, and so is the hiring budget. Several engineers quietly start interviewing elsewhere.',
    redefine: 'Teams are energized but anxious. If revenue dips, the layoffs will fall on them first.',
    constrain: 'Teams have clearer guardrails. The scoreboard they are judged by has not changed much.',
  };
  const incentive: Record<EvaluationCriteria, string> = {
    engagement: 'Developers will be rewarded for minutes watched, whatever the policy says.',
    combined: 'Developers will be rewarded for a blend of minutes and task completion.',
    'user-centered': 'Developers will be rewarded for helping users finish what they came for.',
  };
  const users: Record<ExecutivePolicy, string> = {
    retain: 'Users will notice little change in what the product asks of them.',
    redefine: 'Users will be asked what they want, and the product will try to help them stop.',
    constrain: 'Users get more controls. Whether they use them is up to them.',
  };
  return {
    investors: investors[policy],
    employees: employees[policy],
    developerIncentive: incentive[criteria],
    users: users[policy],
  };
}

/* --------------------------- Cascade ------------------------------ */

export interface CascadeStage {
  title: string;
  items: string[];
}

export function cascade(policy: ExecutivePolicy, criteria: EvaluationCriteria, config: PlatformConfig): CascadeStage[] {
  const requirements: Record<ExecutivePolicy, string[]> = {
    retain: ['Grow average session duration', 'Increase recommendation engagement'],
    redefine: ['Measure task completion and stated goals', 'Track long-term trust'],
    constrain: ['Keep commercial targets', 'Require visible controls and explained recommendations'],
  };
  const engineering: Record<EvaluationCriteria, string[]> = {
    engagement: ['Tune ranking for watch time', 'Run growth experiments on exit flows'],
    combined: ['Balance ranking between relevance and watch time'],
    'user-centered': ['Rank toward the user’s stated goal', 'Measure “got what I came for”'],
  };
  const ui = config.notes
    .filter((n) => !n.overridden && n.origin !== 'baseline')
    .map((n) => n.text)
    .slice(0, 4);
  return [
    { title: 'Executive policy', items: [POLICY_LABEL[policy], CRITERIA_LABEL[criteria]] },
    { title: 'Product requirements', items: requirements[policy] },
    { title: 'Engineering decisions', items: engineering[criteria] },
    { title: 'User interface', items: ui.length ? ui : ['No visible change'] },
  ];
}

/* --------------------------- Reflection --------------------------- */

export interface ComparisonRow {
  label: string;
  first: string;
  second: string;
}

function outcomeShort(s: SessionSummary): string {
  return s.outcome === 'complete' ? 'Completed' : s.outcome === 'rushed' ? 'Completed, rushed' : 'Not completed';
}

export function compareSessions(a: SessionSummary, b: SessionSummary): ComparisonRow[] {
  const timeText = (s: SessionSummary) => {
    const over = s.minutes - s.budget;
    return `${s.minutes} min (${over > 0 ? `${over} over plan` : over === 0 ? 'exactly as planned' : `${-over} under plan`})`;
  };
  const exploration = (s: SessionSummary) =>
    s.unrelated === 0
      ? 'None'
      : `${s.unrelated} video${s.unrelated > 1 ? 's' : ''}${s.exploredAfterGoal ? ` (${s.exploredAfterGoal} after finishing the goal)` : ''}`;
  const reconsider = (s: SessionSummary) =>
    s.reconsiderOffered === 0 ? 'None offered by Loop' : `${s.reconsiderOffered} offered, ${s.reconsiderTaken} taken`;
  return [
    { label: 'Original objective', first: outcomeShort(a), second: outcomeShort(b) },
    { label: 'Time spent', first: timeText(a), second: timeText(b) },
    { label: 'Relevant content viewed', first: String(a.relevant), second: String(b.relevant) },
    { label: 'Unplanned exploration', first: exploration(a), second: exploration(b) },
    { label: 'Videos started by autoplay', first: String(a.autoplayStarts), second: String(b.autoplayStarts) },
    { label: 'Opportunities to reconsider', first: reconsider(a), second: reconsider(b) },
    { label: 'How the session ended', first: a.endedIntentionally ? 'You chose to leave' : 'The night ran out', second: b.endedIntentionally ? 'You chose to leave' : 'The night ran out' },
  ];
}

export interface LoopStage {
  id: 'behavior' | 'metrics' | 'executive' | 'developer' | 'interface';
  title: string;
  contribution: string;
}

export function loopStages(
  a: SessionSummary,
  design: DesignStrategy,
  comm: CommunicationStrategy,
  policy: ExecutivePolicy,
  criteria: EvaluationCriteria,
  config: PlatformConfig,
  b: SessionSummary,
): LoopStage[] {
  const profile = classifySession(a);
  return [
    {
      id: 'behavior',
      title: 'User behavior',
      contribution: `Your first session: ${a.videos} video${a.videos === 1 ? '' : 's'}, ${a.minutes} minutes, ${a.understood ? 'concept understood' : 'concept not yet understood'}. Your second: ${b.videos} video${b.videos === 1 ? '' : 's'}, ${b.minutes} minutes.`,
    },
    {
      id: 'metrics',
      title: 'Platform metrics',
      contribution:
        profile === 'deep'
          ? 'Your long session was read as proof the recommendations worked.'
          : profile === 'brief'
            ? 'Your efficient session was read as a retention problem.'
            : 'Your session was read as a recommendation engine that almost worked.',
    },
    {
      id: 'executive',
      title: 'Executive priorities',
      contribution: `You chose to ${POLICY_LABEL[policy].toLowerCase()}, and to evaluate developers on ${CRITERIA_LABEL[criteria].toLowerCase()}.`,
    },
    {
      id: 'developer',
      title: 'Developer incentives',
      contribution: `As a developer you built the ${DESIGN_LABEL[design].toLowerCase()} and ${COMMUNICATION_LABEL[comm].toLowerCase()}. ${
        criteria === 'engagement'
          ? 'The next team will be rewarded for minutes.'
          : criteria === 'combined'
            ? 'The next team will be rewarded for a blend of minutes and outcomes.'
            : 'The next team will be rewarded for user outcomes.'
      }`,
    },
    {
      id: 'interface',
      title: 'Interface design',
      contribution: `${config.buildName}: autoplay ${config.autoplayDefault ? 'on' : 'off'} by default${
        config.asksIntent ? ', asks your goal' : ''
      }${config.exitFriction ? ', a "before you go" screen' : ''}${config.goalCompleteBanner ? ', acknowledges finished goals' : ''}${
        wasOverridden(config) ? '. Parts of your developer design were overridden.' : '.'
      }`,
    },
  ];
}

export interface Interpretation {
  headline: string;
  body: string[];
}

export function interpret(
  design: DesignStrategy,
  comm: CommunicationStrategy,
  policy: ExecutivePolicy,
  criteria: EvaluationCriteria,
  config: PlatformConfig,
  a: SessionSummary,
  b: SessionSummary,
): Interpretation {
  const developerResisted = design !== 'engagement' || comm !== 'silent';
  const institutionPulled = policy === 'retain' || criteria === 'engagement';
  const support = supportLevel(config);

  let headline: string;
  if (developerResisted && institutionPulled && (wasOverridden(config) || support !== 'supportive')) {
    headline =
      'Your decisions demonstrate that ethical intentions do not always produce ethical outcomes when institutional incentives conflict with them.';
  } else if (!developerResisted && institutionPulled) {
    headline = 'You prioritized commercial sustainability but created stronger incentives to capture attention.';
  } else if (support === 'supportive' && (policy === 'redefine' || criteria === 'user-centered')) {
    headline = 'You preserved personal responsibility while changing the conditions under which it could be exercised.';
  } else {
    headline = 'You attempted to balance autonomy and institutional objectives, although some tensions remained unresolved.';
  }

  const body: string[] = [];
  const finished = b.outcome !== 'incomplete';
  if (support === 'supportive' && finished) {
    body.push(
      `In the second session, Loop offered ${b.reconsiderOffered} chance${b.reconsiderOffered === 1 ? '' : 's'} to step back, and you finished what you came for. The design did not make that choice for you, but it made it easier to act on.`,
    );
  } else if (support === 'supportive' && !finished) {
    body.push(
      `The second Loop was built to help you stop, and you still did not finish. That was yours to decide. A better environment widens the space for responsible choices; it does not make them.`,
    );
  } else if (support !== 'supportive' && finished) {
    body.push(
      `You finished the second assignment in an environment that was pulling the other way${b.autoplayDisabled ? ', after switching autoplay off yourself' : ''}. Responsibility was still possible. It just took more effort than it needed to.`,
    );
  } else {
    body.push(
      `In the second session the platform kept offering one more thing, and the assignment did not get done. Both facts are true at once: you could have stopped, and the system you helped design was built to make stopping harder.`,
    );
  }

  if (a.discoveries.length + b.discoveries.length > 0) {
    body.push('Some of what you watched off-task was genuinely worth knowing. Exploration was never the problem; who sets its terms is.');
  }

  if (comm === 'silent') {
    body.push('As a developer you did not raise concerns, so the executive decided with less information about what users experienced.');
  } else {
    body.push('Raising concerns as a developer cost you something professionally, and it changed what the executive could see.');
  }

  return { headline, body };
}

export { MANAGER };
