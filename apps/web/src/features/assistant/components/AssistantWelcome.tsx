import { SparklesIcon } from '@/components/icons';
import { cardClasses } from '@/components/ui';
import { useHasPermission } from '@/hooks/usePermissions';
import { getSuggestedPrompts } from '../prompts';
import { AssistantAvatar } from './AssistantAvatar';

interface AssistantWelcomeProps {
  /** Send a suggested prompt straight into the conversation. */
  onPick: (prompt: string) => void;
}

/** Empty state that invites the first question with role-appropriate prompts. */
export function AssistantWelcome({ onPick }: AssistantWelcomeProps) {
  const has = useHasPermission();
  const prompts = getSuggestedPrompts(has);

  return (
    <div className='flex flex-col items-center px-2 py-8 text-center'>
      <AssistantAvatar size={56} />
      <h2 className='mt-4 text-h2 text-fg'>Hi, I&rsquo;m Tia</h2>
      <p className='mt-1 max-w-md text-body text-fg-muted'>
        I&rsquo;m the TACT AI assistant. I can only use what your role can see.
      </p>

      {prompts.length > 0 ? (
        <ul className='mt-6 grid w-full gap-3 text-left sm:grid-cols-2'>
          {prompts.map((p) => (
            <li key={p.id}>
              <button
                type='button'
                onClick={() => onPick(p.prompt)}
                className={cardClasses({
                  padding: 'none',
                  interactive: true,
                  className: 'flex h-full w-full flex-col gap-1 p-4 text-left shadow-xs',
                })}
              >
                <span className='flex items-center gap-2'>
                  <SparklesIcon aria-hidden className='h-4 w-4 shrink-0 text-primary' />
                  <span className='block text-sm font-medium text-fg'>{p.label}</span>
                </span>
                <span className='block text-caption font-normal text-fg-muted'>
                  {p.example}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
