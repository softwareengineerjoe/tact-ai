import { useEffect } from 'react';

import { setActiveDemoRole } from '@/app/auth/demoRole';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { ShieldIcon } from '@/components/icons';
import { Badge, Button, buttonClasses, cardClasses } from '@/components/ui';
import {
  BackToTop,
  ClosingBand,
  HowItWorks,
  IntegrationsSection,
  RolePicker,
  SiteFooter,
  TiaSection,
  TrustSection,
  handleAnchorClick,
} from '@/features/welcome';
import { requestTutorialStart } from '@/stores/tutorialStore';
import { cn } from '@/utils/cn';

/** The recommended first role: the main journey in MASTER section 9 is theirs. */
const START_HERE_ROLE = 'project_manager';

/**
 * Standalone welcome page shown before entering the app (FR-001 demo role
 * picker). Choosing a role stores it and navigates to `/`; DefaultLanding then
 * sends each role to a page it can open. The full navigation reloads the app so
 * the session and every query resolve with that role's permissions.
 */
export function LandingPage() {
  useEffect(() => {
    document.title = 'Welcome · TACT AI';
  }, []);

  const choose = (key: string) => {
    setActiveDemoRole(key);
    window.location.assign('/');
  };

  // "Start the guided demo" enters as Project Manager with the tour switched on.
  const startDemoWithTour = () => {
    requestTutorialStart();
    choose(START_HERE_ROLE);
  };

  return (
    <main className='min-h-screen bg-bg' onClick={handleAnchorClick}>
      <div className='mx-auto max-w-[76rem] px-4 sm:px-6 lg:px-8'>
        <header className='flex h-16 shrink-0 items-center justify-between'>
          <BrandLogo variant='dark' />
          <div className='flex items-center gap-3'>
            <Badge tone='success' className='max-sm:hidden'>
              Demo environment
            </Badge>
            <Button variant='secondary' size='sm' onClick={startDemoWithTour}>
              Start guided demo
            </Button>
          </div>
        </header>

        <section
          id='welcome-hero'
          aria-labelledby='welcome-title'
          className='grid items-center gap-8 pb-10 pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12 lg:pb-12 lg:pt-10'
        >
          <div>
            <p className='text-overline uppercase text-primary'>
              Team assembly · Coordination · Tracking
            </p>
            <h1
              id='welcome-title'
              tabIndex={-1}
              className='mt-3 max-w-[14ch] text-display text-fg max-sm:text-[2rem] max-sm:leading-[2.375rem] outline-none'
            >
              Build the right team for every project.
            </h1>
            <p className='mt-4 max-w-[46ch] text-body-lg text-fg-muted'>
              One workspace for projects, people, capacity, tickets and
              feedback. Pick a role to explore the demo from that person&rsquo;s
              point of view.
            </p>
            <div className='mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5'>
              <Button
                variant='primary'
                size='lg'
                onClick={startDemoWithTour}
                className='max-sm:w-full'
              >
                Start the guided demo
              </Button>
              <a
                href='#choose-role'
                className={buttonClasses({
                  variant: 'link',
                  className: 'min-h-8 max-sm:text-center',
                })}
              >
                or choose a role below
              </a>
            </div>
            <p className='mt-6 flex items-center gap-2 text-caption font-normal text-fg-muted'>
              <ShieldIcon className='h-4 w-4 shrink-0' aria-hidden />
              Sample data only. Permissions are enforced by the backend.
            </p>
          </div>

          <div className='relative'>
            <img
              src='/images/welcome-hero-1600.webp'
              srcSet='/images/welcome-hero-960.webp 960w, /images/welcome-hero-1600.webp 1600w'
              sizes='(min-width: 1024px) 560px, 100vw'
              width={1600}
              height={1067}
              alt='Six colleagues around a wooden table; two shake hands across it while the others smile, with sticky notes on a board behind them.'
              loading='eager'
              fetchPriority='high'
              decoding='async'
              className='w-full rounded-xl object-cover object-[50%_40%] max-lg:aspect-[16/10] lg:aspect-[4/3]'
            />
            <div
              aria-hidden
              className={cn(
                cardClasses({ padding: 'none' }),
                'absolute -bottom-6 -left-6 hidden w-60 p-4 shadow-md lg:block',
              )}
            >
              <p className='text-label text-fg'>Backend Developer</p>
              <p className='mt-0.5 text-caption font-normal text-fg-muted'>
                2 of 2 filled
              </p>
              <Badge tone='success' className='mt-3'>
                Team ready
              </Badge>
            </div>
          </div>
        </section>

        <HowItWorks />
      </div>

      <TiaSection onStartTour={startDemoWithTour} />

      <div className='mx-auto max-w-[76rem] px-4 sm:px-6 lg:px-8'>
        <IntegrationsSection />

        <TrustSection />

        <section
          id='choose-role'
          aria-labelledby='choose-role-title'
          className='scroll-mt-6 border-t border-border pb-14 pt-14 lg:pb-20 lg:pt-20'
        >
          <h2 id='choose-role-title' tabIndex={-1} className='text-h1 text-fg outline-none'>
            Choose a role to explore
          </h2>
          <p className='mt-1 max-w-[72ch] text-body text-fg-muted'>
            Each role sees a different version of TACT AI. You can switch anytime from the top bar.
          </p>
          <RolePicker onChoose={choose} />
        </section>

        <ClosingBand onStartTour={startDemoWithTour} />
      </div>

      <SiteFooter onStartTour={startDemoWithTour} topHeadingId='welcome-title' />
      <BackToTop heroId='welcome-hero' headingId='welcome-title' />
    </main>
  );
}
