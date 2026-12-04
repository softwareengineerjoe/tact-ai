import { useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { useSession } from '@/app/auth/useSession';

import { EmptyState, ErrorState, ForbiddenState, LoadingState, toast } from '@/components/shared';
import { Dialog } from '@/components/ui';
import { useProjects } from '@/features/projects';
import { useTickets } from '@/features/tickets/api/useTickets';
import { useTicket } from '@/features/tickets/api/useTicket';
import { useCreateTicket } from '@/features/tickets/api/useCreateTicket';
import { useTransitionTicket } from '@/features/tickets/api/useTransitionTicket';
import { useCommentTicket } from '@/features/tickets/api/useCommentTicket';
import { TicketBoard } from '@/features/tickets/components/TicketBoard';
import {
  TicketFilters,
  type TicketFilterValues,
} from '@/features/tickets/components/TicketFilters';
import { TicketSummary } from '@/features/tickets/components/TicketSummary';
import { CreateTicketForm } from '@/features/tickets/components/CreateTicketForm';
import { TicketDetailDialog } from '@/features/tickets/components/TicketDetailDialog';
import { isTicketOverdue, movedMessage } from '@/features/tickets/utils';
import type {
  CreateTicketInput,
  Ticket,
  TicketPriority,
  TicketStatus,
} from '@/features/tickets/types';

interface TicketsContainerProps {
  /** The "New ticket" dialog is controlled by the page so its header owns the button. */
  creating: boolean;
  onCreatingChange: (creating: boolean) => void;
}

/**
 * Owns the global ticket board: data, filters, the create dialog, and the
 * detail drawer. The project filter lives in the URL (`?project=<id>`) so
 * other pages can deep-link to it and it survives a reload.
 */
export function TicketsContainer({ creating, onCreatingChange }: TicketsContainerProps) {
  const tickets = useTickets({ pageSize: 100 });
  const projects = useProjects({ pageSize: 100 });
  const [searchParams, setSearchParams] = useSearchParams();

  const [openTicketId, setOpenTicketId] = useState<string | null>(null);
  // Set when a board move to Blocked hands off to the drawer's reason field.
  const [blockFlow, setBlockFlow] = useState(false);
  const { employee } = useSession();
  // A team member opens on their own tickets; others see everything.
  const [assignedToMe, setAssignedToMe] = useState(Boolean(employee));
  const [search, setSearch] = useState('');
  const [priority, setPriority] = useState<TicketPriority | ''>('');
  const titleRef = useRef<HTMLInputElement>(null);

  const detail = useTicket(openTicketId);
  const create = useCreateTicket();
  const transition = useTransitionTicket();
  const comment = useCommentTicket();

  const projectItems = useMemo(() => projects.data?.items ?? [], [projects.data?.items]);
  const projectNames = useMemo(
    () => Object.fromEntries(projectItems.map((p) => [p.id, p.name])),
    [projectItems],
  );

  // An unknown id in the URL (stale link) is ignored once projects have loaded.
  const projectParam = searchParams.get('project') ?? '';
  const projectId =
    projectParam !== '' &&
    projects.data !== undefined &&
    !projectItems.some((p) => p.id === projectParam)
      ? ''
      : projectParam;
  const filters: TicketFilterValues = { search, projectId, priority };

  const setFilters = (next: TicketFilterValues) => {
    setSearch(next.search);
    setPriority(next.priority);
    if (next.projectId !== projectParam) {
      const params = new URLSearchParams(searchParams);
      if (next.projectId === '') params.delete('project');
      else params.set('project', next.projectId);
      setSearchParams(params, { replace: true });
    }
  };
  const clearFilters = () => setFilters({ search: '', projectId: '', priority: '' });

  const allTickets = useMemo(() => tickets.data?.items ?? [], [tickets.data?.items]);

  // The tiles describe what the board can show: a team member's own tickets
  // while "Assigned to me" is on.
  const scopedTickets = useMemo(
    () =>
      assignedToMe && employee
        ? allTickets.filter((t) => t.assignee_id === employee.id)
        : allTickets,
    [allTickets, assignedToMe, employee],
  );

  const summary = useMemo(() => {
    const open = scopedTickets.filter(
      (t) => t.status !== 'done' && t.status !== 'cancelled',
    ).length;
    return {
      total: scopedTickets.length,
      open,
      blocked: scopedTickets.filter((t) => t.status === 'blocked').length,
      overdue: scopedTickets.filter((t) => isTicketOverdue(t)).length,
      done: scopedTickets.filter((t) => t.status === 'done').length,
    };
  }, [scopedTickets]);

  const filteredTickets = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return allTickets.filter((ticket) => {
      if (assignedToMe && employee && ticket.assignee_id !== employee.id) {
        return false;
      }
      if (projectId !== '' && ticket.project_id !== projectId) return false;
      if (priority !== '' && ticket.priority !== priority) return false;
      if (needle !== '' && !ticket.title.toLowerCase().includes(needle)) {
        return false;
      }
      return true;
    });
  }, [allTickets, assignedToMe, employee, projectId, priority, search]);

  const handleCreate = (input: Omit<CreateTicketInput, 'assigneeId'>) => {
    create.mutate(
      { ...input, assigneeId: null },
      {
        onSuccess: () => {
          toast.success('Ticket created');
          onCreatingChange(false);
        },
        onError: (error) => toast.error(error.message),
      },
    );
  };

  const handleTransition = (status: TicketStatus, blockerReason?: string) => {
    if (!detail.data) return;
    transition.mutate(
      {
        ticketId: detail.data.id,
        status,
        blockerReason,
        version: detail.data.version,
      },
      {
        onSuccess: () => toast.success('Ticket updated'),
        onError: (error) => toast.error(error.message),
      },
    );
  };

  // Board moves (menu or drag and drop): optimistic, with a toast either way.
  const handleBoardMove = (ticket: Ticket, status: TicketStatus) => {
    transition.mutate(
      { ticketId: ticket.id, status, version: ticket.version },
      {
        onSuccess: () => toast.success(movedMessage(ticket.title, status)),
        onError: (error) => toast.error(`Couldn't move "${ticket.title}": ${error.message}`),
      },
    );
  };

  const openTicket = (ticketId: string | null, blocking = false) => {
    setBlockFlow(blocking);
    setOpenTicketId(ticketId);
  };

  const handleComment = (body: string) => {
    if (!detail.data) return;
    comment.mutate(
      { ticketId: detail.data.id, body },
      {
        onSuccess: () => toast.success('Comment added'),
        onError: (error) => toast.error(error.message),
      },
    );
  };

  if (tickets.isPending) {
    return <LoadingState label='Loading tickets' variant='cards' />;
  }
  if (tickets.isError && tickets.error.status === 403) {
    return <ForbiddenState requiredPermissions={['tickets.view']} />;
  }
  if (tickets.isError) {
    return <ErrorState error={tickets.error} onRetry={() => void tickets.refetch()} />;
  }

  const hasTickets = allTickets.length > 0;
  const isFiltering = search !== '' || projectId !== '' || priority !== '';

  return (
    <div className='space-y-4'>
      {hasTickets ? (
        <>
          <div className='flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'>
            <TicketFilters
              values={filters}
              projects={projectItems}
              onChange={setFilters}
              onClear={clearFilters}
              assignedToMe={
                employee ? { value: assignedToMe, onChange: setAssignedToMe } : undefined
              }
            />
            <TicketSummary {...summary} />
          </div>

          {filteredTickets.length > 0 ? (
            <TicketBoard
              tickets={filteredTickets}
              onOpen={(id) => openTicket(id)}
              projectNames={projectId === '' ? projectNames : undefined}
              openTicketId={openTicketId}
              onMove={handleBoardMove}
              onBlock={(id) => openTicket(id, true)}
            />
          ) : (
            <EmptyState
              title={
                assignedToMe && !isFiltering
                  ? 'No tickets are assigned to you'
                  : 'No matching tickets'
              }
              description={
                assignedToMe && !isFiltering
                  ? 'Untick "Assigned to me" to see every ticket on your projects.'
                  : isFiltering
                    ? 'Try adjusting your search or filters.'
                    : 'Nothing to show.'
              }
              action={
                assignedToMe && !isFiltering
                  ? {
                      label: 'Show all tickets',
                      onClick: () => setAssignedToMe(false),
                    }
                  : { label: 'Clear filters', onClick: clearFilters }
              }
            />
          )}
        </>
      ) : (
        <EmptyState
          title='No tickets yet'
          description='Create your first ticket to start tracking work.'
          action={{
            label: 'New ticket',
            onClick: () => onCreatingChange(true),
            permission: 'tickets.create',
          }}
        />
      )}

      <Dialog
        open={creating}
        onClose={() => onCreatingChange(false)}
        title='New ticket'
        initialFocusRef={titleRef}
        dismissible={!create.isPending}
        className='max-w-xl'
      >
        <CreateTicketForm
          projects={projectItems}
          defaultProjectId={projectId}
          isPending={create.isPending}
          onSubmit={handleCreate}
          onCancel={() => onCreatingChange(false)}
          titleRef={titleRef}
        />
      </Dialog>

      <TicketDetailDialog
        open={openTicketId !== null}
        ticket={detail.data}
        isLoading={detail.isPending}
        error={detail.isError ? detail.error : null}
        onRetry={() => void detail.refetch()}
        isTransitioning={transition.isPending}
        isCommenting={comment.isPending}
        startBlocking={blockFlow}
        onTransition={handleTransition}
        onComment={handleComment}
        onClose={() => openTicket(null)}
      />
    </div>
  );
}
