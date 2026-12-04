import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { SessionContext, type Session } from '@/app/auth/useSession';
import { TicketBoard } from '@/features/tickets/components/TicketBoard';
import type { Ticket } from '@/features/tickets/types';
import { ALLOWED_NEXT } from '@/features/tickets/utils';

const readOnly: Session = {
  userId: 'u1',
  organizationId: 'o1',
  roles: ['team_member'],
  permissions: ['tickets.view'],
};
const canMove: Session = {
  ...readOnly,
  roles: ['project_manager'],
  permissions: ['tickets.view', 'tickets.transition'],
};

function renderAs(session: Session, ui: ReactElement) {
  return render(<SessionContext.Provider value={session}>{ui}</SessionContext.Provider>);
}

function makeTicket(overrides: Partial<Ticket>): Ticket {
  return {
    id: crypto.randomUUID(),
    organization_id: '00000000-0000-0000-0000-000000000001',
    project_id: '00000000-0000-0000-0000-000000000002',
    title: 'Sample ticket',
    description: null,
    ticket_type: 'task',
    status: 'backlog',
    priority: 'medium',
    assignee_id: null,
    reviewer_id: null,
    story_points: null,
    due_date: null,
    blocker_reason: null,
    version: 0,
    created_at: '2026-09-01T08:00:00.000Z',
    updated_at: '2026-09-01T08:00:00.000Z',
    assignee_name: null,
    reviewer_name: null,
    ...overrides,
  };
}

describe('TicketBoard', () => {
  it('groups tickets under their status columns', () => {
    const tickets = [
      makeTicket({ title: 'Backlog item', status: 'backlog' }),
      makeTicket({ title: 'Doing it', status: 'in_progress' }),
    ];
    renderAs(readOnly, <TicketBoard tickets={tickets} onOpen={() => {}} />);

    expect(screen.getByText('Backlog item')).toBeInTheDocument();
    expect(screen.getByText('Doing it')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'In progress' })).toBeInTheDocument();
  });

  it('opens a ticket when its card is clicked', async () => {
    const onOpen = vi.fn();
    const ticket = makeTicket({ title: 'Click me' });
    renderAs(readOnly, <TicketBoard tickets={[ticket]} onOpen={onOpen} />);

    screen.getByText('Click me').click();
    expect(onOpen).toHaveBeenCalledWith(ticket.id);
  });

  it('shows only lanes with tickets until empty columns are revealed', async () => {
    const tickets = [
      makeTicket({ title: 'Stuck', status: 'blocked' }),
      makeTicket({ title: 'Doing it', status: 'in_progress' }),
    ];
    renderAs(readOnly, <TicketBoard tickets={tickets} onOpen={() => {}} />);

    expect(screen.getByRole('region', { name: 'Blocked' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'In progress' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Done' })).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Show empty columns' }));
    expect(screen.getByRole('region', { name: 'Done' })).toBeInTheDocument();
    expect(screen.getAllByRole('region')).toHaveLength(6);

    await userEvent.click(screen.getByRole('button', { name: 'Hide empty columns' }));
    expect(screen.queryByRole('region', { name: 'Done' })).toBeNull();
  });

  it('renders a compact card with accessible labels for every glyph', () => {
    const ticket = makeTicket({
      title: 'Wire up ingestion',
      ticket_type: 'bug',
      priority: 'critical',
      story_points: 5,
      due_date: '2020-01-01T00:00:00.000Z',
      assignee_name: 'Maria Santos',
    });
    renderAs(
      readOnly,
      <TicketBoard tickets={[ticket]} onOpen={() => {}} projectNames={{ [ticket.project_id]: 'Project Helios' }} />,
    );

    const card = screen.getByRole('button', { name: /Wire up ingestion/ });
    expect(card).toHaveTextContent('Type: Bug');
    expect(card).toHaveTextContent('Critical priority');
    expect(card).toHaveTextContent('Story points: 5 pts');
    expect(card).toHaveTextContent('Overdue · Jan 1, 2020');
    expect(card).toHaveTextContent('Assignee: Maria S.');
    expect(card).toHaveTextContent('Project: Helios');
    // One button, nothing interactive nested inside it.
    expect(card.querySelector('button, a, input')).toBeNull();
  });

  it('marks unassigned tickets and hides the project chip without a name lookup', () => {
    renderAs(readOnly, <TicketBoard tickets={[makeTicket({ title: 'Loose end' })]} onOpen={() => {}} />);
    const card = screen.getByRole('button', { name: /Loose end/ });
    expect(card).toHaveTextContent('Unassigned');
    expect(card).not.toHaveTextContent('Project:');
  });

  it('spells out due dates and shows the reviewer only while in review', () => {
    const soon = new Date(Date.now() + 86_400_000).toISOString();
    const review = makeTicket({
      title: 'Needs eyes',
      status: 'in_review',
      due_date: soon,
      reviewer_name: 'Priya Nair',
    });
    const done = makeTicket({ title: 'Shipped', status: 'done', reviewer_name: 'Priya Nair' });
    renderAs(readOnly, <TicketBoard tickets={[review, done]} onOpen={() => {}} />);

    const reviewCard = screen.getByRole('button', { name: /Needs eyes/ });
    expect(reviewCard).toHaveTextContent('Due tomorrow');
    expect(reviewCard).toHaveTextContent('Review: P. Nair');
    expect(screen.getByRole('button', { name: /Shipped/ })).not.toHaveTextContent('Review:');
  });

  it('shows the blocker reason on a blocked card', () => {
    const ticket = makeTicket({ status: 'blocked', blocker_reason: 'Waiting on API keys' });
    renderAs(readOnly, <TicketBoard tickets={[ticket]} onOpen={() => {}} />);
    expect(screen.getByRole('button', { name: /Waiting on API keys/ })).toHaveTextContent(
      'Blocked: Waiting on API keys',
    );
  });

  it('gives read-only roles no move menu and no drag handle', () => {
    renderAs(
      readOnly,
      <TicketBoard tickets={[makeTicket({ title: 'Look only' })]} onOpen={() => {}} onMove={vi.fn()} />,
    );
    expect(screen.queryByRole('button', { name: /More actions/ })).toBeNull();
    expect(screen.getByRole('button', { name: /Look only/ })).not.toHaveAttribute('draggable');
  });

  it('lists exactly the allowed next statuses in the move menu', async () => {
    const ticket = makeTicket({ title: 'End-to-end test suite', status: 'ready' });
    renderAs(canMove, <TicketBoard tickets={[ticket]} onOpen={() => {}} onMove={vi.fn()} />);

    await userEvent.click(
      screen.getByRole('button', { name: 'More actions for End-to-end test suite' }),
    );
    const items = within(screen.getByRole('menu'))
      .getAllByRole('menuitem')
      .map((item) => item.textContent);
    expect(ALLOWED_NEXT.ready).toEqual(['in_progress', 'backlog', 'cancelled']);
    expect(items).toEqual(['Open', 'In progress', 'Backlog', 'Cancel ticket']);
  });

  it('moves a ticket from the menu and hands Blocked off to the drawer', async () => {
    const onMove = vi.fn();
    const onBlock = vi.fn();
    const ready = makeTicket({ title: 'A', status: 'ready' });
    const doing = makeTicket({ title: 'B', status: 'in_progress' });
    renderAs(
      canMove,
      <TicketBoard tickets={[ready, doing]} onOpen={() => {}} onMove={onMove} onBlock={onBlock} />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'More actions for A' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'In progress' }));
    expect(onMove).toHaveBeenCalledWith(ready, 'in_progress');

    await userEvent.click(screen.getByRole('button', { name: 'More actions for B' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Block…' }));
    expect(onBlock).toHaveBeenCalledWith(doing.id);
    expect(onMove).toHaveBeenCalledTimes(1);
  });

  it('asks for confirmation before cancelling from the menu', async () => {
    const onMove = vi.fn();
    const ticket = makeTicket({ title: 'Doomed', status: 'backlog' });
    renderAs(canMove, <TicketBoard tickets={[ticket]} onOpen={() => {}} onMove={onMove} />);

    await userEvent.click(screen.getByRole('button', { name: 'More actions for Doomed' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Cancel ticket' }));
    expect(onMove).not.toHaveBeenCalled();

    const dialog = screen.getByRole('dialog', { name: 'Cancel this ticket?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel ticket' }));
    expect(onMove).toHaveBeenCalledWith(ticket, 'cancelled');
  });

  describe('drag and drop', () => {
    const dataTransfer = () => ({ setData: vi.fn(), effectAllowed: '', dropEffect: '' });

    function setup() {
      const onMove = vi.fn();
      const onBlock = vi.fn();
      const ticket = makeTicket({ title: 'Drag me', status: 'in_progress' });
      renderAs(
        canMove,
        <TicketBoard tickets={[ticket]} onOpen={() => {}} onMove={onMove} onBlock={onBlock} />,
      );
      return { onMove, onBlock, ticket, card: screen.getAllByRole('button', { name: /Drag me/ }).find((b) => b.hasAttribute('draggable'))! };
    }

    it('highlights only the lanes the workflow allows and drops into them', async () => {
      const { onMove, ticket, card } = setup();
      fireEvent.dragStart(card, { dataTransfer: dataTransfer() });

      // In progress -> in review is allowed (and appears even though it is empty).
      const review = await screen.findByRole('region', { name: 'In review' });
      expect(review).toHaveAttribute('data-drop-target', 'true');
      expect(screen.getByRole('region', { name: 'In progress' })).not.toHaveAttribute(
        'data-drop-target',
      );
      expect(screen.queryByRole('region', { name: 'Done' })).toBeNull();

      fireEvent.drop(review, { dataTransfer: dataTransfer() });
      expect(onMove).toHaveBeenCalledWith(ticket, 'in_review');
    });

    it('ignores drops on lanes the workflow does not allow', async () => {
      const { onMove, card } = setup();
      fireEvent.dragStart(card, { dataTransfer: dataTransfer() });
      await screen.findByRole('region', { name: 'In review' });

      fireEvent.drop(screen.getByRole('region', { name: 'In progress' }));
      expect(onMove).not.toHaveBeenCalled();
    });

    it('opens the block flow instead of moving when dropped on Blocked', async () => {
      const { onMove, onBlock, ticket, card } = setup();
      fireEvent.dragStart(card, { dataTransfer: dataTransfer() });
      const blocked = await screen.findByRole('region', { name: 'Blocked' });

      fireEvent.drop(blocked);
      expect(onBlock).toHaveBeenCalledWith(ticket.id);
      expect(onMove).not.toHaveBeenCalled();
    });

    it('clears the highlights when the drag ends', async () => {
      const { card } = setup();
      fireEvent.dragStart(card, { dataTransfer: dataTransfer() });
      await screen.findByRole('region', { name: 'In review' });

      fireEvent.dragEnd(card);
      await waitFor(() => expect(screen.queryByRole('region', { name: 'In review' })).toBeNull());
    });
  });
});
