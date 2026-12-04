import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { SessionContext, type Session } from '@/app/auth/useSession';
import { TicketDetailDialog } from '@/features/tickets/components/TicketDetailDialog';
import type { TicketDetail } from '@/features/tickets/types';

const session: Session = {
  userId: 'u1',
  organizationId: 'o1',
  roles: ['project_manager'],
  permissions: ['tickets.view', 'tickets.transition'],
};

function makeDetail(overrides?: Partial<TicketDetail>): TicketDetail {
  return {
    id: '00000000-0000-0000-0000-000000000001',
    organization_id: 'o1',
    project_id: 'p1',
    title: 'Build ingestion API',
    description: 'Details here.',
    ticket_type: 'task',
    status: 'in_progress',
    priority: 'high',
    assignee_id: null,
    reviewer_id: null,
    story_points: 3,
    due_date: null,
    blocker_reason: null,
    version: 0,
    created_at: '2026-09-01T08:00:00.000Z',
    updated_at: '2026-09-01T08:00:00.000Z',
    assignee_name: 'Maria Santos',
    reviewer_name: null,
    comments: [],
    activity: [],
    ...overrides,
  } as TicketDetail;
}

function Harness({
  ticket,
  value = session,
  onTransition = vi.fn(),
  onComment = vi.fn(),
}: {
  ticket?: TicketDetail;
  value?: Session;
  onTransition?: (status: string, reason?: string) => void;
  onComment?: (body: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <SessionContext.Provider value={value}>
      <button type='button' onClick={() => setOpen(true)}>
        Open ticket
      </button>
      <TicketDetailDialog
        open={open}
        ticket={ticket}
        isLoading={!ticket}
        isTransitioning={false}
        isCommenting={false}
        onTransition={onTransition}
        onComment={onComment}
        onClose={() => setOpen(false)}
      />
    </SessionContext.Provider>
  );
}

describe('TicketDetailDialog', () => {
  it('closes on Escape and returns focus to the opener', async () => {
    render(<Harness ticket={makeDetail()} />);
    const opener = screen.getByRole('button', { name: 'Open ticket' });
    await userEvent.click(opener);

    expect(screen.getByRole('dialog', { name: 'Build ingestion API' })).toBeInTheDocument();

    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(opener).toHaveFocus();
  });

  it('shows a loading state inside the drawer while the ticket loads', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Open ticket' }));

    const dialog = screen.getByRole('dialog', { name: 'Ticket details' });
    expect(dialog).toHaveTextContent(/loading ticket/i);
  });

  const openDrawer = () => userEvent.click(screen.getByRole('button', { name: 'Open ticket' }));

  it.each([
    ['backlog', 'Mark ready'],
    ['ready', 'Start progress'],
    ['in_progress', 'Send to review'],
    ['in_review', 'Mark done'],
    ['blocked', 'Unblock'],
  ] as const)('offers "%s" tickets the primary action "%s"', async (status, label) => {
    const onTransition = vi.fn();
    render(<Harness ticket={makeDetail({ status })} onTransition={onTransition} />);
    await openDrawer();

    await userEvent.click(screen.getByRole('button', { name: label }));
    expect(onTransition).toHaveBeenCalledTimes(1);
  });

  it('has no primary action for finished tickets', async () => {
    render(<Harness ticket={makeDetail({ status: 'done' })} />);
    await openDrawer();
    expect(screen.queryByRole('button', { name: /Change status/ })).toBeNull();
    expect(screen.getByText(/No further status changes/)).toBeInTheDocument();
  });

  it('shows the workflow stepper with the current step', async () => {
    render(<Harness ticket={makeDetail({ status: 'in_review' })} />);
    await openDrawer();
    const steps = within(screen.getByRole('list', { name: 'Workflow progress' })).getAllByRole(
      'listitem',
    );
    expect(steps).toHaveLength(5);
    expect(steps[3]).toHaveAttribute('aria-current', 'step');
    expect(steps[0]).toHaveTextContent('Backlog (completed)');
    expect(steps[4]).toHaveTextContent('Done (upcoming)');
  });

  it('lists every allowed transition in the status menu', async () => {
    const onTransition = vi.fn();
    render(<Harness ticket={makeDetail({ status: 'in_progress' })} onTransition={onTransition} />);
    await openDrawer();

    await userEvent.click(screen.getByRole('button', { name: /Change status/ }));
    const items = within(screen.getByRole('menu'))
      .getAllByRole('menuitem')
      .map((item) => item.textContent);
    expect(items).toEqual(['In review', 'Block…', 'Cancel ticket']);

    await userEvent.click(screen.getByRole('menuitem', { name: 'In review' }));
    expect(onTransition).toHaveBeenCalledWith('in_review');
  });

  it('shows no buttons, only the stepper and a note, without transition permission', async () => {
    const viewer: Session = { ...session, permissions: ['tickets.view'] };
    render(<Harness ticket={makeDetail()} value={viewer} />);
    await openDrawer();

    const dialog = screen.getByRole('dialog');
    expect(screen.getByRole('list', { name: 'Workflow progress' })).toBeInTheDocument();
    expect(screen.getByText(/You can view this ticket/)).toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: 'Send to review' })).toBeNull();
    expect(within(dialog).queryByRole('button', { name: /Change status/ })).toBeNull();
  });

  it('requires a blocker reason before blocking', async () => {
    const onTransition = vi.fn();
    render(<Harness ticket={makeDetail({ status: 'in_progress' })} onTransition={onTransition} />);
    await openDrawer();

    await userEvent.click(screen.getByRole('button', { name: /Change status/ }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Block…' }));
    expect(screen.getByLabelText(/Blocker reason/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Block ticket' }));
    expect(onTransition).not.toHaveBeenCalled();
    expect(screen.getByText(/Enter a reason/)).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText(/Blocker reason/), 'Waiting on keys');
    await userEvent.click(screen.getByRole('button', { name: 'Block ticket' }));
    expect(onTransition).toHaveBeenCalledWith('blocked', 'Waiting on keys');
  });

  it('asks for confirmation before cancelling', async () => {
    const onTransition = vi.fn();
    render(<Harness ticket={makeDetail({ status: 'ready' })} onTransition={onTransition} />);
    await openDrawer();

    await userEvent.click(screen.getByRole('button', { name: /Change status/ }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Cancel ticket' }));
    expect(onTransition).not.toHaveBeenCalled();

    const confirm = screen.getByRole('dialog', { name: 'Cancel this ticket?' });
    await userEvent.click(within(confirm).getByRole('button', { name: 'Cancel ticket' }));
    expect(onTransition).toHaveBeenCalledWith('cancelled');
  });

  it('validates an empty comment on submit', async () => {
    const onComment = vi.fn();
    render(<Harness ticket={makeDetail()} onComment={onComment} />);
    await openDrawer();

    await userEvent.click(screen.getByRole('button', { name: 'Comment' }));
    expect(onComment).not.toHaveBeenCalled();
    expect(screen.getByText('Write a comment before posting.')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Add a comment'), 'Looks good');
    await userEvent.click(screen.getByRole('button', { name: 'Comment' }));
    expect(onComment).toHaveBeenCalledWith('Looks good');
  });
});
