import { useEffect, useRef } from 'react';

import { CompassIcon } from '@/components/icons';
import { Button } from '@/components/ui';
import {
  consumeTutorialStartRequest,
  hasCompletedTutorial,
  useTutorialStore,
} from '@/stores/tutorialStore';

import { useTourSteps } from '../useTourSteps';

/**
 * Quiet top-bar control that starts the guided tour (icon-only below `lg`, but
 * always reachable). The tour auto-starts for first-time visitors or when
 * entering through "Start the guided demo"; Skip/Escape/Finish all mark it
 * seen, so it never re-opens on a role switch.
 */
export function TourLauncher() {
  const start = useTutorialStore((s) => s.start);
  const steps = useTourSteps();
  const autoStarted = useRef(false);

  useEffect(() => {
    if (autoStarted.current || steps.length === 0) return;
    autoStarted.current = true;
    const requested = consumeTutorialStartRequest();
    if (requested || !hasCompletedTutorial()) {
      start(steps.length);
    }
  }, [steps.length, start]);

  return (
    <Button
      variant='ghost'
      size='sm'
      icon={<CompassIcon className='h-4 w-4' aria-hidden />}
      data-tour='tour-launcher'
      onClick={() => start(steps.length)}
      className='shrink-0 max-lg:w-9 max-lg:!px-0'
    >
      <span className='max-lg:sr-only'>Take a tour</span>
    </Button>
  );
}
