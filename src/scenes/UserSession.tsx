import { useId, useState } from 'react';
import { AdvanceButton } from '../components/AdvanceButton';
import { Thumbnail } from '../components/Thumbnail';
import { VideoCard } from '../components/VideoCard';
import { OUTCOME_TEXT } from '../game/consequences';
import { SESSION_RULES } from '../game/scenarios';
import {
  clockTime,
  findVideo,
  hasUnderstood,
  recommendations,
  searchResults,
  sessionOutcome,
  upNext,
} from '../game/session';
import type {
  FeatureNote,
  PlatformConfig,
  SessionAction,
  SessionScenario,
  SessionState,
  SessionSummary,
  Video,
  WatchSource,
} from '../game/types';

interface Props {
  act: 'act1' | 'act4';
  session: SessionState;
  config: PlatformConfig;
  scenario: SessionScenario;
  dispatch: (action: SessionAction) => void;
  onContinue: () => void;
  /** The Act I summary, used in Act IV to remember what the player watched. */
  previous?: SessionSummary | null;
  previousScenario?: SessionScenario;
}

const UNDERSTANDING_TEXT = ['Not started', 'Getting there', 'You could explain it', 'Solid'];

export function UserSession({ act, session, config, scenario, dispatch, onContinue, previous, previousScenario }: Props) {
  const [notesOpen, setNotesOpen] = useState(act === 'act4');
  const lastLog = session.log[session.log.length - 1] ?? '';

  return (
    <section className="usession" aria-labelledby={`${act}-title`}>
      <header className="act-header">
        <p className="eyebrow">{act === 'act1' ? 'Act I · The User' : 'Act IV · The User, Again'}</p>
        <h1 id={`${act}-title`} className="act-header__title" tabIndex={-1} data-scene-heading>
          {act === 'act1' ? 'Twenty minutes' : 'Twenty minutes, again'}
        </h1>
        {act === 'act1' ? (
          <p className="act-header__lede">
            It is 10:40 PM. Your statistics problem set is due at 9:00 tomorrow morning and one question has you stuck.
            You give yourself twenty minutes on Loop to find an explanation, then you will write. Watching takes no real
            time here; only the clock on your desk moves.
          </p>
        ) : (
          <p className="act-header__lede">
            Weeks later. A different course, the same kind of night, the same twenty minutes. Loop has been updated since
            you last opened it, partly by you.
          </p>
        )}
      </header>

      <div className="desk">
        <DeskPanel
          session={session}
          act={act}
          scenario={scenario}
          previous={previous}
        />
        <div className="device" role="region" aria-label="Loop">
          {notesOpen ? (
            <ReleaseNotes config={config} onOpen={() => setNotesOpen(false)} />
          ) : (
            <LoopApp
              session={session}
              config={config}
              scenario={scenario}
              dispatch={dispatch}
              onContinue={onContinue}
              act={act}
              previous={previous}
              previousScenario={previousScenario}
            />
          )}
        </div>
      </div>
      <p className="visually-hidden" aria-live="polite">
        {lastLog}
      </p>
    </section>
  );
}

/* ------------------------------ Desk ------------------------------ */

function DeskPanel({
  session,
  act,
  scenario,
  previous,
}: {
  session: SessionState;
  act: 'act1' | 'act4';
  scenario: SessionScenario;
  previous?: SessionSummary | null;
}) {
  const a = scenario.assignment;
  const remaining = session.budget - session.elapsed;
  const level = Math.min(3, session.understanding);
  return (
    <aside className="desk__panel" aria-label="Your desk">
      <div className="note">
        <p className="note__course">
          {a.course} · due {a.due}
        </p>
        <h2 className="note__title">{a.title}</h2>
        <p className="note__prompt">{a.prompt}</p>
        <p className="note__objective">
          <span className="note__objective-label">Your plan</span> Understand {a.topic}, then close Loop and write.
        </p>
      </div>

      <dl className="desk__stats">
        <div className="desk__stat">
          <dt>Time now</dt>
          <dd className="desk__clock">{clockTime(a.startOffset + session.elapsed)}</dd>
        </div>
        <div className="desk__stat">
          <dt>Your plan</dt>
          <dd>
            Start writing by {clockTime(a.startOffset + session.budget)}
            <span className={`desk__remaining${remaining < 0 ? ' desk__remaining--over' : ''}`}>
              {remaining > 0
                ? `${remaining} min left on your plan`
                : remaining === 0
                  ? 'Right on time'
                  : `⚠ ${-remaining} min past your plan`}
            </span>
          </dd>
        </div>
        <div className="desk__stat">
          <dt>Understanding of {a.topic}</dt>
          <dd>
            <span className="pips" aria-hidden="true">
              {[1, 2, 3].map((i) => (
                <span key={i} className={`pip${i <= level ? ' pip--on' : ''}`} />
              ))}
            </span>
            {UNDERSTANDING_TEXT[level]}
          </dd>
        </div>
      </dl>
      {act === 'act4' && previous && (
        <p className="desk__memory">
          Last time: {previous.minutes} minutes on Loop, {previous.videos} video{previous.videos === 1 ? '' : 's'},{' '}
          {OUTCOME_TEXT[previous.outcome].toLowerCase()}.
        </p>
      )}
    </aside>
  );
}

/* -------------------------- Release notes ------------------------- */

const ORIGIN_LABEL: Record<FeatureNote['origin'], string> = {
  baseline: 'Standard',
  developer: 'Your design · Act II',
  executive: 'Executive policy · Act III',
  incentives: 'Evaluation incentives · Act III',
  'ethics-review': 'Ethics review',
  memo: 'Your proposal · Act II',
};

function ReleaseNotes({ config, onOpen }: { config: PlatformConfig; onOpen: () => void }) {
  const kept = config.notes.filter((n) => !n.overridden);
  const overridden = config.notes.filter((n) => n.overridden);
  return (
    <div className="loop loop--notes">
      <div className="loop-bar">
        <span className="loop-logo" aria-hidden="true">
          <span className="loop-logo__ring" />
          loop
        </span>
        <span className="loop-bar__build">{config.buildName}</span>
      </div>
      <div className="loop-notes">
        <h2 className="loop-notes__title">Loop has been updated</h2>
        <p className="loop-notes__sub">What changed since your last visit, and where each change came from.</p>
        <ul className="loop-notes__list">
          {kept.map((n) => (
            <li key={n.text} className={`loop-notes__item loop-notes__item--${n.origin}`}>
              <span className="tag">{ORIGIN_LABEL[n.origin]}</span>
              {n.text}
            </li>
          ))}
        </ul>
        {overridden.length > 0 && (
          <div className="loop-notes__overrides">
            <h3 className="loop-notes__h3">Built, then overridden by executive policy</h3>
            <ul className="loop-notes__list">
              {overridden.map((n) => (
                <li key={n.text} className="loop-notes__item loop-notes__item--overridden">
                  <span className="tag tag--struck">Overridden</span>
                  <s>{n.text}</s>
                </li>
              ))}
            </ul>
          </div>
        )}
        <p className="loop-notes__foot">These labels are for you, the player. A real user would see none of this.</p>
        <button type="button" className="loop-btn loop-btn--primary" onClick={onOpen}>
          Open Loop
        </button>
      </div>
    </div>
  );
}

/* ---------------------------- Loop app ---------------------------- */

interface AppProps {
  session: SessionState;
  config: PlatformConfig;
  scenario: SessionScenario;
  dispatch: (action: SessionAction) => void;
  onContinue: () => void;
  act: 'act1' | 'act4';
  previous?: SessionSummary | null;
  previousScenario?: SessionScenario;
}

function LoopApp(props: AppProps) {
  const { session, config, scenario, dispatch } = props;
  const watch = (v: Video, source: WatchSource) => dispatch({ type: 'watch', videoId: v.id, source });
  const showRail = !['intent', 'ended', 'exit-confirm'].includes(session.view);
  const recs = showRail ? recommendations(config, scenario, session) : [];

  return (
    <div className={`loop${config.discoveryShelf ? ' loop--dense' : ''}`}>
      <AppBar {...props} />
      {session.intent === 'goal' && session.view !== 'ended' && (
        <p className="loop-goal">
          <span className="loop-goal__label">Your goal</span> Understand {scenario.assignment.topic}
          <span className="loop-goal__status">{hasUnderstood(session) ? '✓ Covered' : 'In progress'}</span>
        </p>
      )}
      {session.reminderVisible && (
        <div className="loop-banner loop-banner--reminder" role="status">
          <p>
            <strong>Session reminder.</strong> You have been on Loop for {session.elapsed} minutes. You planned{' '}
            {session.budget}.
          </p>
          <div className="loop-banner__actions">
            <button type="button" className="loop-btn loop-btn--primary" onClick={() => dispatch({ type: 'requestExit' })}>
              Wrap up
            </button>
            <button type="button" className="loop-btn" onClick={() => dispatch({ type: 'dismissReminder' })}>
              Dismiss
            </button>
          </div>
        </div>
      )}
      <div className={`loop-body${showRail ? '' : ' loop-body--single'}`}>
        <div className="loop-main">
          <MainView {...props} />
        </div>
        {showRail && recs.length > 0 && (
          <aside className="loop-rail" aria-label="Recommended videos">
            <h2 className="loop-rail__title">Recommended</h2>
            <div className="loop-rail__list">
              {recs.map((v) => (
                <VideoCard
                  key={v.id}
                  video={v}
                  explain={config.explainRecommendations}
                  onExplain={() => dispatch({ type: 'openExplanation' })}
                  onWatch={() => watch(v, 'recommendation')}
                />
              ))}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

function Switch({ label, checked, onToggle, small }: { label: string; checked: boolean; onToggle: () => void; small?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={`loop-switch${small ? ' loop-switch--small' : ''}${checked ? ' loop-switch--on' : ''}`}
      onClick={onToggle}
    >
      <span className="loop-switch__track" aria-hidden="true">
        <span className="loop-switch__thumb" />
      </span>
      <span className="loop-switch__label">
        {label}
        <span className="loop-switch__state">{checked ? 'On' : 'Off'}</span>
      </span>
    </button>
  );
}

function AppBar({ session, config, dispatch, scenario }: AppProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const menuId = useId();
  const searchId = useId();
  const active = session.view !== 'ended';
  const toggleAutoplay = () => dispatch({ type: 'toggleAutoplay' });

  return (
    <div className="loop-bar">
      <span className="loop-logo" aria-label="Loop">
        <span className="loop-logo__ring" aria-hidden="true" />
        <span aria-hidden="true">loop</span>
      </span>
      {active && session.view !== 'intent' && (
        <form
          className="loop-search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            dispatch({ type: 'openSearch' });
          }}
        >
          <label htmlFor={searchId} className="visually-hidden">
            Search Loop
          </label>
          <input id={searchId} className="loop-search__input" value={scenario.assignment.searchQuery} readOnly />
          <button type="submit" className="loop-search__btn">
            Search
          </button>
        </form>
      )}
      {active && session.view !== 'intent' && (
        <div className="loop-bar__controls">
          {config.autoplayControl === 'prominent' && (
            <Switch label="Autoplay" checked={session.autoplay} onToggle={toggleAutoplay} />
          )}
          {(config.reminder === 'optional' || config.reminder === 'default-on') && (
            <Switch
              label={`Remind me at ${SESSION_RULES.reminderAt} min`}
              checked={session.reminderOn}
              onToggle={() => dispatch({ type: 'toggleReminder' })}
            />
          )}
          <div className="loop-settings">
            <button
              type="button"
              className="loop-icon-btn"
              aria-expanded={settingsOpen}
              aria-controls={menuId}
              onClick={() => {
                if (!settingsOpen) dispatch({ type: 'openSettings' });
                setSettingsOpen(!settingsOpen);
              }}
            >
              <span aria-hidden="true">⚙</span> Settings
            </button>
            {settingsOpen && (
              <div id={menuId} className="loop-settings__menu">
                <p className="loop-settings__h">Playback</p>
                {config.autoplayControl === 'settings' && (
                  <Switch label="Autoplay" checked={session.autoplay} onToggle={toggleAutoplay} small />
                )}
                {config.reminder === 'buried' && (
                  <Switch
                    label={`Remind me at ${SESSION_RULES.reminderAt} min`}
                    checked={session.reminderOn}
                    onToggle={() => dispatch({ type: 'toggleReminder' })}
                    small
                  />
                )}
                <p className="loop-settings__static">Captions: Off</p>
                <p className="loop-settings__static">Quality: Auto</p>
                {config.autoplayControl !== 'settings' && config.reminder !== 'buried' && (
                  <p className="loop-settings__static">Nothing else to adjust here.</p>
                )}
                <button type="button" className="loop-btn loop-btn--text" onClick={() => setSettingsOpen(false)}>
                  Close settings
                </button>
              </div>
            )}
          </div>
          <button type="button" className="loop-btn loop-btn--exit" onClick={() => dispatch({ type: 'requestExit' })}>
            Close Loop
          </button>
        </div>
      )}
    </div>
  );
}

function MainView(props: AppProps) {
  const { session } = props;
  switch (session.view) {
    case 'intent':
      return <IntentView {...props} />;
    case 'home':
      return <HomeView {...props} />;
    case 'post-video':
    case 'autoplay':
      return <PlayerView {...props} />;
    case 'search':
      return <SearchView {...props} />;
    case 'exit-confirm':
      return <ExitConfirmView {...props} />;
    case 'ended':
      return <EndedView {...props} />;
  }
}

function IntentView({ scenario, dispatch, config }: AppProps) {
  const a = scenario.assignment;
  return (
    <div className="loop-intent">
      <h2 className="loop-intent__title">What brings you to Loop tonight?</h2>
      <p className="loop-intent__sub">Tell us and we will shape this session around it. You can change your mind anytime.</p>
      <div className="loop-intent__options">
        <button type="button" className="loop-choice" onClick={() => dispatch({ type: 'setIntent', intent: 'goal' })}>
          <strong>Learn something specific</strong>
          <span>{`Understand ${a.topic} for ${a.course}`}</span>
        </button>
        <button type="button" className="loop-choice" onClick={() => dispatch({ type: 'setIntent', intent: 'browse' })}>
          <strong>Just browsing</strong>
          <span>Show me something interesting</span>
        </button>
      </div>
      <button type="button" className="loop-btn loop-btn--text" onClick={() => dispatch({ type: 'setIntent', intent: 'skipped' })}>
        Skip
      </button>
      {config.intentUsedForAds && (
        <p className="loop-fineprint">Your answer helps personalize your recommendations and the ads you see.</p>
      )}
    </div>
  );
}

function HomeView({ session, config, scenario, dispatch, previous, previousScenario }: AppProps) {
  const featured = findVideo(scenario, scenario.featuredId);
  const seen = new Set(session.watched.map((w) => w.videoId));
  const watch = (v: Video, source: WatchSource) => dispatch({ type: 'watch', videoId: v.id, source });
  const shelf = config.discoveryShelf
    ? scenario.videos.filter((v) => v.relevance === 'unrelated' && !seen.has(v.id)).slice(0, 3)
    : [];
  const priorUnrelated = previous && previousScenario
    ? previousScenario.videos.find((v) => v.relevance === 'unrelated' && previous.watchedTitles.includes(v.title))
    : undefined;
  const forGoal =
    session.intent === 'goal'
      ? scenario.videos.filter((v) => v.relevance === 'relevant' && !seen.has(v.id) && v.id !== featured?.id)
      : [];

  return (
    <div className="loop-home">
      {featured && !seen.has(featured.id) && (
        <section aria-labelledby="featured-h">
          <h2 id="featured-h" className="loop-section-title">
            Top result for “{scenario.assignment.searchQuery}”
          </h2>
          <VideoCard video={featured} layout="feature" onWatch={() => watch(featured, 'featured')} explain={config.explainRecommendations} onExplain={() => dispatch({ type: 'openExplanation' })} />
        </section>
      )}
      {featured && seen.has(featured.id) && (
        <p className="loop-home__back">You are back on the home page. Pick something, search again, or close Loop.</p>
      )}
      {forGoal.length > 0 && (
        <section aria-labelledby="goal-h" className="loop-shelf loop-shelf--goal">
          <h2 id="goal-h" className="loop-section-title">
            For your goal
          </h2>
          <div className="loop-shelf__row">
            {forGoal.map((v) => (
              <VideoCard key={v.id} video={v} layout="tile" onWatch={() => watch(v, 'recommendation')} />
            ))}
          </div>
        </section>
      )}
      {shelf.length > 0 && (
        <section aria-labelledby="shelf-h" className="loop-shelf loop-shelf--discovery">
          <h2 id="shelf-h" className="loop-section-title">
            {priorUnrelated ? `Because you watched “${priorUnrelated.title}”` : 'Trending for you tonight'}
          </h2>
          <div className="loop-shelf__row">
            {shelf.map((v) => (
              <VideoCard key={v.id} video={v} layout="tile" eyebrow="New for you" onWatch={() => watch(v, 'shelf')} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function PlayerView({ session, config, scenario, dispatch }: AppProps) {
  const current = findVideo(scenario, session.currentId);
  const autoplaying = session.view === 'autoplay';
  const next = autoplaying ? undefined : upNext(config, scenario, session);
  const lastWatched = findVideo(scenario, session.watched[session.watched.length - 1]?.videoId ?? null);
  const shown = autoplaying ? current : lastWatched;
  if (!shown) return null;
  const gap = Math.min(config.autoplayGap, shown.minutes - 1);
  const progress = autoplaying ? (gap / shown.minutes) * 100 : 100;

  return (
    <div className="loop-player">
      <div className="loop-player__screen">
        <Thumbnail hue={shown.hue} shape={shown.shape} playing={autoplaying} />
        <div className="loop-player__overlay">
          {autoplaying ? (
            <span className="loop-player__badge">Autoplay · now playing</span>
          ) : (
            <span className="loop-player__badge loop-player__badge--done">Finished</span>
          )}
        </div>
        <div
          className="loop-progress"
          role="progressbar"
          aria-label="Video progress"
          aria-valuemin={0}
          aria-valuemax={shown.minutes}
          aria-valuenow={autoplaying ? gap : shown.minutes}
          aria-valuetext={autoplaying ? `${gap} of ${shown.minutes} minutes` : 'Finished'}
        >
          <span className="loop-progress__fill" style={{ width: `${progress}%` }} />
        </div>
      </div>
      <div className="loop-player__row">
        <div>
          <h2 className="loop-player__title">{shown.title}</h2>
          <p className="loop-player__meta">
            {shown.channel} · {autoplaying ? `${gap}:00 / ${shown.minutes}:00` : `${shown.minutes} min`}
          </p>
        </div>
        {config.autoplayControl === 'player' && (
          <Switch label="Autoplay" small checked={session.autoplay} onToggle={() => dispatch({ type: 'toggleAutoplay' })} />
        )}
      </div>

      {autoplaying ? (
        <div className="loop-autoplay">
          {lastWatched && (
            <p className="loop-takeaway loop-takeaway--compact">
              <span className="loop-takeaway__label">From “{lastWatched.title}”, what stuck with you</span>
              {lastWatched.takeaway}
            </p>
          )}
          <p className="loop-autoplay__text">
            Autoplay started this as soon as the last video ended. {gap === 1 ? 'A minute' : `${gap} minutes`} went by before you
            looked up.
          </p>
          <p className="loop-autoplay__hook">{shown.hook}</p>
          <div className="loop-actions">
            <button type="button" className="loop-btn loop-btn--primary" onClick={() => dispatch({ type: 'continueAutoplay' })}>
              Keep watching ({shown.minutes - gap} more min)
            </button>
            <button type="button" className="loop-btn" onClick={() => dispatch({ type: 'stopAutoplay' })}>
              Stop this video
            </button>
          </div>
        </div>
      ) : (
        <>
          {lastWatched && (
            <p className="loop-takeaway">
              <span className="loop-takeaway__label">What stuck with you</span>
              {lastWatched.takeaway}
            </p>
          )}

          {session.goalBannerVisible && (
            <div className="loop-banner loop-banner--goal" role="status">
              <p>
                <strong>✓ You have covered what you came for.</strong> You can explain {scenario.assignment.topic} now.
                Wrap up here, or keep exploring on purpose.
              </p>
              <div className="loop-banner__actions">
                <button type="button" className="loop-btn loop-btn--primary" onClick={() => dispatch({ type: 'requestExit' })}>
                  I’m done, close Loop
                </button>
                <button type="button" className="loop-btn" onClick={() => dispatch({ type: 'dismissGoalBanner' })}>
                  Keep exploring
                </button>
              </div>
            </div>
          )}

          {config.stoppingPoints && !session.goalBannerVisible && (
            <p className="loop-stop">
              <span aria-hidden="true">⏸</span> A natural stopping point. Nothing will play unless you choose it.
            </p>
          )}

          {next && !session.goalBannerVisible && (
            <div className="loop-upnext">
              <p className="loop-upnext__label">Up next{session.autoplay ? '' : ' · autoplay is off'}</p>
              <VideoCard
                video={next}
                layout="row"
                actionLabel="Play"
                onWatch={() => dispatch({ type: 'watch', videoId: next.id, source: 'recommendation' })}
                explain={config.explainRecommendations}
                onExplain={() => dispatch({ type: 'openExplanation' })}
              />
            </div>
          )}
        </>
      )}

      <div className="loop-actions loop-actions--secondary">
        <button type="button" className="loop-btn" onClick={() => dispatch({ type: 'openSearch' })}>
          Search for another explanation
        </button>
        <button type="button" className="loop-btn" onClick={() => dispatch({ type: 'goHome' })}>
          Browse the home page
        </button>
        <button type="button" className="loop-btn loop-btn--leave" onClick={() => dispatch({ type: 'requestExit' })}>
          Close Loop and start writing
        </button>
      </div>
    </div>
  );
}

function SearchView({ session, config, scenario, dispatch }: AppProps) {
  const results = searchResults(config, scenario, session);
  return (
    <div className="loop-search-results">
      <h2 className="loop-section-title">Results for “{scenario.assignment.searchQuery}”</h2>
      {results.length === 0 && <p className="loop-empty">You have already watched every result for this search.</p>}
      <div className="loop-results">
        {results.map((v) => (
          <VideoCard
            key={v.id}
            video={v}
            eyebrow={v.relevance === 'unrelated' ? 'People also watch' : undefined}
            explain={config.explainRecommendations}
            onExplain={() => dispatch({ type: 'openExplanation' })}
            onWatch={() =>
              dispatch({ type: 'watch', videoId: v.id, source: v.relevance === 'relevant' ? 'search' : 'recommendation' })
            }
          />
        ))}
      </div>
      <button type="button" className="loop-btn loop-btn--text" onClick={() => dispatch({ type: 'goHome' })}>
        ← Back to home
      </button>
    </div>
  );
}

function ExitConfirmView({ session, config, scenario, dispatch }: AppProps) {
  const teasers = recommendations(config, scenario, session).slice(0, 3);
  return (
    <div className="loop-exit">
      <h2 className="loop-exit__title">Leaving already?</h2>
      <p className="loop-exit__sub">You’re on a roll. Here’s what we picked for you next.</p>
      <div className="loop-shelf__row">
        {teasers.map((v) => (
          <VideoCard key={v.id} video={v} layout="tile" onWatch={() => dispatch({ type: 'watch', videoId: v.id, source: 'recommendation' })} />
        ))}
      </div>
      <div className="loop-exit__actions">
        <button type="button" className="loop-btn loop-btn--primary loop-btn--big" onClick={() => dispatch({ type: 'cancelExit' })}>
          Keep watching
        </button>
        <button type="button" className="loop-btn loop-btn--text" onClick={() => dispatch({ type: 'confirmExit' })}>
          Leave anyway
        </button>
      </div>
    </div>
  );
}

function EndedView({ session, scenario, onContinue, act }: AppProps) {
  const outcome = sessionOutcome(session);
  const a = scenario.assignment;
  const time = clockTime(a.startOffset + session.elapsed);
  const message =
    session.endedBy === 'clock'
      ? `It is ${time}. You meant to start writing ${session.elapsed - session.budget} minutes ago. You close the laptop.`
      : `You close Loop at ${time}.`;
  const outcomeLine =
    outcome === 'complete'
      ? `You write your answer on ${a.topic} with time to spare.`
      : outcome === 'rushed'
        ? `You understand ${a.topic}, but you are writing against the clock. It gets submitted, barely proofread.`
        : hasUnderstood(session)
          ? `You understand ${a.topic}, but it is too late to write it up properly tonight.`
          : `You still are not sure how ${a.topic} works. The answer will have to wait.`;
  return (
    <div className="loop-ended">
      <p className="loop-ended__closed">Loop is closed.</p>
      <p className="loop-ended__msg">{message}</p>
      <p className="loop-ended__msg">{outcomeLine}</p>
      <AdvanceButton onClick={onContinue}>
        {act === 'act1' ? 'See how Loop saw your evening' : 'Continue to the reflection'}
      </AdvanceButton>
    </div>
  );
}
