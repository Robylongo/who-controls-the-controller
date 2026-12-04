Creative expression component of Technomoral Essay

# Who Controls the Controller?

*Everyone has choices. Nobody chooses all the conditions under which they make them.*

A short (4–7 minute) interactive narrative, built as the creative component of an ethics of computing essay. The player experiences a fictional video platform, **Loop**, from three positions of power: a student, a software developer, and an executive. Then they return to the student's chair to live with the platform their own decisions produced.

## Philosophical purpose

The essay argues that we expect individuals to exercise responsibility while designing technologies that can diminish their ability to do so, so responsibility must be shared between users and computing professionals. The game extends that argument: developers also operate within environments they did not design (managers, metrics, performance reviews, the need to keep a job), and executives answer to investors, competitors, and employees.

The player should come away understanding that:

- Having choices does not necessarily mean having meaningful autonomy.
- Developers bear responsibility because their designs shape the conditions of user choice.
- Developers are themselves shaped by institutional incentives.
- Responsibility is shared, but not equally distributed.
- Changing institutional objectives changes the conditions under which responsible behavior becomes possible.

The game deliberately shows **no autonomy score**. Reducing autonomy to a number would reproduce the value capture problem the essay discusses. Players see concrete outcomes instead.

## Running it

Requires Node.js 20 or newer.

```bash
npm install      # install dependencies
npm run dev      # local development server (http://localhost:5173)
npm run build    # type-check and produce a static build in dist/
npm run preview  # serve the production build locally
npm test         # run the test suite
npm run lint     # lint
```

## Deploying

`npm run build` produces a fully static site in `dist/`. Asset paths are relative (`base: './'` in `vite.config.ts`), so it works at a domain root or under a sub-path.

- **GitHub Pages:** push to a GitHub repository, then under *Settings → Pages* set *Source* to **GitHub Actions**. The included workflow (`.github/workflows/deploy.yml`) tests, builds, and publishes on every push to `main`.
- **Netlify:** build command `npm run build`, publish directory `dist`. Or drag `dist/` onto Netlify Drop.
- **Vercel:** import the repository. Vercel detects Vite automatically (build `npm run build`, output `dist`).

There is no backend, no analytics, no cookies, and no network requests after the page loads. Nothing the player does leaves the browser.

## How the game works

| Act | Role | What happens |
| --- | --- | --- |
| Intro | — | Title, a puppet-controller figure that nobody holds, and a Begin button. |
| I | Student | A simulated Loop session with a 20-minute fictional budget. The player watches, searches, toggles autoplay, follows recommendations, or leaves. Afterward, "Your experience" is set beside "What Loop recorded." |
| II | Developer | A dashboard built from the player's Act I session, framed by a manager who reads it as success or as a retention problem. The player picks a design strategy (engagement-first, user-directed, negotiated) and a communication strategy (stay silent, present evidence, propose new metrics, escalate to ethics), then receives a performance review. |
| III | Executive | A quarterly report showing the developer's choices, with gaps where the developer stayed silent. The player sets a product policy and decides how developers are evaluated. A short sequence shows the policy turning into requirements, engineering decisions, and interface changes. |
| IV | Student again | The same kind of evening on the rebuilt Loop. The interface itself is different: autoplay defaults and placement, goal prompts, stopping points, reminders, explanations, exit friction, shelf density, and ranking. |
| Reflection | — | A side-by-side comparison of both evenings, the decisions in between, an interactive feedback loop showing the player's contribution at each stage, a contextual interpretation, and the closing question. |
| Background | — | How the game connects to Williams, Reiman, Nguyen, and McKeever, and what is fictional. |

### How decisions carry forward

- **Act I → Act II.** The session is classified as `deep` (long or exploratory), `brief` (short and on-task), or `mixed`. That classification sets the manager's interpretation, the dashboard's figures, and the developer's starting pressure. The same behavior is read differently depending on what the observer is trying to achieve.
- **Act II → Act III.** The design strategy sets the report's projections. The communication strategy decides what the executive can see: silence means "Not measured" and "No survey run"; evidence attaches a memo; metrics adds a task-completion pilot; escalation adds a formal flag, a memo, and trust data. Design matters too: a user-directed build asks users for their goal, which makes task completion measurable on its own.
- **Acts II + III → Act IV.** `composeAct4Config` in `src/game/platformConfig.ts` builds the platform in layers:
  1. **Developer design:** the starting build.
  2. **Executive policy:** may override the build. Overrides are recorded and shown to the player in strikethrough.
  3. **Evaluation criteria:** how future work gets tuned (ranking, shelf density, search interleaving, exit friction).
  4. **Developer communication:** for example, an ethics escalation under a non-engagement policy mandates recommendation explanations.

  Every feature records where it came from, so Act IV opens with release notes tagged *Your design*, *Executive policy*, or *Evaluation incentives*. The 108 decision combinations yield more than 15 distinct interfaces (a test asserts this).

- **Agency is preserved both ways.** Under the most distracting build, a player can still turn off autoplay and leave (it takes an extra step). Under the most supportive build, a player can ignore the goal check-in and watch videos about octopuses all night. Tests cover both cases.

### Architecture

```
src/
  App.tsx                 scene switch, wires reducer to scenes
  components/             reusable UI: Layout, ProgressIndicator, DecisionCard,
                          ConsequencePanel, MetricCard, FeedbackLoop, VideoCard,
                          Thumbnail (generated SVG), ConfirmDialog, AdvanceButton
  scenes/                 Introduction, UserSession (used for Acts I and IV),
                          Act1Debrief, DeveloperScene, ExecutiveScene,
                          CascadeScene, ReflectionScene, PhilosophyScene
  game/
    types.ts              all state and action types
    scenarios.ts          narrative content: videos, assignments, option text
    session.ts            pure user-session simulation (fictional clock)
    platformConfig.ts     baseline + layered Act IV composition
    consequences.ts       dashboards, reviews, reports, cascade, interpretation
    reducer.ts            central game reducer
    initialState.ts
  styles/                 global.css (tokens, shell), components.css
  tests/                  logic, configuration, and UI/keyboard tests
```

Game state lives in one reducer (`useReducer`). Every scene transition names the scene it is leaving, and the reducer ignores stale transitions, so double clicks cannot skip a scene. Advance buttons also disable themselves after one activation.

## Modifying scenarios and logic

- **Text, videos, and options:** edit `src/game/scenarios.ts`. Each video has a `relevance`, an `understanding` contribution, a `takeaway` (shown after watching, because exploration can be worthwhile), and a `why` (shown when recommendations explain themselves).
- **Session rules** (time budget, grace period, overtime cap, reminder time): `SESSION_RULES` in `scenarios.ts`.
- **How Act IV is built:** the layer functions in `src/game/platformConfig.ts`. Add a field to `PlatformConfig` in `types.ts`, set it in a layer with a `notes.push(...)` so its origin is shown, and read it in `scenes/UserSession.tsx`.
- **Manager messages, reviews, report figures, and the closing interpretation:** `src/game/consequences.ts`.
- Run `npm test` after any change. The tests check the relationships the argument depends on, not specific wording.

## Accessibility and readability

- Everything works with the keyboard. Decisions are native radio inputs; every action is a native `<button>`. Focus moves to each new scene's heading. The restart dialog traps focus and closes on Escape.
- All foreground and background colors are set explicitly, and the page declares `color-scheme: light only`, so OS dark mode cannot produce dark-on-dark text. Disabled buttons keep readable contrast (about 6:1).
- Text colors were chosen to meet WCAG AA against their backgrounds. Consequences are never shown by color alone; they also use text, icons, or strikethrough.
- `prefers-reduced-motion` disables the animations. Nothing plays audio, and no real timer ever runs.
- Layouts reflow down to 320px wide with no horizontal scrolling. During development this was checked by driving the production build in headless Chrome at 320, 375, and 1280px, in light and dark OS modes.
