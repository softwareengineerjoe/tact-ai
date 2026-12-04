import { useEffect, useState } from 'react';

import { ArrowUpIcon } from '@/components/icons';
import { Button } from '@/components/ui';

import { scrollToTop } from './scrollToSection';

interface BackToTopProps {
  /** Id of the hero section; the button appears once it has left the viewport. */
  heroId: string;
  /** Id of the heading that receives focus after scrolling to the top. */
  headingId: string;
}

/** Floating "Back to top" button for the welcome page. Not rendered while the hero is visible. */
export function BackToTop({ heroId, headingId }: BackToTopProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById(heroId);
    if (!hero || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setVisible(!entry.isIntersecting);
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [heroId]);

  if (!visible) return null;

  return (
    <div className='fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-header sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))] sm:right-6'>
      <Button
        variant='secondary'
        iconOnly
        icon={<ArrowUpIcon className='h-5 w-5' aria-hidden />}
        aria-label='Back to top'
        title='Back to top'
        onClick={() => scrollToTop(headingId)}
        className='h-11 w-11 rounded-full shadow-md'
      />
    </div>
  );
}
