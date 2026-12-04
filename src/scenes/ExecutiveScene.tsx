import { useState } from 'react';
import { AdvanceButton } from '../components/AdvanceButton';
import { ConsequencePanel } from '../components/ConsequencePanel';
import { DecisionCard } from '../components/DecisionCard';
import { MetricCard } from '../components/MetricCard';
import { classifySession, executiveOutcome, quarterlyReport } from '../game/consequences';
import { COMMUNICATION_LABEL, CRITERIA_OPTIONS, DESIGN_LABEL, POLICY_OPTIONS } from '../game/scenarios';
import type {
  DeveloperState,
  EvaluationCriteria,
  ExecutivePolicy,
  ExecutiveState,
  SessionSummary,
} from '../game/types';

interface Props {
  summary: SessionSummary;
  developer: DeveloperState;
  executive: ExecutiveState;
  onPolicy: (p: ExecutivePolicy) => void;
  onCriteria: (c: EvaluationCriteria) => void;
  onContinue: () => void;
}

type Step = 'report' | 'policy' | 'criteria' | 'outcome';

export function ExecutiveScene({ summary, developer, executive, onPolicy, onCriteria, onContinue }: Props) {
  const [step, setStep] = useState<Step>('report');
  const [policy, setPolicy] = useState<ExecutivePolicy | null>(executive.policy);
  const [criteria, setCriteria] = useState<EvaluationCriteria | null>(executive.criteria);
  if (!developer.design || !developer.communication) return null;
  const report = quarterlyReport(developer.design, developer.communication, classifySession(summary));

  const go = (s: Step) => {
    setStep(s);
    requestAnimationFrame(() => document.getElementById('exec-step-heading')?.focus());
  };

  return (
    <section className="report-scene" aria-labelledby="exec-title">
      <header className="act-header act-header--report">
        <p className="eyebrow">Act III · The Executive</p>
        <h1 id="exec-title" className="act-header__title" tabIndex={-1} data-scene-heading>
          Quarterly business review
        </h1>
        <p className="act-header__lede">
          You are Loop’s Chief Product Officer. You answer to a board and to investors, and you are responsible for
          412 jobs, a product millions rely on, and the people who use it. The report in front of you includes the work
          you just did as a developer, seen from up here.
        </p>
      </header>

      {step === 'report' && (
        <div className="report">
          <div className="report__masthead">
            <p className="report__company">Loop, Inc.</p>
            <h2 id="exec-step-heading" className="report__title" tabIndex={-1}>
              Q3 Product & Business Report
            </h2>
          </div>

          <dl className="report__context">
            {report.context.map((c) => (
              <div key={c.label}>
                <dt>{c.label}</dt>
                <dd>{c.value}</dd>
              </div>
            ))}
          </dl>

          <p className="report__shipped">
            <span className="report__label">Discovery team shipped</span> {DESIGN_LABEL[developer.design]}
          </p>

          <div className="metric-grid metric-grid--report">
            {report.metrics.map((m) => (
              <MetricCard key={m.label} label={m.label} value={m.value} note={m.detail} unavailable={!m.available} variant="report" />
            ))}
            <MetricCard label="Employee concerns" value={report.employeeConcerns} variant="report" unavailable={developer.communication === 'silent'} note={developer.communication === 'silent' ? 'No issues were raised through any channel' : COMMUNICATION_LABEL[developer.communication]} />
          </div>

          <div className="report__revenue">
            <h3 className="report__h3">Advertising revenue projection</h3>
            <dl className="report__rev-grid">
              <div>
                <dt>Next quarter</dt>
                <dd>{report.shortTermRevenue}</dd>
              </div>
              <div>
                <dt>Twelve months</dt>
                <dd>{report.longTermRevenue}</dd>
              </div>
            </dl>
            <p className="report__caveat">
              Long-range projections carry wide uncertainty. Trust, churn, and competitor behavior can move them in either
              direction.
            </p>
          </div>

          {report.ethicsFlag && (
            <ConsequencePanel title="Flagged by Responsible Product" tone="caution" eyebrow="Requires response">
              <p>{report.ethicsFlag}</p>
            </ConsequencePanel>
          )}

          {report.memo ? (
            <article className="memo">
              <p className="memo__meta">
                Internal memo · From: {report.memo.from}
              </p>
              <h3 className="memo__subject">{report.memo.subject}</h3>
              {report.memo.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </article>
          ) : (
            <ConsequencePanel title="User experience" tone="note" eyebrow="From the teams">
              <p>No user-experience concerns were escalated this quarter.</p>
              <p className="muted">
                You do not know what the developer noticed, because they did not say. You only know what the dashboards
                count.
              </p>
            </ConsequencePanel>
          )}

          <div className="ws-actions">
            <button type="button" className="btn btn--primary" onClick={() => go('policy')}>
              Set next year’s product policy
            </button>
          </div>
        </div>
      )}

      {step === 'policy' && (
        <div className="report-decide">
          <h2 id="exec-step-heading" className="report__title" tabIndex={-1}>
            What should Loop optimize for?
          </h2>
          <p className="ws-p">
            A company that cannot pay its staff also fails people. Weigh investors, jobs, competitiveness, and users.
          </p>
          <fieldset className="decision-group">
            <legend className="visually-hidden">Product policy</legend>
            {POLICY_OPTIONS.map((o) => (
              <DecisionCard key={o.id} name="policy" option={o} selected={policy === o.id} onSelect={() => setPolicy(o.id)} />
            ))}
          </fieldset>
          <div className="ws-actions">
            <button type="button" className="btn btn--secondary" onClick={() => go('report')}>
              Back to the report
            </button>
            <button
              type="button"
              className="btn btn--primary"
              disabled={!policy}
              onClick={() => {
                if (!policy) return;
                onPolicy(policy);
                go('criteria');
              }}
            >
              {policy ? 'Adopt this policy' : 'Select a policy to continue'}
            </button>
          </div>
        </div>
      )}

      {step === 'criteria' && (
        <div className="report-decide">
          <h2 id="exec-step-heading" className="report__title" tabIndex={-1}>
            How will developers be evaluated?
          </h2>
          <p className="ws-p">
            Policy says what Loop values. Performance reviews decide what people actually build. You were on the other end
            of one of these a moment ago.
          </p>
          <fieldset className="decision-group">
            <legend className="visually-hidden">Evaluation criteria</legend>
            {CRITERIA_OPTIONS.map((o) => (
              <DecisionCard key={o.id} name="criteria" option={o} selected={criteria === o.id} onSelect={() => setCriteria(o.id)} />
            ))}
          </fieldset>
          <div className="ws-actions">
            <button type="button" className="btn btn--secondary" onClick={() => go('policy')}>
              Back to policy
            </button>
            <button
              type="button"
              className="btn btn--primary"
              disabled={!criteria}
              onClick={() => {
                if (!criteria) return;
                onCriteria(criteria);
                go('outcome');
              }}
            >
              {criteria ? 'Set evaluation criteria' : 'Select criteria to continue'}
            </button>
          </div>
        </div>
      )}

      {step === 'outcome' && executive.policy && executive.criteria && (
        <ExecOutcome policy={executive.policy} criteria={executive.criteria} onContinue={onContinue} />
      )}
    </section>
  );
}

function ExecOutcome({
  policy,
  criteria,
  onContinue,
}: {
  policy: ExecutivePolicy;
  criteria: EvaluationCriteria;
  onContinue: () => void;
}) {
  const o = executiveOutcome(policy, criteria);
  return (
    <div className="report-decide">
      <h2 id="exec-step-heading" className="report__title" tabIndex={-1}>
        The board meeting, in brief
      </h2>
      <dl className="outcome-grid">
        <div>
          <dt>Investors</dt>
          <dd>{o.investors}</dd>
        </div>
        <div>
          <dt>Employees</dt>
          <dd>{o.employees}</dd>
        </div>
        <div>
          <dt>Developers</dt>
          <dd>{o.developerIncentive}</dd>
        </div>
        <div>
          <dt>Users</dt>
          <dd>{o.users}</dd>
        </div>
      </dl>
      <div className="transition-note transition-note--inline">
        <p>Now watch your decision travel down through the company.</p>
        <AdvanceButton onClick={onContinue}>Put the policy into effect</AdvanceButton>
      </div>
    </div>
  );
}
