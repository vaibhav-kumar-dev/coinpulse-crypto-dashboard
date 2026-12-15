/**
 * Cursor spotlight for `.card` panels: one passive listener writes the pointer position
 * into CSS variables on the hovered card, and the card's background draws a soft glow there.
 */
export function spotlight(): void {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let current: HTMLElement | null = null;
  window.addEventListener(
    'pointermove',
    (e) => {
      const card = (e.target as Element | null)?.closest?.<HTMLElement>('.card') ?? null;
      if (current && current !== card) {
        current.style.removeProperty('--mx');
        current.style.removeProperty('--my');
      }
      current = card;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    },
    { passive: true },
  );
}
