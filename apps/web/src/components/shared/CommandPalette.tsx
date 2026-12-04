import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

import { NAV_ITEMS, PALETTE_EXTRA_ITEMS } from '@/app/navigation';
import { useSession } from '@/app/auth/useSession';
import { SearchIcon } from '@/components/icons';
import { useHasPermission } from '@/hooks/usePermissions';
import { useCommandPaletteStore } from '@/stores/commandPaletteStore';
import { cn } from '@/utils/cn';

interface Command {
  id: string;
  label: string;
  hint?: string;
  icon: ReactNode;
  run: () => void;
}

/**
 * Ctrl+K / Cmd+K command palette: a keyboard shortcut for jumping to any page
 * the role can open. There is deliberately no on-screen trigger (it only lists
 * pages, so a search box would mislead). Native `<dialog>` so the page behind
 * is inert and focus is trapped; the list follows the ARIA combobox/listbox
 * pattern (focus stays in the input, the active option is announced).
 */
export function CommandPalette() {
  const isOpen = useCommandPaletteStore((state) => state.isOpen);
  const close = useCommandPaletteStore((state) => state.close);
  const toggle = useCommandPaletteStore((state) => state.toggle);

  // Global Ctrl+K / Cmd+K toggle.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        toggle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggle]);

  return isOpen ? <PaletteDialog onClose={close} /> : null;
}

function PaletteDialog({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const hasPermission = useHasPermission();
  const hasEmployee = Boolean(useSession().employee);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const uid = useId();
  const listId = `${uid}-list`;

  // Open as a modal, focus the input, and give focus back to the opener on close.
  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement as HTMLElement | null;
    if (dialog && !dialog.open) dialog.showModal();
    inputRef.current?.focus();
    return () => {
      if (dialog?.open) dialog.close();
      if (opener?.isConnected) opener.focus();
    };
  }, []);

  const commands = useMemo<Command[]>(
    () =>
      [...NAV_ITEMS, ...PALETTE_EXTRA_ITEMS]
        .filter(
          (item) =>
            (!item.permission || hasPermission(item.permission)) &&
            (!item.requiresEmployee || hasEmployee),
        )
        .map((item) => {
          const Icon = item.icon;
          return {
            id: item.to,
            label: item.label,
            hint: item.hint,
            icon: <Icon className='h-4 w-4' aria-hidden />,
            run: () => navigate(item.to),
          };
        }),
    [hasPermission, hasEmployee, navigate],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q === '') return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        (c.hint?.toLowerCase().includes(q) ?? false),
    );
  }, [commands, query]);

  const runAt = (index: number) => {
    const command = results[index];
    if (!command) return;
    onClose();
    command.run();
  };

  const onKeyDown = (event: ReactKeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      runAt(activeIndex);
    }
  };

  const active = results[activeIndex];

  return (
    <dialog
      ref={dialogRef}
      aria-label='Jump to a page'
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className='fixed inset-x-0 bottom-auto top-[12vh] m-0 mx-auto h-fit w-[calc(100vw-2rem)] max-w-lg overflow-hidden rounded-xl border-0 bg-surface p-0 text-fg-body shadow-lg backdrop:bg-overlay/50'
    >
      <div className='flex items-center gap-2 border-b border-border px-4'>
        <SearchIcon className='h-4 w-4 shrink-0 text-fg-muted' aria-hidden />
        <input
          ref={inputRef}
          type='text'
          role='combobox'
          aria-label='Jump to'
          aria-autocomplete='list'
          aria-expanded={results.length > 0}
          aria-controls={listId}
          aria-activedescendant={active ? `${uid}-opt-${activeIndex}` : undefined}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={onKeyDown}
          placeholder='Jump to a page…'
          className='h-12 w-full bg-transparent text-body text-fg placeholder:text-fg-subtle focus-visible:outline-none'
        />
        <kbd className='hidden rounded-sm border border-border bg-surface-muted px-1.5 py-0.5 text-caption text-fg-muted sm:inline'>
          Esc
        </kbd>
      </div>
      <ul
        id={listId}
        role='listbox'
        aria-label='Pages'
        className='max-h-72 overflow-y-auto p-2'
      >
        {results.map((command, index) => (
          // Options are driven from the combobox input (arrow keys + Enter);
          // the click handler is the pointer equivalent.
          <li
            key={command.id}
            id={`${uid}-opt-${index}`}
            role='option'
            aria-selected={index === activeIndex}
            onMouseMove={() => setActiveIndex(index)}
            onClick={() => runAt(index)}
            className={cn(
              'flex cursor-pointer items-center gap-3 rounded-md px-3 py-2.5 text-body transition-colors',
              index === activeIndex ? 'bg-primary-subtle text-fg' : 'text-fg-body',
            )}
          >
            <span
              className={index === activeIndex ? 'text-primary' : 'text-fg-muted'}
            >
              {command.icon}
            </span>
            <span className='min-w-0 flex-1'>
              <span className='block font-medium'>{command.label}</span>
              {command.hint ? (
                <span className='block text-caption font-normal text-fg-muted'>
                  {command.hint}
                </span>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
      {results.length === 0 ? (
        <p role='status' className='px-3 pb-6 pt-4 text-center text-body text-fg-muted'>
          No pages match &ldquo;{query}&rdquo;
        </p>
      ) : (
        <p role='status' className='sr-only'>
          {results.length} {results.length === 1 ? 'page' : 'pages'}
        </p>
      )}
      <div className='flex items-center justify-between border-t border-border px-4 py-2 text-caption font-normal text-fg-muted'>
        <span>Up and down to move</span>
        <span>Enter to open</span>
      </div>
    </dialog>
  );
}
