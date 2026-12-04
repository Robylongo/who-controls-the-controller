/**
 * Title-screen figure: three positions on a feedback loop, each hanging
 * from strings tied to a puppet controller that nobody is holding.
 */
export function IntroFigure() {
  const nodes = [
    { label: 'Company', x: 66, y: 146 },
    { label: 'Developer', x: 254, y: 146 },
    { label: 'User', x: 160, y: 280 },
  ];
  return (
    <figure className="intro-figure">
      <svg viewBox="0 0 320 330" role="img" aria-labelledby="intro-fig-title" className="intro-figure__svg">
        <title id="intro-fig-title">
          A user, a developer, and a company linked in a circle. Thin strings run from each of them up to a puppet
          controller that nobody holds.
        </title>
        <g className="intro-figure__controller">
          <line x1="110" y1="30" x2="210" y2="30" className="intro-figure__bar" />
          <line x1="160" y1="10" x2="160" y2="56" className="intro-figure__bar" />
          <circle cx="160" cy="30" r="3" className="intro-figure__knot" />
          <line x1="110" y1="30" x2="66" y2="132" className="intro-figure__string" />
          <line x1="210" y1="30" x2="254" y2="132" className="intro-figure__string" />
          <line x1="160" y1="56" x2="160" y2="266" className="intro-figure__string" />
        </g>
        <circle cx="160" cy="180" r="100" className="intro-figure__ring" />
        <circle cx="160" cy="180" r="100" className="intro-figure__flow" />
        {nodes.map((n) => (
          <g key={n.label}>
            <circle cx={n.x} cy={n.y} r="14" className="intro-figure__node" />
            <text x={n.x} y={n.y + 34} textAnchor="middle" className="intro-figure__label">
              {n.label}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  );
}
