import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { CreateProjectForm } from './CreateProjectForm';

describe('CreateProjectForm', () => {
  it('marks the name as required but leaves Submit enabled on an empty form', () => {
    render(<CreateProjectForm onSubmit={vi.fn()} />);
    expect(screen.getByLabelText(/Project name/)).toBeRequired();
    expect(screen.getByRole('button', { name: 'Create project' })).toBeEnabled();
  });

  it('validates on submit: shows the error, links it, and focuses the field', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<CreateProjectForm onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: 'Create project' }));

    const name = screen.getByLabelText(/Project name/);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(name).toHaveFocus();
    expect(name).toHaveAccessibleDescription('Project name is required');
  });

  it('submits trimmed values once valid', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<CreateProjectForm onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText(/Project name/), '  Atlas ');
    await user.click(screen.getByRole('button', { name: 'Create project' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Atlas', priority: 'medium' }),
    );
  });

  it('gives every instance its own ids', () => {
    render(
      <>
        <CreateProjectForm onSubmit={vi.fn()} />
        <CreateProjectForm onSubmit={vi.fn()} />
      </>,
    );
    const ids = screen
      .getAllByLabelText(/Project name/)
      .map((input) => input.id);
    expect(new Set(ids).size).toBe(2);
  });
});
