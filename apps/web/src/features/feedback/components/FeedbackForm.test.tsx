import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { FeedbackForm } from './FeedbackForm';

const EMPLOYEES = [{ id: 'e1', display_name: 'Maria Santos' }];

describe('FeedbackForm', () => {
  it('keeps Submit enabled and explains the problem on submit', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <FeedbackForm
        employees={EMPLOYEES}
        submitLabel='Add feedback'
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />,
    );

    const submit = screen.getByRole('button', { name: 'Add feedback' });
    expect(submit).toBeEnabled();
    await user.click(submit);

    const body = screen.getByLabelText(/^Feedback/);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(body).toHaveAttribute('aria-invalid', 'true');
    expect(body).toHaveFocus();
    expect(body).toHaveAccessibleDescription('Feedback is required.');
  });

  it('submits the trimmed body with the chosen employee', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <FeedbackForm
        employees={EMPLOYEES}
        submitLabel='Add feedback'
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText(/^Feedback/), '  Great work  ');
    await user.click(screen.getByRole('button', { name: 'Add feedback' }));

    expect(onSubmit).toHaveBeenCalledWith({
      employeeId: 'e1',
      category: 'recognition',
      visibility: 'manager_only',
      body: 'Great work',
    });
  });
});
