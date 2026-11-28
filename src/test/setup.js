import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Evita AbortError no manejado de WAAPI al desmontar animaciones de motion/react en happy-dom
if (typeof Element !== 'undefined') {
  Element.prototype.animate = () => ({
    cancel: () => {},
    finish: () => {},
    pause: () => {},
    play: () => {},
    finished: Promise.resolve(),
    addEventListener: () => {},
    removeEventListener: () => {},
  });
}

afterEach(() => {
  cleanup();
});
