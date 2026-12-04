import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DEMO_ROLES, getActiveDemoRole } from '@/app/auth/demoRole';
import { getLandingPath } from '@/app/navigation';
import { ROLE_PERMISSIONS } from '@/app/rolePermissions';
import { LandingPage } from '@/pages/LandingPage';
import type { Permission } from '@/types/permissions';

describe('LandingPage', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.stubGlobal('location', { ...window.location, assign: vi.fn() });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    sessionStorage.clear();
  });

  it('has one h1 and no floating assistant', () => {
    render(<LandingPage />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.queryByRole('button', { name: /^ask tia$/i })).not.toBeInTheDocument();
  });

  it('previews Project Manager by default in an ARIA tabs picker', () => {
    render(<LandingPage />);
    const tablist = screen.getByRole('tablist', { name: 'Demo roles' });
    expect(within(tablist).getAllByRole('tab')).toHaveLength(DEMO_ROLES.length);
    const selected = screen.getByRole('tab', { selected: true });
    expect(selected).toHaveTextContent('Project Manager');
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName(/Project Manager/);
    expect(screen.getAllByText('Recommended start')).toHaveLength(1);
  });

  it('moves the selection with arrow keys, Home and End and updates the panel', async () => {
    const user = userEvent.setup();
    render(<LandingPage />);
    await user.click(screen.getByRole('tab', { name: /Project Manager/ }));
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent('Executive Viewer');
    expect(screen.getByRole('tab', { selected: true })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Explore as Executive Viewer' })).toBeInTheDocument();
    expect(screen.queryByText('Recommended start')).not.toBeInTheDocument();
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent('Team Member');
    await user.keyboard('{Home}');
    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent(
      'Organization Administrator',
    );
    await user.keyboard('{ArrowUp}');
    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent('Team Member');
  });

  it.each(DEMO_ROLES.map((role) => [role.key, role.label]))(
    'previewing %s then exploring enters at / and lands on a page that role can open',
    async (key, label) => {
      const user = userEvent.setup();
      render(<LandingPage />);
      await user.click(screen.getByRole('tab', { name: new RegExp(`^${label}`) }));
      expect(getActiveDemoRole()).toBeNull();
      await user.click(screen.getByRole('button', { name: `Explore as ${label}` }));

      expect(getActiveDemoRole()).toBe(key);
      expect(window.location.assign).toHaveBeenCalledWith('/');

      const granted = new Set<Permission>(ROLE_PERMISSIONS[key]);
      const home = getLandingPath(
        (permission) => granted.has(permission),
        key === 'team_member',
      );
      expect(home).not.toBe('');
      expect(['/dashboard', '/my-work', '/tickets', '/projects', '/assistant']).toContain(home);
    },
  );

  it('gives every image an alt attribute', () => {
    const { container } = render(<LandingPage />);
    const images = Array.from(container.querySelectorAll('img'));
    expect(images.length).toBeGreaterThan(5);
    for (const img of images) expect(img).toHaveAttribute('alt');
  });

  it('renders the how-it-works steps, trust section and closing band', () => {
    render(<LandingPage />);
    expect(screen.getByRole('heading', { level: 2, name: 'How TACT AI works' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').length).toBeGreaterThan(4);
    expect(screen.getByRole('heading', { level: 2, name: 'Built for trust' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Ready to look around?' })).toBeInTheDocument();
  });

  describe('below md', () => {
    beforeEach(() => {
      vi.stubGlobal(
        'matchMedia',
        vi.fn().mockImplementation(() => ({
          matches: false,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        })),
      );
    });

    it('shows five stacked cards with explore buttons instead of tabs', async () => {
      const user = userEvent.setup();
      render(<LandingPage />);
      expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
      for (const role of DEMO_ROLES) {
        expect(
          screen.getByRole('button', { name: `Explore as ${role.label}` }),
        ).toBeInTheDocument();
      }
      await user.click(screen.getByRole('button', { name: 'Explore as Team Member' }));
      expect(getActiveDemoRole()).toBe('team_member');
      expect(window.location.assign).toHaveBeenCalledWith('/');
    });
  });

  it('"Start the guided demo" enters as Project Manager and requests the tour', async () => {
    const user = userEvent.setup();
    render(<LandingPage />);
    await user.click(screen.getAllByRole('button', { name: 'Start the guided demo' })[0] as HTMLElement);
    expect(getActiveDemoRole()).toBe('project_manager');
    expect(sessionStorage.getItem('tact-ai.tutorial-start')).toBe('true');
    expect(window.location.assign).toHaveBeenCalledWith('/');
  });

  describe('in-page links', () => {
    let scrollIntoView: ReturnType<typeof vi.fn>;
    beforeEach(() => {
      scrollIntoView = vi.fn();
      Element.prototype.scrollIntoView = scrollIntoView as unknown as typeof Element.prototype.scrollIntoView;
    });

    it('scrolls smoothly, updates the hash and focuses the section heading', async () => {
      const user = userEvent.setup();
      const replaceState = vi.spyOn(window.history, 'replaceState');
      render(<LandingPage />);
      await user.click(screen.getByRole('link', { name: 'or choose a role below' }));
      expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
      expect(replaceState).toHaveBeenCalledWith(null, '', '#choose-role');
      expect(
        screen.getByRole('heading', { level: 2, name: 'Choose a role to explore' }),
      ).toHaveFocus();
    });

    it('jumps instantly under prefers-reduced-motion', async () => {
      vi.stubGlobal(
        'matchMedia',
        vi.fn().mockImplementation((query: string) => ({
          matches: query.includes('prefers-reduced-motion'),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        })),
      );
      const user = userEvent.setup();
      render(<LandingPage />);
      await user.click(screen.getAllByRole('link', { name: 'Choose a role' })[0] as HTMLElement);
      expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' });
    });
  });

  describe('back to top', () => {
    let callback: (entries: Array<{ isIntersecting: boolean }>) => void;
    beforeEach(() => {
      vi.stubGlobal(
        'IntersectionObserver',
        class {
          constructor(cb: typeof callback) {
            callback = cb;
          }
          observe() {}
          disconnect() {}
        },
      );
      window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
    });

    it('is absent while the hero is visible and appears after it leaves', () => {
      render(<LandingPage />);
      expect(screen.queryByTitle('Back to top')).not.toBeInTheDocument();
      act(() => callback([{ isIntersecting: false }]));
      expect(screen.getByTitle('Back to top')).toBeInTheDocument();
      act(() => callback([{ isIntersecting: true }]));
      expect(screen.queryByTitle('Back to top')).not.toBeInTheDocument();
    });

    it('scrolls to the top and focuses the hero heading', async () => {
      const user = userEvent.setup();
      const replaceState = vi.spyOn(window.history, 'replaceState');
      render(<LandingPage />);
      act(() => callback([{ isIntersecting: false }]));
      await user.click(screen.getByTitle('Back to top'));
      expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
      expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
      expect(replaceState).toHaveBeenCalledWith(null, '', window.location.pathname + window.location.search);
    });
  });

  describe('Tia section', () => {
    it('introduces Tia and its call to action starts the guided demo', async () => {
      const user = userEvent.setup();
      render(<LandingPage />);
      expect(
        screen.getByRole('heading', {
          level: 2,
          name: 'Your AI assistant for projects, people and tickets',
        }),
      ).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Try Tia in the demo' }));
      expect(getActiveDemoRole()).toBe('project_manager');
      expect(sessionStorage.getItem('tact-ai.tutorial-start')).toBe('true');
    });

    it('keeps the example conversation readable but not focusable', () => {
      const { container } = render(<LandingPage />);
      const example = container.querySelector('figure');
      expect(example).toHaveTextContent('Who’s available for the Atlas backend role?');
      expect(example?.querySelectorAll('button, a, [tabindex]')).toHaveLength(0);
      const preview = Array.from(example?.querySelectorAll('[aria-hidden="true"]') ?? []);
      expect(preview.some((el) => el.textContent?.includes('Reserve Maria Santos'))).toBe(true);
    });

    it('uses no faint text on the dark section', () => {
      const { container } = render(<LandingPage />);
      const dark = container.querySelector('#meet-tia');
      expect(dark?.className).toContain('bg-sidebar');
      expect(dark?.innerHTML).not.toMatch(/text-(white|primary-fg|sidebar-fg-muted)\/\d/);
    });
  });

  describe('footer', () => {
    it('links to every section and restarts the demo', async () => {
      const user = userEvent.setup();
      render(<LandingPage />);
      const nav = screen.getByRole('navigation', { name: 'Footer' });
      expect(
        within(nav)
          .getAllByRole('link')
          .map((link) => link.getAttribute('href')),
      ).toEqual(['#how-it-works', '#meet-tia', '#integrations', '#trust', '#choose-role', '#get-started']);
      for (const href of ['how-it-works', 'meet-tia', 'choose-role', 'integrations', 'trust', 'get-started']) {
        expect(document.getElementById(href)).not.toBeNull();
      }
      expect(screen.getByRole('contentinfo')).toBeInTheDocument();
      await user.click(
        within(screen.getByRole('contentinfo')).getByRole('button', { name: 'Start the guided demo' }),
      );
      expect(getActiveDemoRole()).toBe('project_manager');
    });
  });

  it('shows the integrations section with honest status labels', () => {
    render(<LandingPage />);
    expect(
      screen.getByRole('heading', { level: 2, name: 'Plug in the tools you already use' }),
    ).toBeInTheDocument();
    expect(screen.getAllByText('In this demo').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Planned adapter').length).toBeGreaterThan(0);
  });
});
