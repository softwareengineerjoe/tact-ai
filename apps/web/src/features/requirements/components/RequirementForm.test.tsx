import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { RequirementForm } from './RequirementForm';

describe('RequirementForm', () => {
  it('validates on submit and focuses the first invalid field', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<RequirementForm submitLabel='Add role' onSubmit={onSubmit} />);

    // focusOnMount puts focus on the first field; submit empty.
    await user.click(screen.getByRole('button', { name: 'Add role' }));

    const role = screen.getByLabelText(/Role name/);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(role).toHaveFocus();
    expect(role).toHaveAccessibleDescription('Role name is required');
  });

  it('reports a cleared number field instead of turning it into 0', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<RequirementForm submitLabel='Add role' onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/Role name/), 'Engineer');
    await user.clear(screen.getByLabelText(/Allocation/));
    await user.click(screen.getByRole('button', { name: 'Add role' }));

    expect(onSubmit).not.toHaveBeenCalled();
    const allocation = screen.getByLabelText(/Allocation/);
    expect(allocation).toHaveAttribute('aria-invalid', 'true');
    expect(allocation).toHaveFocus();
  });

  it('keeps ids unique when two forms are mounted (add + edit)', () => {
    render(
      <>
        <RequirementForm submitLabel='Add role' onSubmit={vi.fn()} />
        <RequirementForm submitLabel='Save' onSubmit={vi.fn()} />
      </>,
    );
    const ids = screen.getAllByLabelText(/Role name/).map((el) => el.id);
    expect(new Set(ids).size).toBe(2);
  });

  it('submits parsed numbers when valid', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<RequirementForm submitLabel='Add role' onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/Role name/), 'Engineer');
    await user.click(screen.getByRole('button', { name: 'Add role' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        roleName: 'Engineer',
        headcount: 1,
        allocationPercent: 100,
      }),
    );
  });
});
