import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import { Menu, MenuItem } from './Menu';

function setup(onEdit = vi.fn(), onClose = vi.fn()) {
  render(
    <MemoryRouter>
      <Menu
        trigger={({ props }) => (
          <button {...props} aria-label='More actions'>
            More
          </button>
        )}
      >
        <MenuItem onSelect={onEdit}>Edit</MenuItem>
        <MenuItem disabled>Archive</MenuItem>
        <MenuItem danger onSelect={onClose}>
          Close project
        </MenuItem>
      </Menu>
    </MemoryRouter>,
  );
  return screen.getByRole('button', { name: 'More actions' });
}

describe('Menu', () => {
  it('exposes menu-button semantics', async () => {
    const trigger = setup();
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getAllByRole('menuitem')).toHaveLength(3);
  });

  it('opens with ArrowDown, focuses the first item and skips disabled items', async () => {
    const trigger = setup();
    trigger.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Close project' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(screen.getByRole('menuitem', { name: 'Close project' })).toHaveFocus();
  });

  it('opens on the last item with ArrowUp', async () => {
    const trigger = setup();
    trigger.focus();
    await userEvent.keyboard('{ArrowUp}');
    expect(screen.getByRole('menuitem', { name: 'Close project' })).toHaveFocus();
  });

  it('Escape closes and returns focus to the trigger', async () => {
    const trigger = setup();
    await userEvent.click(trigger);
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('selecting an item runs its handler, closes and returns focus', async () => {
    const onEdit = vi.fn();
    const trigger = setup(onEdit);
    await userEvent.click(trigger);
    await userEvent.keyboard('{Enter}');
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('closes on outside click', async () => {
    const trigger = setup();
    await userEvent.click(trigger);
    await userEvent.click(document.body);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});

describe('Menu positioning', () => {
  function rect(r: Partial<DOMRect>): DOMRect {
    return { x: 0, y: 0, width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0, toJSON() {}, ...r } as DOMRect;
  }

  it('renders the panel as a fixed, top-layer popover, not clipped by a scroll container', async () => {
    render(
      <div data-testid='scroller' style={{ overflow: 'auto' }}>
        <Menu trigger={({ props }) => <button {...props}>Open</button>}>
          <MenuItem>One</MenuItem>
        </Menu>
      </div>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    const panel = screen.getByRole('menu');
    expect(panel).toHaveAttribute('popover', 'manual');
    expect(panel).toHaveClass('fixed');
  });

  it('flips above the trigger near the bottom of the viewport and stays inside the sides', async () => {
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(600);
    vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(400);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this.getAttribute('role') === 'menu') return rect({ width: 200, height: 160 });
      return rect({ top: 560, bottom: 584, left: 2, right: 26, width: 24, height: 24 });
    });
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, value: 200 });
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, value: 160 });

    render(
      <Menu align='end' trigger={({ props }) => <button {...props}>Open</button>}>
        <MenuItem>One</MenuItem>
      </Menu>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    const panel = screen.getByRole('menu');
    // Above: 560 - 4 - 160 = 396. Left clamped to the 8px margin.
    expect(panel.style.top).toBe('396px');
    expect(panel.style.left).toBe('8px');

    vi.restoreAllMocks();
    // @ts-expect-error remove the test-only own properties
    delete HTMLElement.prototype.offsetWidth;
    // @ts-expect-error remove the test-only own properties
    delete HTMLElement.prototype.offsetHeight;
  });
});
