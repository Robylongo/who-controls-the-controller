interface Props {
  onBack: () => void;
  backLabel: string;
}

const SECTIONS = [
  {
    name: 'James Williams',
    theme: 'Attention and autonomy',
    body: 'Williams argues that computing technologies can interfere not only with what we pay attention to in the moment, but with our longer-term goals and with the reflective capacities we need to form those goals in the first place.',
    inGame:
      'Autoplay, “up next,” and recommendation shelves act on immediate attention. The assignment stands in for a longer-term goal. The second Loop can either support or crowd out your ability to notice that you have drifted.',
  },
  {
    name: 'Jeffrey Reiman',
    theme: 'Privacy and freedom',
    body: 'Reiman connects privacy to freedom: being observed, and the information asymmetries that observation creates, can shape behavior without directly removing any options.',
    inGame:
      'Loop records your sessions in detail, and that record becomes the basis for decisions about you that you never see. In Act II, you know more about session #4471 than anyone at the company, only because you happened to be that user.',
  },
  {
    name: 'C. Thi Nguyen',
    theme: 'Value capture',
    body: 'Nguyen describes value capture: rich, subtle values get replaced by simplified, quantified proxies, which then come to govern what we and our institutions pursue.',
    inGame:
      'Session duration stands in for “the user found this valuable.” The debrief after Act I shows the gap directly. The game also refuses to show you an autonomy score, for the same reason.',
  },
  {
    name: 'Natasha McKeever',
    theme: 'Computerization and human values',
    body: 'McKeever examines how computerizing an activity can change the nature of the activity itself, not just make it more efficient.',
    inGame:
      'You open Loop to learn something. Depending on how it is built, the evening can quietly reorganize itself around the platform’s goals instead of the one you arrived with.',
  },
];

export function PhilosophyScene({ onBack, backLabel }: Props) {
  return (
    <article className="philosophy" aria-labelledby="phil-title">
      <header className="reflection__head">
        <p className="eyebrow">Background</p>
        <h1 id="phil-title" className="reflection__title" tabIndex={-1} data-scene-heading>
          The ideas behind the game
        </h1>
        <p className="reflection__lede">
          This game accompanies an essay arguing that we expect individuals to exercise responsibility while designing
          technologies that can diminish their ability to do so, and that responsibility must therefore be shared between
          users and computing professionals. It draws on four thinkers from the course. The summaries below are brief
          paraphrases of their themes, not quotations.
        </p>
      </header>

      <div className="philosophy__grid">
        {SECTIONS.map((s) => (
          <section key={s.name} className="phil-card" aria-labelledby={`phil-${s.name}`}>
            <p className="phil-card__theme">{s.theme}</p>
            <h2 id={`phil-${s.name}`} className="phil-card__name">
              {s.name}
            </h2>
            <p>{s.body}</p>
            <p className="phil-card__ingame">
              <span className="phil-card__label">In the game</span>
              {s.inGame}
            </p>
          </section>
        ))}
      </div>

      <section className="reflection__section" aria-labelledby="extension-h">
        <h2 id="extension-h" className="reflection__h2">
          The extension: developers are users of institutions
        </h2>
        <p className="reflection__p">
          The essay’s central tension applies to developers as well. Just as users make choices inside technological
          environments they did not design, developers make choices inside institutional environments they did not design:
          managers, performance reviews, metrics, and the need to keep a job. The executive, in turn, answers to investors,
          competitors, and employees.
        </p>
        <p className="reflection__p">
          None of this removes anyone’s responsibility. It changes its shape. People with more power over the conditions
          of others’ choices carry a larger share of responsibility for those conditions.
        </p>
      </section>

      <div className="end-actions">
        <button type="button" className="btn btn--primary" onClick={onBack}>
          {backLabel}
        </button>
      </div>
    </article>
  );
}
