import '@testing-library/jest-dom/vitest';

// jsdom does not implement scrolling; the app calls it on scene changes.
window.scrollTo = () => {};

import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
afterEach(() => cleanup());
