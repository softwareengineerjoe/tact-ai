import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type MouseEvent,
} from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';

import { clearActiveDemoRole } from '@/app/auth/demoRole';
import { useSession } from '@/app/auth/useSession';
import { DemoRoleSelector } from '@/app/DemoRoleSelector';
import { ABOUT_ITEM, getVisibleNavItems } from '@/app/navigation';
import { BrandLogo, BrandMark } from '@/components/brand/BrandLogo';
import { LogoutIcon, MenuIcon, SparklesIcon, XIcon } from '@/components/icons';
import { CommandPalette, ConfirmDialog, Toaster } from '@/components/shared';
import { Button } from '@/components/ui';
import { AssistantPanel } from '@/features/assistant';
import { NotificationBell } from '@/features/notifications';
import { TourLauncher, TourOverlay } from '@/features/tutorial';
import { useHasPermission } from '@/hooks/usePermissions';
import { useAssistantPanelStore } from '@/stores/assistantPanelStore';
import { useTutorialStore } from '@/stores/tutorialStore';
import { cn } from '@/utils/cn';

const DESKTOP_QUERY = '(min-width: 768px)';

/** True at `md` and up, where the sidebar is always visible (never a drawer). */
function useIsDesktop(): boolean {
  const subscribe = useCallback((notify: () => void) => {
    if (typeof window.matchMedia !== 'function') return () => undefined;
    const list = window.matchMedia(DESKTOP_QUERY);
    list.addEventListener('change', notify);
    return () => list.removeEventListener('change', notify);
  }, []);
  return useSyncExternalStore(
    subscribe,
    () =>
      typeof window.matchMedia === 'function'
        ? window.matchMedia(DESKTOP_QUERY).matches
        : true,
    () => true,
  );
}

const ITEM_BASE =
  'relative flex h-10 items-center gap-3 rounded-md px-3 text-body transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-fg md:max-lg:h-auto md:max-lg:flex-col md:max-lg:justify-center md:max-lg:gap-1 md:max-lg:px-0 md:max-lg:py-2 md:max-lg:text-overline md:max-lg:tracking-normal';
const ITEM_ACTIVE =
  "bg-sidebar-active font-semibold text-primary-fg before:absolute before:bottom-2 before:left-0 before:top-2 before:w-[3px] before:rounded-full before:bg-accent-mint before:content-['']";
const ITEM_IDLE =
  'font-medium text-sidebar-fg-muted hover:bg-sidebar-active/60 hover:text-primary-fg';

/** Label that can show a shorter form in the 72px rail. */
function SidebarLabel({ label, short }: { label: string; short?: string }) {
  if (!short) return <span className='truncate'>{label}</span>;
  return (
    <>
      <span className='truncate md:max-lg:hidden'>{label}</span>
      <span className='hidden md:max-lg:inline'>{short}</span>
    </>
  );
}

/**
 * App shell: a labelled sidebar at `lg+`, a 72px icon rail at `md`, and an
 * off-canvas drawer below `md`; an opaque top bar (tour, Ask Tia, notifications,
 * role menu); and a single `<main id='main'>` that pages render into. Pages
 * must not render their own `<main>`.
 */
export function AppLayout() {
  const toggleAssistant = useAssistantPanelStore((state) => state.toggle);
  const location = useLocation();
  const isAssistantPage = location.pathname.startsWith('/assistant');
  const hasPermission = useHasPermission();
  const hasEmployee = Boolean(useSession().employee);
  const navItems = getVisibleNavItems(hasPermission, hasEmployee);

  const isDesktop = useIsDesktop();
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isExitOpen, setIsExitOpen] = useState(false);
  const asideRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const previousPath = useRef(location.pathname);
  const drawerOpen = isNavOpen && !isDesktop;

  // Close the drawer when the route changes; move focus to the page on
  // client-side navigation (not on first load) and reset scroll.
  useEffect(() => {
    setIsNavOpen(false);
    const previous = previousPath.current;
    previousPath.current = location.pathname;
    if (previous === location.pathname) return;
    const main = mainRef.current;
    if (!main) return;
    main.scrollTop = 0;
    // Skip the redirect from `/`, and the tour (it manages its own focus).
    if (previous === '/' || useTutorialStore.getState().isActive) return;
    main.focus({ preventScroll: true });
  }, [location.pathname]);

  // Drawer focus: move into it on open, restore on close.
  useEffect(() => {
    if (!drawerOpen) return;
    const trigger = menuButtonRef.current;
    asideRef.current
      ?.querySelector<HTMLElement>('a[href], button:not([disabled])')
      ?.focus();
    return () => trigger?.focus();
  }, [drawerOpen]);

  // Leaving the narrow layout while the drawer is open should reset it.
  useEffect(() => {
    if (isDesktop) setIsNavOpen(false);
  }, [isDesktop]);

  const onAsideKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!drawerOpen) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      setIsNavOpen(false);
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = Array.from(
      asideRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      ) ?? [],
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const handleExit = () => {
    clearActiveDemoRole();
    // Full navigation resets cache + session so the welcome page loads clean.
    window.location.assign('/welcome');
  };

  const skipToContent = (event: MouseEvent) => {
    event.preventDefault();
    mainRef.current?.focus();
  };

  return (
    // `relative` on the shell and <main>: absolutely positioned descendants
    // (e.g. `sr-only` labels) must be contained by the scroll areas. Otherwise
    // they extend the document, and wheel-scrolling over the sidebar scrolls
    // the whole page.
    <div className='relative flex h-dvh overflow-hidden bg-bg'>
      <a
        href='#main'
        onClick={skipToContent}
        className='sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-toast focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-label focus:text-fg focus:shadow-md'
      >
        Skip to content
      </a>

      {drawerOpen ? (
        <div
          aria-hidden
          onClick={() => setIsNavOpen(false)}
          className='fixed inset-0 z-drawer bg-overlay/50 md:hidden'
        />
      ) : null}

      <aside
        ref={asideRef}
        id='app-sidebar'
        aria-label='Sidebar'
        inert={!isDesktop && !isNavOpen}
        onKeyDown={onAsideKeyDown}
        className={cn(
          'fixed inset-y-0 left-0 z-drawer flex h-screen w-[264px] flex-col bg-sidebar px-3 py-4 text-primary-fg transition-transform duration-200 ease-out',
          'md:static md:z-auto md:w-[72px] md:shrink-0 md:translate-x-0 md:max-lg:px-1 lg:w-[232px]',
          isNavOpen ? 'translate-x-0 shadow-lg' : '-translate-x-full',
        )}
      >
        <div className='flex h-10 items-center justify-between px-2 md:max-lg:justify-center md:max-lg:px-0'>
          <Link
            to='/'
            aria-label='TACT AI home'
            className='rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-fg'
          >
            <span className='md:max-lg:hidden'>
              <BrandLogo variant='light' className='h-7 w-7' />
            </span>
            <span className='hidden md:max-lg:inline-flex'>
              <BrandMark variant='inverse' className='h-9 w-9' />
            </span>
          </Link>
          <button
            type='button'
            onClick={() => setIsNavOpen(false)}
            aria-label='Close navigation'
            className='inline-flex h-9 w-9 items-center justify-center rounded-md text-sidebar-fg-muted transition-colors hover:bg-sidebar-active/60 hover:text-primary-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-fg md:hidden'
          >
            <XIcon className='h-5 w-5' aria-hidden />
          </button>
        </div>

        <nav
          aria-label='Primary'
          data-tour='nav-rail'
          className='mt-6 min-h-0 flex-1 overflow-y-auto'
        >
          <ul className='flex flex-col gap-1'>
            {navItems.map((item) => {
              const NavIcon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    data-tour={`nav:${item.to}`}
                    className={({ isActive }) =>
                      cn(ITEM_BASE, isActive ? ITEM_ACTIVE : ITEM_IDLE)
                    }
                  >
                    <NavIcon className='h-5 w-5 shrink-0' aria-hidden />
                    <SidebarLabel label={item.label} />
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className='mt-4 flex flex-col gap-1 border-t border-primary-fg/15 pt-4'>
          <NavLink
            to={ABOUT_ITEM.to}
            data-tour='about'
            className={({ isActive }) =>
              cn(ITEM_BASE, isActive ? ITEM_ACTIVE : ITEM_IDLE)
            }
          >
            <ABOUT_ITEM.icon className='h-5 w-5 shrink-0' aria-hidden />
            <SidebarLabel label={ABOUT_ITEM.label} short='About' />
          </NavLink>
          <button
            type='button'
            onClick={() => setIsExitOpen(true)}
            className={cn(ITEM_BASE, ITEM_IDLE, 'w-full text-left')}
          >
            <LogoutIcon className='h-5 w-5 shrink-0' aria-hidden />
            <SidebarLabel label='Exit demo' short='Exit' />
          </button>
        </div>
      </aside>

      <div className='flex min-w-0 flex-1 flex-col'>
        <header className='z-header flex h-14 shrink-0 items-center gap-2 border-b border-border bg-surface px-4 lg:px-8'>
          <Button
            ref={menuButtonRef}
            variant='ghost'
            iconOnly
            icon={<MenuIcon className='h-5 w-5' aria-hidden />}
            aria-label='Open navigation'
            aria-expanded={drawerOpen}
            aria-controls='app-sidebar'
            onClick={() => setIsNavOpen(true)}
            className='-ml-2 shrink-0 md:hidden'
          />
          <Link
            to='/'
            aria-label='TACT AI home'
            className='rounded-md md:hidden'
          >
            <BrandMark className='h-8 w-8' />
          </Link>

          <div className='flex-1' />

          <TourLauncher />
          {/* On the assistant page the button is removed (not hidden), so the
              tour launcher sits right beside the notification bell. */}
          {isAssistantPage ? null : (
            <Button
              variant='secondary'
              size='sm'
              icon={<SparklesIcon className='h-4 w-4 text-primary' aria-hidden />}
              onClick={toggleAssistant}
              data-tour='assistant-button'
              className='max-sm:!px-0 max-sm:w-9'
            >
              <span className='max-sm:sr-only'>Ask Tia</span>
            </Button>
          )}
          <NotificationBell />
          <span data-tour='role-selector' className='shrink-0'>
            <DemoRoleSelector />
          </span>
        </header>

        <main
          id='main'
          ref={mainRef}
          tabIndex={-1}
          className='relative min-w-0 flex-1 overflow-auto focus-visible:outline-none'
        >
          <div className='mx-auto w-full max-w-[70rem] p-4 sm:p-6 lg:p-8'>
            <Outlet />
          </div>
        </main>
      </div>

      <ConfirmDialog
        open={isExitOpen}
        title='Exit the demo?'
        description="You'll go back to the welcome screen to pick a role. To switch roles without leaving, use the Viewing as menu in the top bar."
        confirmLabel='Exit demo'
        cancelLabel='Stay in demo'
        initialFocus='cancel'
        onConfirm={handleExit}
        onCancel={() => setIsExitOpen(false)}
      />
      <AssistantPanel />
      <CommandPalette />
      <TourOverlay />
      <Toaster />
    </div>
  );
}

