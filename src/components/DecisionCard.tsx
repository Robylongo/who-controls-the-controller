import { useId, useState } from 'react';
import type { StrategyOption } from '../game/scenarios';

interface Props<T extends string> {
  option: StrategyOption<T>;
  selected: boolean;
  onSelect: () => void;
  disabled?: boolean;
  name: string;
}

/**
 * A selectable decision, implemented as a radio input so arrow keys,
 * Tab, and Space behave as expected. "Inspect" reveals the competing
 * considerations before the player commits.
 */
export function DecisionCard<T extends string>({ option, selected, onSelect, disabled, name }: Props<T>) {
  const [inspecting, setInspecting] = useState(false);
  const detailsId = useId();
  const inputId = useId();
  return (
    <div className={`decision${selected ? ' decision--selected' : ''}`}>
      <div className="decision__head">
        <input
          id={inputId}
          className="decision__radio"
          type="radio"
          name={name}
          checked={selected}
          disabled={disabled}
          onChange={onSelect}
        />
        <label htmlFor={inputId} className="decision__label">
          <span className="decision__letter" aria-hidden="true">
            {option.letter}
          </span>
          <span className="decision__titles">
            <span className="decision__title">{option.title}</span>
            <span className="decision__summary">{option.summary}</span>
          </span>
          <span className="decision__check" aria-hidden="true">
            {selected ? 'Selected' : 'Select'}
          </span>
        </label>
      </div>
      <button
        type="button"
        className="decision__inspect"
        aria-expanded={inspecting}
        aria-controls={detailsId}
        onClick={() => setInspecting(!inspecting)}
      >
        {inspecting ? 'Hide considerations' : 'Inspect considerations'}
      </button>
      {inspecting && (
        <div id={detailsId} className="decision__details">
          <div className="decision__cols">
            <div>
              <h4 className="decision__h">Benefits</h4>
              <ul className="decision__list decision__list--plus">
                {option.benefits.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="decision__h">Drawbacks</h4>
              <ul className="decision__list decision__list--minus">
                {option.drawbacks.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          </div>
          <dl className="decision__considerations">
            {option.considerations.map((c) => (
              <div key={c.label}>
                <dt>{c.label}</dt>
                <dd>{c.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}
