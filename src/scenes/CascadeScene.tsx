import { AdvanceButton } from '../components/AdvanceButton';
import { cascade } from '../game/consequences';
import { wasOverridden } from '../game/platformConfig';
import { DESIGN_LABEL } from '../game/scenarios';
import type { DesignStrategy, EvaluationCriteria, ExecutivePolicy, PlatformConfig } from '../game/types';

interface Props {
  design: DesignStrategy;
  policy: ExecutivePolicy;
  criteria: EvaluationCriteria;
  config: PlatformConfig;
  onContinue: () => void;
}

/** Executive policy -> Product requirements -> Engineering decisions -> User interface. */
export function CascadeScene({ design, policy, criteria, config, onContinue }: Props) {
  const stages = cascade(policy, criteria, config);
  const overridden = config.notes.filter((n) => n.overridden);
  return (
    <section className="cascade" aria-labelledby="cascade-title">
      <header className="act-header act-header--report">
        <p className="eyebrow">End of Act III</p>
        <h1 id="cascade-title" className="act-header__title" tabIndex={-1} data-scene-heading>
          How a decision becomes an interface
        </h1>
      </header>

      <ol className="cascade__flow">
        {stages.map((s, i) => (
          <li key={s.title} className="cascade__stage" style={{ animationDelay: `${i * 220}ms` }}>
            <p className="cascade__n" aria-hidden="true">
              {i + 1}
            </p>
            <h2 className="cascade__title">{s.title}</h2>
            <ul className="cascade__items">
              {s.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
            {i < stages.length - 1 && (
              <span className="cascade__arrow" aria-hidden="true">
                →
              </span>
            )}
          </li>
        ))}
      </ol>

      {wasOverridden(config) ? (
        <div className="override">
          <h2 className="override__title">Your developer design was overridden</h2>
          <p>
            As a developer you built the {DESIGN_LABEL[design].toLowerCase()}. As an executive, your policy undid part of it:
          </p>
          <ul className="override__list">
            {overridden.map((n) => (
              <li key={n.text}>
                <s>{n.text}</s> <span className="tag tag--struck">Overridden</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="cascade__kept">
          Your developer design ({DESIGN_LABEL[design].toLowerCase()}) survived executive review, reshaped by the incentives
          you set.
        </p>
      )}

      <div className="transition-note">
        <p>Weeks pass. You are a student again, with another assignment and another twenty minutes.</p>
        <AdvanceButton onClick={onContinue}>Continue to Act IV: The User, Again</AdvanceButton>
      </div>
    </section>
  );
}
