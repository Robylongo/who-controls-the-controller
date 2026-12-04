import { AdvanceButton } from '../components/AdvanceButton';
import { experienceLines, platformRecordLines } from '../game/consequences';
import type { SessionSummary } from '../game/types';

interface Props {
  summary: SessionSummary;
  onContinue: () => void;
}

export function Act1Debrief({ summary, onContinue }: Props) {
  return (
    <section className="debrief" aria-labelledby="debrief-title">
      <header className="act-header">
        <p className="eyebrow">End of Act I</p>
        <h1 id="debrief-title" className="act-header__title" tabIndex={-1} data-scene-heading>
          One evening, two descriptions
        </h1>
        <p className="act-header__lede">
          You know what tonight was like. Loop knows something else. Both accounts are accurate. They are measuring
          different things.
        </p>
      </header>

      <div className="debrief__cols">
        <div className="debrief__col debrief__col--you">
          <h2 className="debrief__h">Your experience</h2>
          <ul className="debrief__list">
            {experienceLines(summary).map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          {summary.discoveries.length > 0 && (
            <div className="debrief__discoveries">
              <h3 className="debrief__h3">Things you learned along the way</h3>
              <ul>
                {summary.discoveries.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="debrief__divider" aria-hidden="true">
          <span>≠</span>
        </div>
        <div className="debrief__col debrief__col--loop">
          <h2 className="debrief__h">
            <span className="loop-logo loop-logo--inline" aria-hidden="true">
              <span className="loop-logo__ring" />
            </span>
            What Loop recorded
          </h2>
          <ul className="debrief__list debrief__list--mono">
            {platformRecordLines(summary).map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
          <p className="debrief__aside">
            Loop never saw your assignment. It saw minutes, clicks, and where they came from.
          </p>
        </div>
      </div>

      <div className="transition-note">
        <p>
          Now step to the other side of the screen. You are a software developer at Loop, and this session is about to
          land on your dashboard.
        </p>
        <AdvanceButton onClick={onContinue}>Continue to Act II: The Developer</AdvanceButton>
      </div>
    </section>
  );
}
