import type { ReactNode } from 'react';

interface Props {
  title: string;
  eyebrow?: string;
  children: ReactNode;
  tone?: 'neutral' | 'caution' | 'note';
}

/** A bordered panel for presenting the consequences of a decision. */
export function ConsequencePanel({ title, eyebrow, children, tone = 'neutral' }: Props) {
  return (
    <section className={`consequence consequence--${tone}`} aria-label={title}>
      {eyebrow && <p className="consequence__eyebrow">{eyebrow}</p>}
      <h3 className="consequence__title">{title}</h3>
      <div className="consequence__body">{children}</div>
    </section>
  );
}
