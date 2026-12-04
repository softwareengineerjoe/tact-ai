import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { Button } from '@/components/ui';
import { useTutorialStore } from '@/stores/tutorialStore';
import { cn } from '@/utils/cn';

import type { StepPlacement } from '../steps';
import { useTourSteps } from '../useTourSteps';

const CARD_WIDTH = 400;
const CARD_MARGIN = 16;
const SPOTLIGHT_PAD = 6;
const MAX_DOTS = 8;

/**
 * The guided tour overlay: dims the app, spotlights the element for the current
 * step, and shows an explanatory card with Skip / Back / Next. It navigates the
 * router so the described page is on screen. Skip, Escape, and Finish all end
 * the tour, remember it was seen, and return to the role's home (`/`).
 * Rendered once in the shell; renders nothing unless the tour is active.
 */
export function TourOverlay() {
  const isActive = useTutorialStore((s) => s.isActive);
  const stepIndex = useTutorialStore((s) => s.stepIndex);
  const next = useTutorialStore((s) => s.next);
  const prev = useTutorialStore((s) => s.prev);
  const stop = useTutorialStore((s) => s.stop);

  const steps = useTourSteps();
  const step = steps[stepIndex];
  const location = useLocation();
  const navigate = useNavigate();
  const cardRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [cardHeight, setCardHeight] = useState(300);
  const titleId = useId();
  const bodyId = useId();

  const isLast = stepIndex === steps.length - 1;

  const end = () => {
    stop();
    navigate('/');
  };
  const advance = () => (isLast ? end() : next());

  // Navigate to the step's route so the page is visible while explained.
  useEffect(() => {
    if (!isActive || !step?.route) return;
    if (step.route !== location.pathname) navigate(step.route);
  }, [isActive, step, location.pathname, navigate]);

  // Measure the spotlight target, retrying briefly while the route renders.
  // Targets that are off-screen (the sidebar on mobile) fall back to a
  // centered card.
  useEffect(() => {
    if (!isActive) {
      setRect(null);
      return;
    }
    let raf = 0;
    let tries = 0;
    const measure = () => {
      if (!step?.target) {
        setRect(null);
        return;
      }
      const el = document.querySelector(`[data-tour="${step.target}"]`);
      if (el) {
        const box = el.getBoundingClientRect();
        const visible =
          box.width > 0 &&
          box.height > 0 &&
          box.right > 0 &&
          box.bottom > 0 &&
          box.left < window.innerWidth &&
          box.top < window.innerHeight;
        setRect(visible ? box : null);
      } else if (tries < 30) {
        tries += 1;
        raf = requestAnimationFrame(measure);
      } else {
        setRect(null);
      }
    };
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [isActive, step, location.pathname]);

  // Remember what had focus, and give it back when the tour ends.
  useEffect(() => {
    if (!isActive) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    return () => {
      const opener = openerRef.current;
      if (opener?.isConnected) opener.focus();
    };
  }, [isActive]);

  // Focus the card each step; wire Escape, arrows, and a Tab trap. Enter is
  // left alone so it activates whichever button has focus.
  useEffect(() => {
    if (!isActive) return;
    cardRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        end();
      } else if (event.key === 'ArrowRight') {
        advance();
      } else if (event.key === 'ArrowLeft') {
        prev();
      } else if (event.key === 'Tab') {
        const focusable = Array.from(
          cardRef.current?.querySelectorAll<HTMLElement>('button:not([disabled])') ??
            [],
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;
        const current = document.activeElement;
        if (!cardRef.current?.contains(current)) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && (current === first || current === cardRef.current)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && current === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // `end`/`advance` close over the current step; re-bind each step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, stepIndex, steps.length]);

  // Measure the card so it can be positioned fully on-screen.
  useLayoutEffect(() => {
    if (!isActive) return;
    const height = cardRef.current?.offsetHeight;
    if (height && height !== cardHeight) setCardHeight(height);
  }, [isActive, stepIndex, rect, cardHeight]);

  if (!isActive || !step) return null;

  const isFirst = stepIndex === 0;
  const placement: StepPlacement = step.placement ?? 'auto';
  const useCenter = placement === 'center' || rect === null;
  const cardStyle = useCenter
    ? undefined
    : positionCard(rect, placement, cardHeight);

  return (
    <div className='fixed inset-0 z-tour flex items-center justify-center p-4'>
      {/* Spotlight cut-out (a huge box-shadow) or a plain scrim. */}
      {rect && !useCenter ? (
        <div
          aria-hidden
          className='pointer-events-none absolute rounded-lg transition-all duration-200'
          style={{
            top: rect.top - SPOTLIGHT_PAD,
            left: rect.left - SPOTLIGHT_PAD,
            width: rect.width + SPOTLIGHT_PAD * 2,
            height: rect.height + SPOTLIGHT_PAD * 2,
            boxShadow:
              '0 0 0 9999px rgb(var(--color-overlay) / 0.55), 0 0 0 2px rgb(var(--color-surface)), 0 0 0 6px rgb(var(--color-primary) / 0.4)',
          }}
        />
      ) : (
        <div aria-hidden className='absolute inset-0 bg-overlay/55' />
      )}

      {/* Blocks the app behind the tour so a stray click never ends it. */}
      <div aria-hidden className='absolute inset-0' />

      <div
        ref={cardRef}
        role='dialog'
        aria-modal='true'
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        tabIndex={-1}
        className={cn(
          'w-[400px] max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-surface p-6 shadow-lg focus-visible:outline-none',
          useCenter ? 'relative' : 'absolute',
        )}
        style={cardStyle}
      >
        <p className='text-overline uppercase text-fg-muted'>
          Guided tour · Step {stepIndex + 1} of {steps.length}
        </p>
        <h2 id={titleId} className='mt-2 text-h2 text-fg'>
          {step.title}
        </h2>
        <p id={bodyId} className='mt-1.5 text-body text-fg-body'>
          {step.body}
        </p>

        {steps.length <= MAX_DOTS ? (
          <div aria-hidden className='mt-5 flex items-center gap-1.5'>
            {steps.map((s, i) => (
              <span
                key={s.id}
                className={cn(
                  'h-1.5 rounded-full transition-all duration-200',
                  i === stepIndex ? 'w-4 bg-primary' : 'w-1.5 bg-border-strong',
                )}
              />
            ))}
          </div>
        ) : null}

        <div className='mt-5 flex items-center justify-between gap-2'>
          <Button variant='ghost' size='sm' onClick={end}>
            Skip tour
          </Button>
          <div className='flex items-center gap-2'>
            {!isFirst ? (
              <Button variant='secondary' size='sm' onClick={prev}>
                Back
              </Button>
            ) : null}
            <Button variant='primary' size='sm' onClick={advance}>
              {isFirst ? 'Start tour' : isLast ? 'Finish' : 'Next'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Position the card next to the spotlight, clamped fully inside the viewport. */
function positionCard(
  rect: DOMRect,
  placement: StepPlacement,
  cardHeight: number,
): React.CSSProperties {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const height = Math.min(cardHeight, vh - CARD_MARGIN * 2);
  const width = Math.min(CARD_WIDTH, vw - CARD_MARGIN * 2);

  const side =
    placement === 'right' || placement === 'bottom'
      ? placement
      : rect.left < 360
        ? 'right'
        : 'bottom';

  let left: number;
  let top: number;
  if (side === 'right') {
    left = rect.right + CARD_MARGIN;
    top = rect.top;
  } else {
    left = rect.right - width;
    top = rect.bottom + CARD_MARGIN;
  }

  // Keep Back / Next on-screen: flip above the target if it would overflow.
  if (top + height > vh - CARD_MARGIN) {
    const aboveTop = rect.top - height - CARD_MARGIN;
    top = aboveTop >= CARD_MARGIN ? aboveTop : vh - height - CARD_MARGIN;
  }

  left = Math.min(Math.max(CARD_MARGIN, left), vw - width - CARD_MARGIN);
  top = Math.min(Math.max(CARD_MARGIN, top), vh - height - CARD_MARGIN);
  return { left, top };
}
