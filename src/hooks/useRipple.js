import { useCallback } from 'react';

/**
 * Returns a click handler that spawns a water-ripple element
 * at the cursor position and removes it after the animation.
 */
export function useRipple() {
  return useCallback((e) => {
    const ripple = document.createElement('span');
    ripple.className = 'water-ripple';
    // position relative to viewport
    const x = e.clientX;
    const y = e.clientY;
    ripple.style.cssText = `left:${x}px;top:${y}px;`;
    document.body.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
  }, []);
}
