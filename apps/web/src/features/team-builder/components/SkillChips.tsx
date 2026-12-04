import { CheckIcon, XIcon } from '@/components/icons';

const CHIP =
  'inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-caption';

/** A skill the candidate has: icon + hidden "Has" prefix, never colour alone. */
export function MatchedSkill({ skill }: { skill: string }) {
  return (
    <span className={`${CHIP} bg-primary-subtle font-medium text-primary`}>
      <CheckIcon aria-hidden className='h-3 w-3' strokeWidth={2} />
      <span className='sr-only'>Has: </span>
      {skill}
    </span>
  );
}

/** A required skill the candidate lacks: icon + hidden "Missing" prefix. */
export function MissingSkill({ skill }: { skill: string }) {
  return (
    <span className={`${CHIP} border border-dashed border-border-strong text-fg-body`}>
      <XIcon aria-hidden className='h-3 w-3' strokeWidth={2} />
      <span className='sr-only'>Missing: </span>
      {skill}
    </span>
  );
}
