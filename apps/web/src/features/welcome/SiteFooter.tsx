import { BrandLogo } from '@/components/brand/BrandLogo';
import { Badge } from '@/components/ui';

import { scrollToTop } from './scrollToSection';

const LINK =
  'inline-flex min-h-6 items-center rounded-sm text-body font-normal text-fg-body underline-offset-4 hover:text-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

const SECTIONS = [
  ['How it works', '#how-it-works'],
  ['Meet Tia', '#meet-tia'],
  ['Integrations', '#integrations'],
  ['Built for trust', '#trust'],
  ['Choose a role', '#choose-role'],
  ['Get started', '#get-started'],
] as const;

interface SiteFooterProps {
  onStartTour: () => void;
  /** Id of the top heading that receives focus on "Back to top". */
  topHeadingId: string;
}

/** Full-bleed footer with links to every section of the welcome page. */
export function SiteFooter({ onStartTour, topHeadingId }: SiteFooterProps) {
  return (
    <footer className='border-t border-border-strong bg-surface-muted pb-24 pt-12 sm:pb-12'>
      <div className='mx-auto max-w-[76rem] px-4 sm:px-6 lg:px-8'>
        <div className='grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]'>
          <div>
            <BrandLogo variant='dark' />
            <p className='mt-3 max-w-[40ch] text-body font-normal text-fg-muted'>
              Build the right team for every project, from setup to status report.
            </p>
            <Badge tone='success' className='mt-4'>
              Demo environment
            </Badge>
          </div>

          <nav aria-label='Footer'>
            <h2 className='text-overline uppercase text-fg-muted'>Explore</h2>
            <ul className='mt-3 space-y-1'>
              {SECTIONS.map(([label, href]) => (
                <li key={href}>
                  <a href={href} className={LINK}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className='text-overline uppercase text-fg-muted'>Start</h2>
            <ul className='mt-3 space-y-1'>
              <li>
                <button type='button' onClick={onStartTour} className={LINK}>
                  Start the guided demo
                </button>
              </li>
              <li>
                <button type='button' onClick={() => scrollToTop(topHeadingId)} className={LINK}>
                  Back to top
                </button>
              </li>
            </ul>
          </div>
        </div>

        <p className='mt-10 border-t border-border-strong pt-6 text-caption font-normal text-fg-muted'>
          TACT AI demo · Sample data only · Photos via Pexels
        </p>
      </div>
    </footer>
  );
}
