import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { SceneId } from '../game/types';
import { ConfirmDialog } from './ConfirmDialog';
import { ProgressIndicator } from './ProgressIndicator';

interface Props {
  scene: SceneId;
  act: number;
  /** True when restarting would discard choices the player has made. */
  hasProgress: boolean;
  onRestart: () => void;
  children: ReactNode;
}

const THEME: Record<SceneId, string> = {
  intro: 'theme-editorial',
  act1: 'theme-user',
  'act1-debrief': 'theme-user',
  act2: 'theme-developer',
  act3: 'theme-executive',
  'act3-cascade': 'theme-executive',
  act4: 'theme-user',
  reflection: 'theme-editorial',
  philosophy: 'theme-editorial',
};

export function Layout({ scene, act, hasProgress, onRestart, children }: Props) {
  const [confirming, setConfirming] = useState(false);
  const main = useRef<HTMLElement>(null);

  // On every scene change: scroll to top and move focus to the scene's heading,
  // so keyboard and screen-reader users land at the start of the new scene.
  useEffect(() => {
    window.scrollTo?.({ top: 0 });
    const heading = main.current?.querySelector<HTMLElement>('[data-scene-heading]');
    heading?.focus({ preventScroll: true });
  }, [scene]);

  const requestRestart = () => {
    if (hasProgress) setConfirming(true);
    else onRestart();
  };

  return (
    <div className={`app ${THEME[scene]}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="topbar">
        <div className="topbar__inner">
          <p className="wordmark" aria-label="Who Controls the Controller?">
            <span className="wordmark__mark" aria-hidden="true" />
            <span className="wordmark__text">Who Controls the Controller?</span>
          </p>
          <ProgressIndicator act={act} />
          {scene !== 'intro' && (
            <button type="button" className="btn btn--quiet topbar__restart" onClick={requestRestart}>
              Restart
            </button>
          )}
        </div>
      </header>
      <main id="main" ref={main} className="main">
        <div key={scene} className="scene">
          {children}
        </div>
      </main>
      <ConfirmDialog
        open={confirming}
        title="Start over?"
        body="Your choices so far will be lost and you will return to the title screen."
        confirmLabel="Restart from the beginning"
        cancelLabel="Keep playing"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          onRestart();
        }}
      />
    </div>
  );
}
