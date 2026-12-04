import { useState } from 'react';
import { AdvanceButton } from '../components/AdvanceButton';
import { ConsequencePanel } from '../components/ConsequencePanel';
import { DecisionCard } from '../components/DecisionCard';
import { MetricCard } from '../components/MetricCard';
import { computePressure, developerBrief, pressureLabel } from '../game/consequences';
import { COMMUNICATION_OPTIONS, DESIGN_LABEL, DESIGN_OPTIONS, MANAGER } from '../game/scenarios';
import type { CommunicationStrategy, DesignStrategy, DeveloperState, SessionSummary } from '../game/types';

interface Props {
  summary: SessionSummary;
  developer: DeveloperState;
  onDesign: (d: DesignStrategy) => void;
  onCommunicate: (c: CommunicationStrategy) => void;
  onContinue: () => void;
}

type Step = 'brief' | 'design' | 'communicate' | 'review';
const STEPS: { id: Step; label: string }[] = [
  { id: 'brief', label: 'Dashboard' },
  { id: 'design', label: 'Design' },
  { id: 'communicate', label: 'Communicate' },
  { id: 'review', label: 'Review' },
];

export function DeveloperScene({ summary, developer, onDesign, onCommunicate, onContinue }: Props) {
  const brief = developerBrief(summary);
  const [step, setStep] = useState<Step>(developer.review ? 'review' : 'brief');
  const [design, setDesign] = useState<DesignStrategy | null>(developer.design);
  const [comm, setComm] = useState<CommunicationStrategy | null>(developer.communication);

  // Pressure preview reflects pending (not yet committed) selections, so the player can see the trade-off.
  const previewPressure = computePressure(brief.basePressure, design, step === 'communicate' || step === 'review' ? comm : null);
  const pressure = pressureLabel(step === 'review' ? developer.pressure : previewPressure);

  const go = (s: Step) => {
    setStep(s);
    requestAnimationFrame(() => document.getElementById('dev-step-heading')?.focus());
  };

  return (
    <section className="workspace" aria-labelledby="dev-title">
      <header className="act-header act-header--workspace">
        <p className="eyebrow">Act II · The Developer</p>
        <h1 id="dev-title" className="act-header__title" tabIndex={-1} data-scene-heading>
          Discovery team, sprint 31
        </h1>
        <p className="act-header__lede">
          You are a software engineer at Loop, responsible for recommendations and autoplay. You have a manager who
          needs results, two sprints of engineering time, a performance review in three weeks, rent to pay, and an
          obligation to the people who use what you build.
        </p>
      </header>

      <ol className="stepper" aria-label="Steps in this act">
        {STEPS.map((s, i) => {
          const idx = STEPS.findIndex((x) => x.id === step);
          const state = i < idx ? 'done' : i === idx ? 'current' : 'upcoming';
          return (
            <li key={s.id} className={`stepper__item stepper__item--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
              <span className="stepper__n" aria-hidden="true">
                {i + 1}
              </span>
              {s.label}
            </li>
          );
        })}
      </ol>

      <div className="workspace__grid">
        <div className="workspace__main">
          {step === 'brief' && (
            <>
              <h2 id="dev-step-heading" className="ws-h2" tabIndex={-1}>
                Discovery dashboard · {brief.headline}
              </h2>
              <div className="metric-grid">
                {brief.metrics.map((m) => (
                  <MetricCard key={m.label} {...m} />
                ))}
              </div>
              <div className="chat">
                <p className="chat__who">
                  <span className="avatar" aria-hidden="true">
                    DO
                  </span>
                  <span>
                    <strong>{MANAGER.name}</strong>
                    <span className="chat__role">{MANAGER.role}</span>
                  </span>
                </p>
                <p className="chat__msg">{brief.managerMessage}</p>
              </div>
              <ConsequencePanel title="What this dashboard cannot see" tone="note" eyebrow="You were that user">
                <ul className="plain-list">
                  {brief.blindSpots.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <p>
                  You happen to know how session {brief.sessionId} actually went. Nobody else on the team does.
                </p>
              </ConsequencePanel>
              <div className="ws-actions">
                <button type="button" className="btn btn--primary" onClick={() => go('design')}>
                  Open the design brief
                </button>
              </div>
            </>
          )}

          {step === 'design' && (
            <>
              <h2 id="dev-step-heading" className="ws-h2" tabIndex={-1}>
                How should the next version of Loop work?
              </h2>
              <p className="ws-p">Inspect each approach before committing. None of them is free.</p>
              <fieldset className="decision-group">
                <legend className="visually-hidden">Design strategy</legend>
                {DESIGN_OPTIONS.map((o) => (
                  <DecisionCard key={o.id} name="design" option={o} selected={design === o.id} onSelect={() => setDesign(o.id)} />
                ))}
              </fieldset>
              <div className="ws-actions">
                <button type="button" className="btn btn--secondary" onClick={() => go('brief')}>
                  Back to dashboard
                </button>
                <button
                  type="button"
                  className="btn btn--primary"
                  disabled={!design}
                  onClick={() => {
                    if (!design) return;
                    onDesign(design);
                    setComm(null);
                    go('communicate');
                  }}
                >
                  {design ? `Commit: ${DESIGN_LABEL[design]}` : 'Select a design to continue'}
                </button>
              </div>
            </>
          )}

          {step === 'communicate' && (
            <>
              <h2 id="dev-step-heading" className="ws-h2" tabIndex={-1}>
                What do you say about it?
              </h2>
              <p className="ws-p">
                You are building the <strong>{design ? DESIGN_LABEL[design].toLowerCase() : ''}</strong>. Now decide
                what, if anything, you tell the people above you. Speaking up changes what they can see. It also costs you.
              </p>
              <fieldset className="decision-group">
                <legend className="visually-hidden">Communication strategy</legend>
                {COMMUNICATION_OPTIONS.map((o) => (
                  <DecisionCard key={o.id} name="communication" option={o} selected={comm === o.id} onSelect={() => setComm(o.id)} />
                ))}
              </fieldset>
              <div className="ws-actions">
                <button type="button" className="btn btn--secondary" onClick={() => go('design')}>
                  Back to design
                </button>
                <button
                  type="button"
                  className="btn btn--primary"
                  disabled={!comm}
                  onClick={() => {
                    if (!comm) return;
                    onCommunicate(comm);
                    go('review');
                  }}
                >
                  {comm ? 'Ship it and wait for your review' : 'Select an approach to continue'}
                </button>
              </div>
            </>
          )}

          {step === 'review' && developer.review && (
            <>
              <h2 id="dev-step-heading" className="ws-h2" tabIndex={-1}>
                Performance review, three weeks later
              </h2>
              <article className="review">
                <header className="review__head">
                  <p className="review__meta">Loop · Mid-cycle review · Discovery Engineering</p>
                  <p className="review__rating">
                    <span className="review__rating-label">Rating</span> {developer.review.rating}
                  </p>
                </header>
                <div className="review__body">
                  <p className="review__from">From {MANAGER.name}:</p>
                  <blockquote className="review__note">{developer.review.managerNote}</blockquote>
                  <h3 className="review__h3">What follows</h3>
                  <ul className="review__list">
                    {developer.review.consequences.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              </article>
              <div className="transition-note transition-note--inline">
                <p>
                  Your build ships. Its numbers, and anything you chose to say about it, travel upward into a quarterly
                  report. Now you are the person who reads it.
                </p>
                <AdvanceButton onClick={onContinue}>Continue to Act III: The Executive</AdvanceButton>
              </div>
            </>
          )}
        </div>

        <aside className="workspace__side" aria-label="Your constraints">
          <h2 className="ws-side-h">Your situation</h2>
          <dl className="constraints">
            <div>
              <dt>Manager</dt>
              <dd>
                <span className={`level level--${pressure.level}`}>{pressure.manager}</span>
              </dd>
            </div>
            <div>
              <dt>Review outlook</dt>
              <dd>
                <span className={`level level--${pressure.level}`}>{pressure.review}</span>
              </dd>
            </div>
            <div>
              <dt>Engineering time</dt>
              <dd>2 sprints, 2 engineers</dd>
            </div>
            <div>
              <dt>Performance review</dt>
              <dd>{step === 'review' ? 'Complete' : 'In 3 weeks'}</dd>
            </div>
            <div>
              <dt>Finances</dt>
              <dd>Rent, student loans. You need this job.</dd>
            </div>
            <div>
              <dt>Users</dt>
              <dd>Your professional duty is to them too.</dd>
            </div>
          </dl>
          {step !== 'review' && (design || comm) && (
            <p className="ws-side-note">Your situation updates to reflect the selections you are considering.</p>
          )}
        </aside>
      </div>
    </section>
  );
}
