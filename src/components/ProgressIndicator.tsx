interface Props {
  act: number;
}

const ACTS = [
  { n: 1, numeral: 'I', label: 'The User' },
  { n: 2, numeral: 'II', label: 'The Developer' },
  { n: 3, numeral: 'III', label: 'The Executive' },
  { n: 4, numeral: 'IV', label: 'The User, Again' },
];

/** Shows which of the four acts the player is in. Hidden on the intro screen. */
export function ProgressIndicator({ act }: Props) {
  if (act === 0) return null;
  const current = ACTS.find((a) => a.n === act);
  return (
    <nav className="progress" aria-label="Progress through the four acts">
      <ol className="progress__list">
        {ACTS.map((a) => {
          const state = a.n < act ? 'done' : a.n === act ? 'current' : 'upcoming';
          return (
            <li key={a.n} className={`progress__item progress__item--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
              <span className="progress__numeral" aria-hidden="true">
                {a.numeral}
              </span>
              <span className="progress__label">
                <span className="visually-hidden">
                  Act {a.numeral}
                  {state === 'done' ? ', completed: ' : state === 'current' ? ', current: ' : ': '}
                </span>
                {a.label}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="progress__compact" aria-hidden="true">
        {act <= 4 && current ? `Act ${current.numeral} · ${current.label}` : 'Reflection'}
      </p>
    </nav>
  );
}
