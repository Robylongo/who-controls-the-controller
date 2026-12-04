import { useId, useState } from 'react';
import type { Video } from '../game/types';
import { Thumbnail } from './Thumbnail';

interface Props {
  video: Video;
  onWatch: () => void;
  /** Show a "Why this?" disclosure. */
  explain?: boolean;
  onExplain?: () => void;
  layout?: 'row' | 'tile' | 'feature';
  /** Small label above the title, e.g. "People also watch". */
  eyebrow?: string;
  actionLabel?: string;
  disabled?: boolean;
}

export function VideoCard({ video, onWatch, explain, onExplain, layout = 'row', eyebrow, actionLabel = 'Watch', disabled }: Props) {
  const [open, setOpen] = useState(false);
  const whyId = useId();
  return (
    <article className={`vcard vcard--${layout}`}>
      <Thumbnail hue={video.hue} shape={video.shape} minutes={video.minutes} />
      <div className="vcard__body">
        {eyebrow && <p className="vcard__eyebrow">{eyebrow}</p>}
        <h3 className="vcard__title">{video.title}</h3>
        <p className="vcard__meta">
          {video.channel} · {video.minutes} min
        </p>
        {layout !== 'row' && <p className="vcard__hook">{video.hook}</p>}
        <div className="vcard__actions">
          <button
            type="button"
            className="loop-btn loop-btn--play"
            onClick={onWatch}
            disabled={disabled}
            aria-label={`${actionLabel}: ${video.title} (${video.minutes} minutes)`}
          >
            <span aria-hidden="true">▶</span> {actionLabel}
          </button>
          {explain && (
            <button
              type="button"
              className="loop-btn loop-btn--text"
              aria-expanded={open}
              aria-controls={whyId}
              onClick={() => {
                if (!open) onExplain?.();
                setOpen(!open);
              }}
            >
              Why this?
            </button>
          )}
        </div>
        {explain && open && (
          <p id={whyId} className="vcard__why">
            {video.why}
          </p>
        )}
      </div>
    </article>
  );
}
