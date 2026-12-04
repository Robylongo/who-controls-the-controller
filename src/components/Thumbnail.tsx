import type { ThumbShape } from '../game/types';

interface Props {
  hue: number;
  shape: ThumbShape;
  minutes?: number;
  playing?: boolean;
}

/** A generated, abstract video thumbnail. No images, no real footage. */
export function Thumbnail({ hue, shape, minutes, playing }: Props) {
  const bg = `hsl(${hue} 32% 90%)`;
  const mid = `hsl(${hue} 30% 72%)`;
  const fg = `hsl(${hue} 42% 32%)`;
  return (
    <div className={`thumb${playing ? ' thumb--playing' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" className="thumb__svg">
        <rect width="160" height="90" fill={bg} />
        {shape === 'orbit' && (
          <g fill="none" stroke={fg} strokeWidth="2">
            <circle cx="80" cy="45" r="10" fill={fg} />
            <ellipse cx="80" cy="45" rx="46" ry="18" stroke={mid} />
            <ellipse cx="80" cy="45" rx="30" ry="30" />
            <circle cx="126" cy="45" r="4" fill={fg} />
          </g>
        )}
        {shape === 'wave' && (
          <g fill="none" strokeWidth="3">
            <path d="M0 50 Q20 30 40 50 T80 50 T120 50 T160 50" stroke={fg} />
            <path d="M0 62 Q20 42 40 62 T80 62 T120 62 T160 62" stroke={mid} />
          </g>
        )}
        {shape === 'grid' && (
          <g>
            {Array.from({ length: 5 }).map((_, r) =>
              Array.from({ length: 9 }).map((__, c) => (
                <rect
                  key={`${r}-${c}`}
                  x={10 + c * 16}
                  y={8 + r * 16}
                  width="10"
                  height="10"
                  fill={(r * 9 + c) % 7 === 0 || (r === 2 && c > 2 && c < 6) ? fg : mid}
                  opacity={(r * 9 + c) % 7 === 0 || (r === 2 && c > 2 && c < 6) ? 1 : 0.6}
                />
              )),
            )}
          </g>
        )}
        {shape === 'stack' && (
          <g>
            {[0, 1, 2, 3].map((i) => (
              <rect key={i} x={40 + i * 8} y={18 + i * 14} width={80 - i * 16} height="11" rx="2" fill={i === 3 ? fg : mid} />
            ))}
          </g>
        )}
        {shape === 'bars' && (
          <g fill={fg}>
            {[30, 52, 22, 64, 40, 58].map((h, i) => (
              <rect key={i} x={24 + i * 20} y={78 - h} width="12" height={h} opacity={i === 3 ? 1 : 0.55} />
            ))}
          </g>
        )}
        {shape === 'spiral' && (
          <path
            d="M80 45 m0 -4 a4 4 0 1 1 -4 4 a8 8 0 1 1 8 8 a14 14 0 1 1 -14 -14 a22 22 0 1 1 22 22 a30 30 0 1 1 -30 -30"
            fill="none"
            stroke={fg}
            strokeWidth="2.5"
          />
        )}
        {shape === 'tree' && (
          <g stroke={fg} strokeWidth="2" fill={fg}>
            <line x1="80" y1="18" x2="50" y2="45" />
            <line x1="80" y1="18" x2="110" y2="45" />
            <line x1="50" y1="45" x2="36" y2="72" />
            <line x1="50" y1="45" x2="64" y2="72" />
            <line x1="110" y1="45" x2="96" y2="72" />
            <line x1="110" y1="45" x2="124" y2="72" />
            {[
              [80, 18],
              [50, 45],
              [110, 45],
              [36, 72],
              [64, 72],
              [96, 72],
              [124, 72],
            ].map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="5" />
            ))}
          </g>
        )}
        {shape === 'dots' && (
          <g>
            {Array.from({ length: 24 }).map((_, i) => (
              <circle key={i} cx={20 + (i % 8) * 17} cy={20 + Math.floor(i / 8) * 25} r={i % 5 === 0 ? 7 : 4} fill={i % 5 === 0 ? fg : mid} />
            ))}
          </g>
        )}
      </svg>
      {minutes !== undefined && <span className="thumb__duration">{minutes}:00</span>}
    </div>
  );
}
