import { useState, type ReactNode } from 'react';

interface Props {
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
  className?: string;
}

/**
 * A button that disables itself after the first activation, so a double
 * click cannot advance two scenes. (The reducer also ignores stale
 * transitions; this is the visible half of that guarantee.)
 */
export function AdvanceButton({ onClick, children, disabled, variant = 'primary', className = '' }: Props) {
  const [used, setUsed] = useState(false);
  return (
    <button
      type="button"
      className={`btn btn--${variant} ${className}`}
      disabled={disabled || used}
      aria-disabled={disabled || used}
      onClick={() => {
        if (used) return;
        setUsed(true);
        onClick();
      }}
    >
      {children}
    </button>
  );
}
