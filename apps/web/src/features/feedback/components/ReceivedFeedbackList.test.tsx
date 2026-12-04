import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ReceivedFeedbackList } from '@/features/feedback/components/ReceivedFeedbackList';
import type { Feedback } from '@/features/feedback/types';
import { canAcknowledgeFeedback } from '@/features/feedback/utils';

function makeFeedback(overrides: Partial<Feedback>): Feedback {
  return {
    id: '11111111-1111-1111-1111-111111111111',
    organization_id: 'o1',
    project_id: 'p1',
    employee_id: 'e1',
    author_id: 'a1',
    category: 'recognition',
    visibility: 'manager_and_employee',
    body: 'Great work on the API.',
    status: 'submitted',
    version: 0,
    created_at: '2026-09-01T08:00:00.000Z',
    updated_at: '2026-09-01T08:00:00.000Z',
    employee_name: 'Maria Santos',
    is_private: false,
    ...overrides,
  };
}

describe('ReceivedFeedbackList', () => {
  it('renders each entry with its category, body, and visibility', () => {
    render(
      <ReceivedFeedbackList
        items={[
          makeFeedback({ id: 'a', body: 'Shipped the release.' }),
          makeFeedback({
            id: 'b',
            body: 'Mentored two juniors.',
            category: 'coaching',
            visibility: 'manager_only',
          }),
        ]}
      />,
    );

    expect(screen.getByText('Shipped the release.')).toBeInTheDocument();
    expect(screen.getByText('Mentored two juniors.')).toBeInTheDocument();
    expect(screen.getByText('Recognition')).toBeInTheDocument();
    expect(screen.getByText('Coaching')).toBeInTheDocument();
    expect(screen.getByText('Manager only')).toBeInTheDocument();
  });

  it('exposes no edit, delete, or acknowledge actions (read-only)', () => {
    render(<ReceivedFeedbackList items={[makeFeedback({ id: 'a' })]} />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('offers Acknowledge only where the caller may acknowledge, and calls back', async () => {
    const onAcknowledge = vi.fn();
    const open = makeFeedback({ id: 'a' });
    const done = makeFeedback({ id: 'b', status: 'acknowledged' });
    render(
      <ReceivedFeedbackList
        items={[open, done]}
        canAcknowledge={(f) => canAcknowledgeFeedback(f, 'e1', true)}
        onAcknowledge={onAcknowledge}
      />,
    );
    const buttons = screen.getAllByRole('button', { name: /Acknowledge feedback/ });
    expect(buttons).toHaveLength(1);
    await userEvent.click(buttons[0]!);
    expect(onAcknowledge).toHaveBeenCalledWith(open);
  });

  it('shows no Acknowledge without a handler (read-only views)', () => {
    render(<ReceivedFeedbackList items={[makeFeedback({ id: 'a' })]} />);
    expect(screen.queryByRole('button', { name: /Acknowledge/ })).not.toBeInTheDocument();
  });
});

describe('canAcknowledgeFeedback', () => {
  it('allows only the recipient, with permission, on open shared feedback', () => {
    const f = makeFeedback({});
    expect(canAcknowledgeFeedback(f, 'e1', true)).toBe(true);
    expect(canAcknowledgeFeedback(f, 'someone-else', true)).toBe(false);
    expect(canAcknowledgeFeedback(f, null, true)).toBe(false);
    expect(canAcknowledgeFeedback(f, 'e1', false)).toBe(false);
    expect(canAcknowledgeFeedback(makeFeedback({ visibility: 'manager_only' }), 'e1', true)).toBe(false);
    expect(canAcknowledgeFeedback(makeFeedback({ status: 'closed' }), 'e1', true)).toBe(false);
  });
});
