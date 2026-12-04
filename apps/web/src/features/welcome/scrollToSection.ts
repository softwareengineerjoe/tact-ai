import type { MouseEvent } from 'react';

/**
 * Click handler for in-page `#section` links: smooth scroll (instant under
 * `prefers-reduced-motion`), update the hash without a history entry, and move
 * focus to the section heading. Without JS the plain anchor still jumps.
 */
export function handleAnchorClick(event: MouseEvent<HTMLElement>): void {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
  const id = link?.getAttribute('href')?.slice(1);
  const target = id ? document.getElementById(id) : null;
  if (!id || !target) return;

  event.preventDefault();
  const reduceMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  window.history.replaceState(null, '', `#${id}`);
  target.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
}

/** Smooth-scroll (or jump, under reduced motion) to the top and focus a heading there. */
export function scrollToTop(headingId: string): void {
  const reduceMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
  document.getElementById(headingId)?.focus({ preventScroll: true });
}
