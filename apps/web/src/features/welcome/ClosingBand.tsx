import { Button } from '@/components/ui';

interface ClosingBandProps {
  onStartTour: () => void;
}

/** Closing call to action: one primary action, one secondary. */
export function ClosingBand({ onStartTour }: ClosingBandProps) {
  return (
    <section
      id='get-started'
      aria-labelledby='closing-title'
      className='scroll-mt-6 mb-16 rounded-xl bg-primary-subtle px-6 py-10 text-center sm:px-10 lg:mb-20 lg:py-14'
    >
      <h2 id='closing-title' tabIndex={-1} className='text-h1 text-fg outline-none'>
        Ready to look around?
      </h2>
      <p className='mx-auto mt-2 max-w-[52ch] text-body text-fg-body'>
        Take the two-minute guided tour as a Project Manager, or pick any role and explore on your
        own.
      </p>
      <div className='mt-6 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center'>
        <Button variant='primary' size='lg' onClick={onStartTour}>
          Start the guided demo
        </Button>
        <a
          href='#choose-role'
          className='inline-flex h-11 items-center justify-center rounded-md border border-border-strong bg-surface px-5 text-body font-medium text-fg shadow-xs transition-colors hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
        >
          Choose a role
        </a>
      </div>
    </section>
  );
}
