/* ------------------------------------------------------------------ *
 * Narrative content. Everything a writer might want to revise lives
 * here: videos, assignments, option text. Consequence logic lives in
 * consequences.ts and platformConfig.ts.
 * ------------------------------------------------------------------ */

import type {
  CommunicationStrategy,
  DesignStrategy,
  EvaluationCriteria,
  ExecutivePolicy,
  SessionScenario,
} from './types';

/* ------------------------------ Act I ------------------------------ */

export const ACT1_SCENARIO: SessionScenario = {
  id: 'act1',
  featuredId: 'bayes-visual',
  assignment: {
    course: 'STAT 2040',
    title: 'Problem Set 4, Question 3',
    prompt: "Explain Bayes' theorem in your own words, using the medical-test example.",
    topic: "Bayes' theorem",
    due: '9:00 AM tomorrow',
    startOffset: 40,
    searchQuery: "bayes theorem explained",
  },
  videos: [
    {
      id: 'bayes-visual',
      title: "Bayes' Theorem, Drawn Out Slowly",
      channel: 'Chalk & Signal',
      minutes: 11,
      relevance: 'relevant',
      understanding: 2,
      hook: 'One diagram, no formulas until the end.',
      takeaway:
        'A positive test means less than you think when the condition is rare. Start with how common something is, then update.',
      why: "Top match for your search \"bayes theorem explained\".",
      hue: 212,
      shape: 'grid',
    },
    {
      id: 'bayes-medical',
      title: 'The Medical Test Problem in 6 Minutes',
      channel: 'Problem Hour',
      minutes: 6,
      relevance: 'relevant',
      understanding: 1,
      hook: 'Worked example, step by step.',
      takeaway: 'You can now redo the medical-test calculation on paper without looking.',
      why: 'Matches your search and is short.',
      hue: 190,
      shape: 'bars',
    },
    {
      id: 'bayes-base-rates',
      title: 'Base Rates: The Part Everyone Forgets',
      channel: 'Thinking Slowly',
      minutes: 8,
      relevance: 'relevant',
      understanding: 1,
      hook: 'Why priors matter more than they feel like they should.',
      takeaway: "The 'prior' is just how common something was before the evidence arrived.",
      why: 'Viewers who searched for Bayes often finish this one.',
      hue: 160,
      shape: 'stack',
    },
    {
      id: 'embarrassing',
      title: 'Why Your Brain Remembers Embarrassing Moments',
      channel: 'Mind Margins',
      minutes: 9,
      relevance: 'unrelated',
      understanding: 0,
      hook: 'That thing you said in 2019? Here is why it is still there.',
      takeaway:
        'Emotional memories get rehearsed. The cringe is partly your brain replaying the moment, not just storing it.',
      why: 'Popular with viewers your age at this hour.',
      hue: 340,
      shape: 'spiral',
    },
    {
      id: 'servers',
      title: 'What Happens to the Internet if Every Server Shuts Down?',
      channel: 'Cold Boot',
      minutes: 13,
      relevance: 'unrelated',
      understanding: 0,
      hook: 'A thought experiment, minute by minute.',
      takeaway: 'Much of the internet depends on a surprisingly small number of physical places.',
      why: 'You watched a technical explainer. Viewers like you watch this next.',
      hue: 260,
      shape: 'dots',
    },
    {
      id: 'discoveries',
      title: 'The Most Unusual Discoveries in Human History',
      channel: 'Deep Archive',
      minutes: 12,
      relevance: 'unrelated',
      understanding: 0,
      hook: 'Number four was found by accident in a parking lot.',
      takeaway: 'A lot of important findings came from people noticing something they were not looking for.',
      why: 'Trending in your region.',
      hue: 32,
      shape: 'orbit',
    },
    {
      id: 'recommenders',
      title: 'How Recommendation Algorithms Know What You Want',
      channel: 'Signal / Noise',
      minutes: 10,
      relevance: 'unrelated',
      understanding: 0,
      hook: 'Including the one you are using right now.',
      takeaway:
        'Recommenders mostly predict what you will click and keep watching. That is not always the same as what you wanted.',
      why: 'Because you watched a statistics video.',
      hue: 280,
      shape: 'tree',
    },
  ],
};

/* ------------------------------ Act IV ----------------------------- */

export const ACT4_SCENARIO: SessionScenario = {
  id: 'act4',
  featuredId: 'recursion-frames',
  assignment: {
    course: 'CS 2110',
    title: 'Lab 7 Write-up',
    prompt: 'Explain how recursion works and trace one recursive call by hand.',
    topic: 'recursion',
    due: '9:00 AM tomorrow',
    startOffset: 40,
    searchQuery: 'recursion explained',
  },
  videos: [
    {
      id: 'recursion-frames',
      title: 'Recursion, One Stack Frame at a Time',
      channel: 'Chalk & Signal',
      minutes: 11,
      relevance: 'relevant',
      understanding: 2,
      hook: 'Watch the call stack grow and shrink.',
      takeaway: 'Each call waits for a smaller version of itself, then the answers unwind back up.',
      why: 'Top match for "recursion explained".',
      hue: 212,
      shape: 'stack',
    },
    {
      id: 'recursion-trace',
      title: 'Tracing factorial(4) by Hand',
      channel: 'Problem Hour',
      minutes: 6,
      relevance: 'relevant',
      understanding: 1,
      hook: 'Exactly the kind of trace your lab asks for.',
      takeaway: 'You can trace a recursive call on paper, frame by frame.',
      why: 'Matches your stated goal and is short.',
      hue: 190,
      shape: 'bars',
    },
    {
      id: 'recursion-base-case',
      title: 'Base Cases: Where Recursion Stops',
      channel: 'Thinking Slowly',
      minutes: 7,
      relevance: 'relevant',
      understanding: 1,
      hook: 'The most common recursion bug, explained.',
      takeaway: 'Every recursive function needs a case that does not recurse.',
      why: 'Viewers who searched for recursion often finish this one.',
      hue: 160,
      shape: 'tree',
    },
    {
      id: 'one-more',
      title: "Why It's So Hard to Stop at 'Just One More'",
      channel: 'Mind Margins',
      minutes: 9,
      relevance: 'unrelated',
      understanding: 0,
      hook: 'The psychology of the next episode.',
      takeaway: 'Unfinished things nag at attention. Ending at a natural break is easier than ending mid-stream.',
      why: 'Because you watched Mind Margins before.',
      hue: 340,
      shape: 'spiral',
    },
    {
      id: 'octopus',
      title: 'Octopuses Might Dream. Here Is the Evidence.',
      channel: 'Deep Archive',
      minutes: 12,
      relevance: 'unrelated',
      understanding: 0,
      hook: 'Their skin changes color while they sleep.',
      takeaway: 'Some animal behavior during sleep looks a lot like replaying the day.',
      why: 'Trending in your region.',
      hue: 18,
      shape: 'wave',
    },
    {
      id: 'speedrun',
      title: 'Every Glitch in a 9-Minute World Record, Explained',
      channel: 'Frame Perfect',
      minutes: 14,
      relevance: 'unrelated',
      understanding: 0,
      hook: 'Including one that uses recursion. Sort of.',
      takeaway: 'A speedrun is a kind of reverse engineering: understanding a system well enough to bend it.',
      why: "Mentions 'recursion', which you searched for.",
      hue: 120,
      shape: 'grid',
    },
    {
      id: 'moon',
      title: 'What If the Moon Disappeared Tonight?',
      channel: 'Cold Boot',
      minutes: 11,
      relevance: 'unrelated',
      understanding: 0,
      hook: 'Tides are just the start.',
      takeaway: 'The moon steadies the tilt of the Earth more than most people realize.',
      why: 'Viewers like you watch this next.',
      hue: 250,
      shape: 'orbit',
    },
    {
      id: 'attention-economy',
      title: 'Who Is Paying for the Video You Are Watching?',
      channel: 'Signal / Noise',
      minutes: 10,
      relevance: 'unrelated',
      understanding: 0,
      hook: 'Follow the money behind a free platform.',
      takeaway: 'On ad-funded platforms, your time is part of what is being sold.',
      why: 'Because you watched Signal / Noise before.',
      hue: 280,
      shape: 'dots',
    },
  ],
};

/** Session constants shared by both acts. */
export const SESSION_RULES = {
  /** Minutes the student planned to spend on Loop before starting to write. */
  budget: 20,
  /** Understanding needed to write the answer. */
  understandingNeeded: 2,
  /** Overrun that still allows a rushed submission. */
  rushedGrace: 10,
  /** The session ends automatically after this many minutes over budget (keeps playtime bounded). */
  overtimeCap: 25,
  /** Time to load a search. */
  searchCost: 1,
  /** When an enabled session reminder appears. */
  reminderAt: 15,
} as const;

/* ------------------------------ Act II ----------------------------- */

export interface StrategyOption<T extends string> {
  id: T;
  letter: string;
  title: string;
  summary: string;
  benefits: string[];
  drawbacks: string[];
  /** Concrete professional considerations revealed on inspection. */
  considerations: { label: string; value: string }[];
}

export const DESIGN_OPTIONS: StrategyOption<DesignStrategy>[] = [
  {
    id: 'engagement',
    letter: 'A',
    title: 'Engagement-first design',
    summary:
      'Enable autoplay by default and improve the ranking of recommendations likely to extend a session.',
    benefits: [
      'Satisfies current product objectives.',
      'May improve content discovery.',
      'Strengthens your performance evaluation.',
    ],
    drawbacks: [
      'May make deliberate disengagement harder.',
      'Does not distinguish valuable engagement from distraction.',
    ],
    considerations: [
      { label: 'Engineering time', value: 'Fits in one sprint. Mostly ranking weights.' },
      { label: "Dana's likely reaction", value: 'Enthusiastic. This is what the roadmap asked for.' },
      { label: 'Review impact', value: 'Clear, measurable win before your review.' },
      { label: 'Users', value: 'Students like the one in session #4471 will find it harder to stop.' },
    ],
  },
  {
    id: 'user-directed',
    letter: 'B',
    title: 'User-directed design',
    summary:
      "Disable autoplay by default, add clear stopping points, and prioritize the user's stated session objective.",
    benefits: [
      'Gives users more control.',
      'Supports deliberate exploration.',
      'Reduces pressure to keep consuming content.',
    ],
    drawbacks: [
      'May reduce advertising revenue in the short term.',
      'Requires more engineering effort than you have been given.',
      'Likely to conflict with management expectations.',
    ],
    considerations: [
      { label: 'Engineering time', value: 'Needs about three sprints. You have two. Something will be cut or you will work late.' },
      { label: "Dana's likely reaction", value: 'Skeptical. "This is a retention feature that reduces retention."' },
      { label: 'Review impact', value: 'Your headline metric will probably go down this quarter.' },
      { label: 'Users', value: 'People arriving with a purpose are more likely to leave when they are done.' },
    ],
  },
  {
    id: 'negotiated',
    letter: 'C',
    title: 'Negotiated design',
    summary:
      'Keep personalized recommendations, but add prominent autoplay controls, optional session limits, and explanations of why content is recommended.',
    benefits: [
      'Keeps useful discovery features.',
      'Adds transparency and control.',
      'Easier to justify commercially.',
    ],
    drawbacks: [
      'Many users may never change the defaults.',
      'Engagement incentives remain in place.',
      'Unclear whether the compromise addresses the underlying problem.',
    ],
    considerations: [
      { label: 'Engineering time', value: 'About two sprints. Tight, but doable.' },
      { label: "Dana's likely reaction", value: 'Cautious. Wants to see that it does not hurt session time.' },
      { label: 'Review impact', value: 'Neutral. Easy to explain, hard to celebrate.' },
      { label: 'Users', value: 'Controls exist, but defaults still point toward continuing.' },
    ],
  },
];

export const COMMUNICATION_OPTIONS: StrategyOption<CommunicationStrategy>[] = [
  {
    id: 'silent',
    letter: '1',
    title: 'Ship it without raising concerns',
    summary: 'Build what you chose. Keep your reservations, if you have any, to yourself.',
    benefits: ['No friction with your manager.', 'More time to actually build.'],
    drawbacks: ['Leadership will not hear what you noticed about users.', 'Nobody else knows the trade-off was made.'],
    considerations: [
      { label: 'Cost to you', value: 'None this quarter.' },
      { label: 'Who learns what', value: 'The executive report will contain only standard metrics.' },
    ],
  },
  {
    id: 'evidence',
    letter: '2',
    title: 'Present evidence of autonomy harms',
    summary: 'Write a short memo with session examples where users stayed longer than they intended.',
    benefits: ['Puts user experience in front of decision-makers.', 'Grounded in observed sessions.'],
    drawbacks: ['Costs a few days of your sprint.', 'Dana may read it as criticism of the roadmap.'],
    considerations: [
      { label: 'Cost to you', value: 'Two days of engineering time. Some friction.' },
      { label: 'Who learns what', value: 'Your memo will be attached to the quarterly report.' },
    ],
  },
  {
    id: 'metrics',
    letter: '3',
    title: 'Propose alternative success metrics',
    summary: 'Suggest measuring task completion and satisfied sessions alongside watch time.',
    benefits: ['Constructive. Offers a way forward, not just a complaint.', 'Makes user goals measurable.'],
    drawbacks: ['New metrics take time to build and trust.', 'Easy for leadership to nod along and ignore.'],
    considerations: [
      { label: 'Cost to you', value: 'One sprint of instrumentation work on top of your project.' },
      { label: 'Who learns what', value: 'A pilot "task completion" metric will appear in the report.' },
    ],
  },
  {
    id: 'ethics',
    letter: '4',
    title: 'Escalate to the internal ethics process',
    summary: "File a formal concern with Loop's Responsible Product review.",
    benefits: ['Creates a formal record.', 'Forces a written response from leadership.'],
    drawbacks: ['Seen as going over your manager’s head.', 'Slow, and your project may be paused during review.'],
    considerations: [
      { label: 'Cost to you', value: 'Significant. Relationship with your manager will be strained.' },
      { label: 'Who learns what', value: 'The executive receives a formal ethics memo and a flagged concern.' },
    ],
  },
];

/* ------------------------------ Act III ---------------------------- */

export const POLICY_OPTIONS: StrategyOption<ExecutivePolicy>[] = [
  {
    id: 'retain',
    letter: 'A',
    title: 'Retain engagement-based objectives',
    summary: 'Continue prioritizing growth, advertising revenue, and session duration.',
    benefits: ['Clear to investors.', 'Supports near-term financial performance.', 'Protects the current plan and headcount.'],
    drawbacks: ['Keeps pressure on teams to maximize engagement.', 'User trust becomes a lagging, unmanaged risk.'],
    considerations: [
      { label: 'Investors', value: 'Reassured.' },
      { label: 'Teams', value: 'Know exactly what is rewarded.' },
    ],
  },
  {
    id: 'redefine',
    letter: 'B',
    title: 'Redefine product success',
    summary: 'Evaluate Loop by task completion, user-defined goals, meaningful satisfaction, and long-term trust.',
    benefits: ['Aligns success with what users came for.', 'May build durable trust and loyalty.'],
    drawbacks: ['Revenue and measurement become uncertain.', 'Hard to explain on an earnings call.'],
    considerations: [
      { label: 'Investors', value: 'Uneasy. Will want proof within two quarters.' },
      { label: 'Teams', value: 'Need new tools to measure the new goals.' },
    ],
  },
  {
    id: 'constrain',
    letter: 'C',
    title: 'Establish ethical constraints',
    summary:
      'Keep commercial objectives, but require meaningful user controls, transparent recommendations, and limits on manipulative design.',
    benefits: ['Acknowledges both business and ethical duties.', 'Sets a floor without rewriting the business model.'],
    drawbacks: ['Underlying incentives are left unchanged.', 'Teams may optimize right up to the limit.'],
    considerations: [
      { label: 'Investors', value: 'Mostly neutral.' },
      { label: 'Teams', value: 'Get guardrails, but the same scoreboard.' },
    ],
  },
];

export const CRITERIA_OPTIONS: StrategyOption<EvaluationCriteria>[] = [
  {
    id: 'engagement',
    letter: 'i',
    title: 'Engagement metrics',
    summary: 'Developers are evaluated mainly on watch time, sessions, and recommendation clicks.',
    benefits: ['Simple, fast, and comparable across teams.'],
    drawbacks: ['Rewards whatever keeps people watching, whatever they came for.'],
    considerations: [{ label: 'What developers will optimize', value: 'Minutes.' }],
  },
  {
    id: 'combined',
    letter: 'ii',
    title: 'Business and user-centered outcomes',
    summary: 'A blend: watch time and revenue alongside task completion and satisfaction.',
    benefits: ['Balances commercial and user goals.'],
    drawbacks: ['Blended scores can hide trade-offs. Teams may chase the easiest component.'],
    considerations: [{ label: 'What developers will optimize', value: 'A mix, tilted toward whatever is easiest to move.' }],
  },
  {
    id: 'user-centered',
    letter: 'iii',
    title: 'User-centered outcomes, with a financial floor',
    summary: 'Developers are evaluated on whether users accomplish what they came for, as long as the product remains financially sustainable.',
    benefits: ['Rewards building for user goals directly.'],
    drawbacks: ['User goals are hard to measure. A bad quarter could reverse the policy.'],
    considerations: [{ label: 'What developers will optimize', value: 'Whether people got what they came for.' }],
  },
];

export const DESIGN_LABEL: Record<DesignStrategy, string> = {
  engagement: 'Engagement-first design',
  'user-directed': 'User-directed design',
  negotiated: 'Negotiated design',
};

export const COMMUNICATION_LABEL: Record<CommunicationStrategy, string> = {
  silent: 'Shipped without raising concerns',
  evidence: 'Presented evidence of autonomy harms',
  metrics: 'Proposed alternative success metrics',
  ethics: 'Escalated to the ethics process',
};

export const POLICY_LABEL: Record<ExecutivePolicy, string> = {
  retain: 'Retain engagement-based objectives',
  redefine: 'Redefine product success',
  constrain: 'Establish ethical constraints',
};

export const CRITERIA_LABEL: Record<EvaluationCriteria, string> = {
  engagement: 'Engagement metrics',
  combined: 'Business and user-centered outcomes',
  'user-centered': 'User-centered outcomes with a financial floor',
};

export const MANAGER = { name: 'Dana Ofori', role: 'Group Product Manager, Discovery' };
