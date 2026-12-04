import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import App from '../App';

type User = ReturnType<typeof userEvent.setup>;
const btn = (name: RegExp | string) => screen.getAllByRole('button', { name })[0];
/** Scenes move focus to their heading on the next animation frame; let that settle first. */
const settle = () => new Promise((r) => requestAnimationFrame(() => r(null)));

/** Activate a button with the keyboard only: focus it, press Enter. */
async function press(user: User, name: RegExp | string) {
  await settle();
  const b = btn(name);
  b.focus();
  expect(b).toHaveFocus();
  await user.keyboard('{Enter}');
}

async function choose(user: User, label: RegExp) {
  await settle();
  const radio = screen.getByRole('radio', { name: label });
  radio.focus();
  await user.keyboard(' ');
  expect(radio).toBeChecked();
}

async function playTo(
  user: User,
  opts: { design: RegExp; comm: RegExp; policy: RegExp; criteria: RegExp; act1?: 'drift' | 'focus' },
) {
  await press(user, 'Begin');
  await press(user, /Watch: Bayes/);
  if (opts.act1 === 'focus') {
    await press(user, 'Stop this video');
  } else {
    await press(user, /Keep watching/);
  }
  await press(user, 'Close Loop and start writing');
  await press(user, /See how Loop saw/);
  await press(user, /Continue to Act II/);
  await press(user, 'Open the design brief');
  await choose(user, opts.design);
  await press(user, /^Commit:/);
  await choose(user, opts.comm);
  await press(user, /Ship it and wait/);
  await press(user, /Continue to Act III/);
  await press(user, /Set next year/);
  await choose(user, opts.policy);
  await press(user, 'Adopt this policy');
  await choose(user, opts.criteria);
  await press(user, 'Set evaluation criteria');
  await press(user, 'Put the policy into effect');
  await press(user, /Continue to Act IV/);
  await press(user, 'Open Loop');
}

const ENGAGEMENT = {
  design: /Engagement-first design/,
  comm: /Ship it without raising concerns/,
  policy: /Retain engagement-based objectives/,
  criteria: /^Engagement metrics/,
};
const USER_DIRECTED = {
  design: /User-directed design/,
  comm: /Propose alternative success metrics/,
  policy: /Redefine product success/,
  criteria: /User-centered outcomes/,
};

describe('UI playthrough', () => {
  it('can be completed start to finish using only the keyboard', async () => {
    const user = userEvent.setup();
    render(<App />);
    await playTo(user, ENGAGEMENT);
    // Engagement build: the autoplay toggle is hidden inside Settings.
    expect(screen.queryByRole('switch', { name: /Autoplay/ })).toBeNull();
    await press(user, 'Settings');
    expect(screen.getByRole('switch', { name: /Autoplay/ })).toHaveAttribute('aria-checked', 'true');
    await press(user, 'Close Loop');
    // Exit friction: one extra step.
    expect(screen.getByRole('heading', { name: 'Leaving already?' })).toBeInTheDocument();
    await press(user, 'Leave anyway');
    await press(user, 'Continue to the reflection');
    expect(screen.getByRole('heading', { name: 'Two evenings, one platform' })).toBeInTheDocument();
    expect(screen.getByText(/If we expect people to act responsibly/)).toBeInTheDocument();
    await press(user, 'View the philosophical background');
    expect(screen.getByRole('heading', { name: 'James Williams' })).toBeInTheDocument();
    await press(user, 'Back to the reflection');
    await press(user, 'Replay from the beginning');
    expect(screen.getByRole('button', { name: 'Begin' })).toBeInTheDocument();
  });

  it('a user-directed path produces a visibly different Act IV', async () => {
    const user = userEvent.setup();
    render(<App />);
    await playTo(user, { ...USER_DIRECTED, act1: 'focus' });
    expect(screen.getByRole('heading', { name: /What brings you to Loop tonight/ })).toBeInTheDocument();
    await press(user, /Learn something specific/);
    const autoplay = screen.getByRole('switch', { name: /Autoplay/ });
    expect(autoplay).toHaveAttribute('aria-checked', 'false');
    await press(user, /Watch: Recursion, One Stack/);
    expect(screen.getByText(/You have covered what you came for/)).toBeInTheDocument();
    // The player can still choose to keep going.
    await press(user, 'Keep exploring');
    expect(screen.queryByText(/You have covered what you came for/)).toBeNull();
  });

  it('shows executive overrides of the developer design', async () => {
    const user = userEvent.setup();
    render(<App />);
    await press(user, 'Begin');
    await press(user, /Watch: Bayes/);
    await press(user, 'Close Loop and start writing');
    await press(user, /See how Loop saw/);
    await press(user, /Continue to Act II/);
    await press(user, 'Open the design brief');
    await choose(user, /User-directed design/);
    await press(user, /^Commit:/);
    await choose(user, /Present evidence/);
    await press(user, /Ship it and wait/);
    await press(user, /Continue to Act III/);
    // The memo reached the executive.
    expect(screen.getByText(/What our session data does not show/)).toBeInTheDocument();
    await press(user, /Set next year/);
    await choose(user, /Retain engagement-based objectives/);
    await press(user, 'Adopt this policy');
    await choose(user, /Combination|Business and user-centered/);
    await press(user, 'Set evaluation criteria');
    await press(user, 'Put the policy into effect');
    expect(screen.getByRole('heading', { name: /was overridden/ })).toBeInTheDocument();
  });

  it('asks for confirmation before restarting mid-game', async () => {
    const user = userEvent.setup();
    render(<App />);
    await press(user, 'Begin');
    await press(user, 'Restart');
    const dialog = screen.getByRole('alertdialog');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(screen.getByRole('heading', { name: 'Twenty minutes' })).toBeInTheDocument();
    await press(user, 'Restart');
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: /Restart from the beginning/ }));
    expect(screen.getByRole('button', { name: 'Begin' })).toBeInTheDocument();
    expect(dialog).not.toBeInTheDocument();
  });

  it('disables advance buttons after one activation', async () => {
    const user = userEvent.setup();
    render(<App />);
    await press(user, 'Begin');
    await press(user, /Watch: Bayes/);
    await press(user, 'Close Loop and start writing');
    const advance = btn(/See how Loop saw/);
    await user.dblClick(advance);
    // Landed on the debrief, not skipped past it.
    expect(screen.getByRole('heading', { name: 'One evening, two descriptions' })).toBeInTheDocument();
  });

  it('every interactive control is a focusable native element', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    await press(user, 'Begin');
    await press(user, /Watch: Bayes/);
    const clickable = container.querySelectorAll('[onclick], div[role="button"], span[role="button"]');
    expect(clickable.length).toBe(0);
    for (const b of screen.getAllByRole('button')) expect(b.tagName).toBe('BUTTON');
  });
});

describe('readability safeguards', () => {
  const css = ['global.css', 'components.css']
    .map((f) => fs.readFileSync(path.resolve(process.cwd(), 'src/styles', f), 'utf8'))
    .join('\n');
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');

  it('opts out of OS dark mode', () => {
    expect(html).toMatch(/name="color-scheme" content="light only"/);
    expect(css).toMatch(/color-scheme:\s*light only/);
    expect(css).toMatch(/prefers-color-scheme:\s*dark/);
  });

  it('styles disabled buttons with readable text', () => {
    expect(css).toMatch(/\.btn:disabled\s*{[^}]*color:\s*#514c45/);
  });

  it('respects reduced motion', () => {
    expect(css).toMatch(/prefers-reduced-motion:\s*reduce/);
  });

  it('every button style sets both background and text color', () => {
    for (const sel of ['.btn--primary', '.btn--danger', '.loop-btn--primary', '.loop-btn--play']) {
      const block = css.match(new RegExp(`\\${sel}\\s*{([^}]*)}`))?.[1] ?? '';
      expect(block, sel).toMatch(/background/);
      expect(block, sel).toMatch(/color/);
    }
  });
});
