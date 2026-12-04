import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { Link } from 'react-router-dom';

import { CheckIcon } from '@/components/icons';
import { cn } from '@/utils/cn';

interface MenuContextValue {
  close: (options?: { restoreFocus?: boolean }) => void;
}

const MenuContext = createContext<MenuContextValue | null>(null);

export interface MenuTriggerProps {
  ref: Ref<HTMLButtonElement>;
  id: string;
  type: 'button';
  'aria-haspopup': 'menu';
  'aria-expanded': boolean;
  'aria-controls': string | undefined;
  onClick: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}

interface MenuProps {
  /** Renders the trigger; spread `props` onto a `<button>` (or Button). */
  trigger: (args: { props: MenuTriggerProps; open: boolean }) => ReactNode;
  /** Edge of the trigger the popover aligns to. Default `end`. */
  align?: 'start' | 'end';
  /** Open upwards (for triggers at the bottom of the screen). */
  placement?: 'bottom' | 'top';
  className?: string;
  /** Extra classes for the popover (width). */
  menuClassName?: string;
  children: ReactNode;
}

/**
 * Button + menu popover (WAI-ARIA menu button). Arrow keys / Home / End move
 * focus, Escape and outside click close, focus returns to the trigger.
 *
 *   <Menu trigger={({ props }) => <Button {...props} iconOnly aria-label='More actions' .../>}>
 *     <MenuItem onSelect={...}>Edit</MenuItem>
 *     <MenuItem danger onSelect={...}>Close project</MenuItem>
 *   </Menu>
 */
export function Menu({
  trigger,
  align = 'end',
  placement = 'bottom',
  className,
  menuClassName,
  children,
}: MenuProps) {
  const [open, setOpen] = useState(false);
  const triggerId = useId();
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<'first' | 'last'>('first');
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  const close = useCallback((options?: { restoreFocus?: boolean }) => {
    setOpen(false);
    if (options?.restoreFocus !== false) triggerRef.current?.focus();
  }, []);

  const items = useCallback(
    () =>
      Array.from(
        menuRef.current?.querySelectorAll<HTMLElement>(
          '[role^="menuitem"]:not([aria-disabled="true"])',
        ) ?? [],
      ),
    [],
  );

  // The panel is `position: fixed` in the browser top layer (Popover API), so no
  // scroll container or overflow clip can cut it off, and it still shows above an
  // open modal Dialog. Coordinates come from the trigger, flipped/clamped to the viewport.
  useLayoutEffect(() => {
    const panel = menuRef.current;
    const anchor = triggerRef.current;
    if (!open || !panel || !anchor) return;
    try {
      panel.showPopover?.();
    } catch {
      // Already showing, or unsupported: fixed positioning alone still works.
    }
    const place = () => {
      const margin = 8;
      const gap = 4;
      const a = anchor.getBoundingClientRect();
      const width = panel.offsetWidth || panel.getBoundingClientRect().width;
      const height = panel.offsetHeight || panel.getBoundingClientRect().height;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const below = a.bottom + gap;
      const above = a.top - gap - height;
      const fitsBelow = below + height <= vh - margin;
      const fitsAbove = above >= margin;
      let top = below;
      if (placement === 'top' ? fitsAbove || !fitsBelow : !fitsBelow && fitsAbove) top = above;
      top = Math.max(margin, Math.min(top, vh - margin - height));
      let left = align === 'end' ? a.right - width : a.left;
      left = Math.max(margin, Math.min(left, vw - margin - width));
      setPosition((prev) =>
        prev && prev.top === top && prev.left === left ? prev : { top, left },
      );
    };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
      setPosition(null);
    };
  }, [open, align, placement]);

  // Move focus into the menu when it opens.
  // (Only once positioned: a `visibility: hidden` panel cannot take focus.)
  const positioned = position !== null;
  useEffect(() => {
    if (!open || !positioned) return;
    const list = items();
    (pendingFocus.current === 'last' ? list[list.length - 1] : list[0])?.focus();
  }, [open, positioned, items]);

  // Close on outside pointer press.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  const openWith = (which: 'first' | 'last') => {
    pendingFocus.current = which;
    setOpen(true);
  };

  const triggerProps: MenuTriggerProps = {
    ref: triggerRef,
    id: triggerId,
    type: 'button',
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': open ? menuId : undefined,
    onClick: () => (open ? setOpen(false) : openWith('first')),
    onKeyDown: (event) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        openWith('first');
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        openWith('last');
      }
    },
  };

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const list = items();
    const index = list.indexOf(document.activeElement as HTMLElement);
    const focusAt = (next: number) => {
      event.preventDefault();
      list[(next + list.length) % list.length]?.focus();
    };
    switch (event.key) {
      case 'ArrowDown':
        focusAt(index + 1);
        break;
      case 'ArrowUp':
        focusAt(index <= 0 ? list.length - 1 : index - 1);
        break;
      case 'Home':
        focusAt(0);
        break;
      case 'End':
        focusAt(list.length - 1);
        break;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        close();
        break;
      case 'Tab':
        // Let focus move on naturally; just dismiss the popover.
        setOpen(false);
        break;
      default:
    }
  };

  return (
    <MenuContext.Provider value={{ close }}>
      <div ref={rootRef} className={cn('inline-block', className)}>
        {trigger({ props: triggerProps, open })}
        {open ? (
          <div
            ref={menuRef}
            id={menuId}
            role='menu'
            aria-labelledby={triggerId}
            popover='manual'
            onKeyDown={onMenuKeyDown}
            style={{
              top: position?.top ?? 0,
              left: position?.left ?? 0,
              visibility: position ? undefined : 'hidden',
            }}
            className={cn(
              'fixed inset-auto z-drawer m-0 min-w-48 overflow-visible rounded-lg border border-border bg-surface p-1 text-fg shadow-md',
              menuClassName,
            )}
          >
            {children}
          </div>
        ) : null}
      </div>
    </MenuContext.Provider>
  );
}

interface MenuItemProps {
  /** Click / Enter handler. Closes the menu and returns focus to the trigger. */
  onSelect?: () => void;
  /** Renders a router link instead of a button; the menu closes without refocusing the trigger. */
  to?: string;
  /** Marks a single-choice item as the current one (role menuitemradio + check). */
  checked?: boolean;
  danger?: boolean;
  disabled?: boolean;
  /** Leading 16px icon. */
  icon?: ReactNode;
  /** Muted second line (e.g. a role tagline). */
  description?: ReactNode;
  children: ReactNode;
}

/** One menu entry; a button, or a link when `to` is set. */
export function MenuItem({
  onSelect,
  to,
  checked,
  danger,
  disabled,
  icon,
  description,
  children,
}: MenuItemProps) {
  const ctx = useContext(MenuContext);
  const role = checked === undefined ? 'menuitem' : 'menuitemradio';
  const classes = cn(
    'flex w-full items-start gap-3 rounded-md px-3 py-2 text-left text-body transition-colors focus:outline-none focus-visible:bg-surface-muted focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary',
    danger ? 'text-danger hover:bg-danger-subtle' : 'text-fg hover:bg-surface-muted',
    disabled && 'cursor-not-allowed text-fg-subtle hover:bg-transparent',
    checked && 'bg-primary-subtle',
  );
  const content = (
    <>
      {icon ? (
        <span aria-hidden className='mt-0.5 shrink-0'>
          {icon}
        </span>
      ) : null}
      <span className='min-w-0 flex-1'>
        <span className={cn('block', checked && 'font-medium')}>{children}</span>
        {description ? (
          <span className='mt-0.5 block text-caption font-normal text-fg-muted'>
            {description}
          </span>
        ) : null}
      </span>
      {checked ? (
        <CheckIcon aria-hidden className='mt-0.5 h-4 w-4 shrink-0 text-primary' />
      ) : null}
    </>
  );

  if (to && !disabled) {
    return (
      <Link
        to={to}
        role={role}
        aria-checked={checked}
        tabIndex={-1}
        className={classes}
        onClick={() => {
          onSelect?.();
          ctx?.close({ restoreFocus: false });
        }}
      >
        {content}
      </Link>
    );
  }
  return (
    <button
      type='button'
      role={role}
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      tabIndex={-1}
      className={classes}
      onClick={() => {
        if (disabled) return;
        onSelect?.();
        ctx?.close();
      }}
    >
      {content}
    </button>
  );
}

/** Thin divider between groups of items. */
export function MenuSeparator() {
  return <div role='separator' className='my-1 h-px bg-border' />;
}
