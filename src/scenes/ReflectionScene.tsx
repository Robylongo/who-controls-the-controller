import { FeedbackLoop } from '../components/FeedbackLoop';
import { compareSessions, interpret, loopStages } from '../game/consequences';
import { wasOverridden } from '../game/platformConfig';
import { COMMUNICATION_LABEL, CRITERIA_LABEL, DESIGN_LABEL, POLICY_LABEL } from '../game/scenarios';
import type { GameState } from '../game/types';

interface Props {
  state: GameState;
  onReplay: () => void;
  onDifferentPath: () => void;
  onPhilosophy: () => void;
}

export function ReflectionScene({ state, onReplay, onDifferentPath, onPhilosophy }: Props) {
  const { act1Summary: a, act4Summary: b, act4Config: config, developer, executive } = state;
  if (!a || !b || !config || !developer.design || !developer.communication || !executive.policy || !executive.criteria) {
    return null;
  }
  const rows = compareSessions(a, b);
  const stages = loopStages(a, developer.design, developer.communication, executive.policy, executive.criteria, config, b);
  const reading = interpret(developer.design, developer.communication, executive.policy, executive.criteria, config, a, b);

  return (
    <article className="reflection" aria-labelledby="reflection-title">
      <header className="reflection__head">
        <p className="eyebrow">Reflection</p>
        <h1 id="reflection-title" className="reflection__title" tabIndex={-1} data-scene-heading>
          Two evenings, one platform
        </h1>
        <p className="reflection__lede">
          The same student, the same twenty minutes. Between the two evenings, you sat in the developer’s chair and the
          executive’s. Here is what changed, and what did not.
        </p>
      </header>

      <section className="reflection__section" aria-labelledby="compare-h">
        <h2 id="compare-h" className="reflection__h2">
          Side by side
        </h2>
        <div className="table-wrap">
          <table className="compare">
            <thead>
              <tr>
                <th scope="col">
                  <span className="visually-hidden">Measure</span>
                </th>
                <th scope="col">First evening · Loop 4.8</th>
                <th scope="col">Second evening · {config.buildName}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label}>
                  <th scope="row">{r.label}</th>
                  <td data-label="First evening">{r.first}</td>
                  <td data-label="Second evening">{r.second}</td>
                </tr>
              ))}
              <tr>
                <th scope="row">Available controls</th>
                <td data-label="First evening">
                  <ul className="controls-list">
                    {a.controls.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </td>
                <td data-label="Second evening">
                  <ul className="controls-list">
                    {b.controls.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="reflection__section" aria-labelledby="decisions-h">
        <h2 id="decisions-h" className="reflection__h2">
          The decisions behind the second evening
        </h2>
        <dl className="decisions">
          <div>
            <dt>As a developer, you built</dt>
            <dd>{DESIGN_LABEL[developer.design]}</dd>
          </div>
          <div>
            <dt>…and you</dt>
            <dd>{COMMUNICATION_LABEL[developer.communication]}</dd>
          </div>
          <div>
            <dt>Your review</dt>
            <dd>{developer.review?.rating}</dd>
          </div>
          <div>
            <dt>As an executive, you chose to</dt>
            <dd>{POLICY_LABEL[executive.policy]}</dd>
          </div>
          <div>
            <dt>…and evaluated developers on</dt>
            <dd>{CRITERIA_LABEL[executive.criteria]}</dd>
          </div>
          <div>
            <dt>Did the executive override the developer?</dt>
            <dd>{wasOverridden(config) ? 'Yes. You overrode yourself.' : 'No'}</dd>
          </div>
        </dl>
      </section>

      <section className="reflection__section" aria-labelledby="loop-h">
        <h2 id="loop-h" className="reflection__h2">
          The loop you were part of
        </h2>
        <p className="reflection__p">
          Nobody in this loop holds all the strings. Select each stage to see what you contributed to it.
        </p>
        <FeedbackLoop stages={stages} />
      </section>

      <section className="reflection__section reading" aria-labelledby="reading-h">
        <h2 id="reading-h" className="reflection__h2">
          One reading of your path
        </h2>
        <p className="reading__headline">{reading.headline}</p>
        {reading.body.map((p) => (
          <p key={p} className="reflection__p">
            {p}
          </p>
        ))}
      </section>

      <section className="closing" aria-label="Closing">
        <blockquote className="closing__quote">
          Responsibility does not disappear when control is limited. But the ability to change the conditions under which
          others make decisions is itself a form of responsibility.
        </blockquote>
        <p className="closing__question">
          If we expect people to act responsibly, who is responsible for creating the conditions that allow them to do so?
        </p>
      </section>

      <nav className="end-actions" aria-label="What next">
        <button type="button" className="btn btn--primary" onClick={onReplay}>
          Replay from the beginning
        </button>
        <button type="button" className="btn btn--secondary" onClick={onDifferentPath}>
          Explore a different decision path
        </button>
        <button type="button" className="btn btn--secondary" onClick={onPhilosophy}>
          View the philosophical background
        </button>
      </nav>
      <p className="end-actions__hint">
        “Explore a different decision path” keeps your first evening and returns you to the developer’s desk.
      </p>
    </article>
  );
}
