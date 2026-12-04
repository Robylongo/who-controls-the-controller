import { AdvanceButton } from '../components/AdvanceButton';
import { IntroFigure } from '../components/IntroFigure';

interface Props {
  onBegin: () => void;
}

export function Introduction({ onBegin }: Props) {
  return (
    <section className="intro" aria-labelledby="intro-title">
      <div className="intro__text">
        <p className="eyebrow">An interactive essay in four acts</p>
        <h1 id="intro-title" className="intro__title" tabIndex={-1} data-scene-heading>
          Who Controls the Controller?
        </h1>
        <p className="intro__subtitle">
          Everyone has choices. Nobody chooses all the conditions under which they make them.
        </p>
        <p className="intro__lede">
          You will experience the same technology from three different positions of power. In each position, you will
          face different responsibilities, incentives, and constraints. Your decisions will shape the environment you
          encounter next.
        </p>
        <AdvanceButton onClick={onBegin} className="btn--large intro__begin">
          Begin
        </AdvanceButton>
        <ul className="intro__meta" aria-label="About this experience">
          <li>About five minutes</li>
          <li>No right answers</li>
          <li>Nothing leaves your browser</li>
        </ul>
      </div>
      <IntroFigure />
    </section>
  );
}
