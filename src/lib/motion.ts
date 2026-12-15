export const reducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Scale a duration down to zero when the user prefers reduced motion. */
export function dur(ms: number): number {
  return reducedMotion ? 0 : ms;
}

let locks = 0;

/** Locks page scroll while an overlay is open; nested overlays share one lock. */
export function lockScroll(): () => void {
  locks++;
  document.body.style.overflow = 'hidden';
  return () => {
    locks = Math.max(0, locks - 1);
    if (!locks) document.body.style.overflow = '';
  };
}

/** Quick horizontal shake to flag an invalid submit (skipped for reduced motion). */
export function shake(el: HTMLElement | undefined): void {
  if (!el || reducedMotion) return;
  el.animate(
    [{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(0)' }],
    { duration: 360, easing: 'ease-in-out' },
  );
}
