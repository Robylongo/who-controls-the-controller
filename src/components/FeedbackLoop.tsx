import { useId, useState } from 'react';
import type { LoopStage } from '../game/consequences';

interface Props {
  stages: LoopStage[];
}

const R = 72;
const C = 100;

function polar(deg: number, r = R) {
  const rad = (deg * Math.PI) / 180;
  return { x: C + r * Math.cos(rad), y: C + r * Math.sin(rad) };
}

function arc(fromDeg: number, toDeg: number) {
  const a = polar(fromDeg);
  const b = polar(toDeg);
  return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} A ${R} ${R} 0 0 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
}

/**
 * The closing feedback loop: user behavior -> platform metrics ->
 * executive priorities -> developer incentives -> interface design -> ...
 * Each node is a button that reveals the player's own contribution.
 */
export function FeedbackLoop({ stages }: Props) {
  const [active, setActive] = useState(0);
  const markerId = useId().replace(/:/g, '');
  const detailId = useId();
  const n = stages.length;
  const angle = (i: number) => -90 + (360 / n) * i;

  return (
    <div className="floop">
      <div className="floop__figure">
        <svg viewBox="0 0 200 200" className="floop__svg" aria-hidden="true">
          <defs>
            <marker id={markerId} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" className="floop__arrowhead" />
            </marker>
          </defs>
          <circle cx={C} cy={C} r={R} className="floop__track" />
          {stages.map((_, i) => (
            <path
              key={i}
              d={arc(angle(i) + 15, angle(i + 1) - 15)}
              className={`floop__arc${i === active ? ' floop__arc--active' : ''}`}
              markerEnd={`url(#${markerId})`}
            />
          ))}
          <g className="floop__pulse">
            <circle cx={C} cy={C - R} r="2.6" />
          </g>
        </svg>
        {stages.map((s, i) => {
          const p = polar(angle(i), R);
          return (
            <button
              key={s.id}
              type="button"
              className={`floop__node${i === active ? ' floop__node--active' : ''}`}
              style={{ left: `${(p.x / 200) * 100}%`, top: `${(p.y / 200) * 100}%` }}
              aria-pressed={i === active}
              aria-controls={detailId}
              onClick={() => setActive(i)}
            >
              <span className="floop__num" aria-hidden="true">
                {i + 1}
              </span>
              {s.title}
            </button>
          );
        })}
        <p className="floop__center" aria-hidden="true">
          and back
          <br />
          again
        </p>
      </div>
      <div id={detailId} className="floop__detail" aria-live="polite">
        <p className="floop__detail-eyebrow">
          Stage {active + 1} of {n} · Your contribution
        </p>
        <h3 className="floop__detail-title">{stages[active].title}</h3>
        <p className="floop__detail-text">{stages[active].contribution}</p>
        <div className="floop__detail-nav">
          <button type="button" className="btn btn--quiet" onClick={() => setActive((active - 1 + n) % n)}>
            ← Previous stage
          </button>
          <button type="button" className="btn btn--quiet" onClick={() => setActive((active + 1) % n)}>
            Next stage →
          </button>
        </div>
      </div>
    </div>
  );
}
