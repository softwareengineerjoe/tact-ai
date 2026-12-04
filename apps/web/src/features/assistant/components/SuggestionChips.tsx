import { ChevronDownIcon, ChevronRightIcon, SparklesIcon } from '@/components/icons';
import type { AssistantPrompt } from '../prompts';
import { StartOverButton } from './StartOverButton';

interface SuggestionChipsProps {
  prompts: readonly AssistantPrompt[];
  collapsed: boolean;
  onToggle: () => void;
  onPick: (prompt: string) => void;
  /** Chips are paused while an answer is streaming. */
  disabled?: boolean;
}

/**
 * Block above the composer once a conversation is under way: the collapsible
 * follow-up suggestions on the left (a chip sends into the current
 * conversation) and "Start over" bottom-right.
 */
export function SuggestionChips({
  prompts,
  collapsed,
  onToggle,
  onPick,
  disabled = false,
}: SuggestionChipsProps) {
  const Chevron = collapsed ? ChevronRightIcon : ChevronDownIcon;
  const hasPrompts = prompts.length > 0;
  // Start over sits in the bottom-right corner of the block: on the chips line
  // when expanded, on the "Suggestions" line when collapsed.
  return (
    <div
      data-suggestion-bar
      className={`mb-2 flex justify-between gap-3 ${
        collapsed || !hasPrompts ? 'items-center' : 'items-end'
      }`}
    >
      <div className='flex min-w-0 flex-1 flex-col items-start'>
        {hasPrompts ? (
          <button
            type='button'
            onClick={onToggle}
            aria-expanded={!collapsed}
            aria-controls='assistant-suggestions'
            className='inline-flex min-h-8 items-center gap-1 rounded-sm text-caption font-medium text-fg-muted hover:text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
          >
            <Chevron aria-hidden className='h-3.5 w-3.5' />
            Suggestions
          </button>
        ) : null}
        {collapsed || !hasPrompts ? null : (
          <ul id='assistant-suggestions' className='flex flex-wrap gap-2'>
            {prompts.map((p) => (
              <li key={p.id} className='min-w-0'>
                <button
                  type='button'
                  disabled={disabled}
                  onClick={() => onPick(p.prompt)}
                  title={p.prompt}
                  className='flex max-w-full items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-left text-caption text-fg shadow-xs transition-[border-color,box-shadow] duration-150 hover:border-border-strong hover:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50'
                >
                  <SparklesIcon aria-hidden className='h-3.5 w-3.5 shrink-0 text-primary' />
                  <span className='truncate'>{p.label}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <span className='-mr-2 shrink-0'>
        <StartOverButton />
      </span>
    </div>
  );
}
