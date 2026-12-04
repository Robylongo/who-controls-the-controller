interface Props {
  label: string;
  value: string;
  note?: string;
  trend?: 'up' | 'down' | 'flat';
  unavailable?: boolean;
  variant?: 'workspace' | 'report';
}

const TREND_TEXT = { up: '▲ rising', down: '▼ falling', flat: '— flat' } as const;

export function MetricCard({ label, value, note, trend, unavailable, variant = 'workspace' }: Props) {
  return (
    <div className={`metric metric--${variant}${unavailable ? ' metric--unavailable' : ''}`}>
      <p className="metric__label">{label}</p>
      <p className="metric__value">{value}</p>
      {trend && !unavailable && <p className={`metric__trend metric__trend--${trend}`}>{TREND_TEXT[trend]}</p>}
      {note && <p className="metric__note">{note}</p>}
    </div>
  );
}
