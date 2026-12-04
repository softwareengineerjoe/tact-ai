import { ProductFrame } from './ProductFrame';

const STEPS = [
  {
    title: 'Set up the project',
    body: 'Capture the objective, dates and the roles you need.',
    image: 'setup',
    alt: 'The project settings form for Project Atlas with name, description and business objective fields.',
  },
  {
    title: 'Get the right people',
    body: 'Team Builder ranks candidates by skills and availability. The manager makes the final call.',
    image: 'team-builder',
    alt: 'Team Builder for Project Atlas showing recommended candidates with fit scores, capacity and skills.',
  },
  {
    title: 'Track the work',
    body: 'Follow tickets on a board from ready to done, with blockers in plain view.',
    image: 'tickets',
    alt: 'The tickets board with columns for ready, in progress, blocked and done.',
  },
  {
    title: 'See health at a glance',
    body: 'The dashboard and weekly status report show what needs attention.',
    image: 'dashboard',
    alt: 'The dashboard with a Needs attention list and project summary cards.',
  },
] as const;

/** "How TACT AI works": four numbered steps, each with a real screenshot. */
export function HowItWorks() {
  return (
    <section
      id='how-it-works'
      aria-labelledby='how-it-works-title'
      className='scroll-mt-6 border-t border-border py-14 lg:py-20'
    >
      <h2 id='how-it-works-title' tabIndex={-1} className='text-h1 text-fg outline-none'>
        How TACT AI works
      </h2>
      <p className='mt-1 max-w-[64ch] text-body text-fg-muted'>
        From a new project to a healthy team, in four steps.
      </p>

      <ol className='mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6'>
        {STEPS.map((step, index) => (
          <li key={step.title} className='flex flex-col'>
            <div className='flex items-center gap-3'>
              <span
                aria-hidden
                className='flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-label text-primary-fg'
              >
                {index + 1}
              </span>
              <h3 className='text-h3 text-fg'>{step.title}</h3>
            </div>
            <p className='mt-2 flex-1 text-body font-normal text-fg-muted'>{step.body}</p>
            <ProductFrame name={step.image} alt={step.alt} chrome zoom mobile className='mt-4' />
          </li>
        ))}
      </ol>
    </section>
  );
}
