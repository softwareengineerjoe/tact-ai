import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { ticketKeys } from '@/features/tickets/api/ticketKeys';
import { useTransitionTicket } from '@/features/tickets/api/useTransitionTicket';
import type { Ticket, TicketList } from '@/features/tickets/types';

const transition = vi.fn();
vi.mock('@/services/ticketsService', () => ({
  ticketsService: { transition: (input: unknown) => transition(input) },
}));

const ticket = { id: 't1', status: 'ready', blocker_reason: null, version: 0 } as Ticket;
const list = { items: [ticket], total: 1, page: 1, page_size: 100 } as TicketList;

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const key = ticketKeys.list({ pageSize: 100 });
  client.setQueryData(key, list);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, key, wrapper };
}

describe('useTransitionTicket', () => {
  it('moves the ticket in the list cache before the server answers', async () => {
    transition.mockReturnValue(new Promise(() => {}));
    const { client, key, wrapper } = setup();
    const { result } = renderHook(() => useTransitionTicket(), { wrapper });

    act(() => result.current.mutate({ ticketId: 't1', status: 'in_progress', version: 0 }));

    await waitFor(() =>
      expect(client.getQueryData<TicketList>(key)?.items[0]?.status).toBe('in_progress'),
    );
  });

  it('rolls the list back when the server refuses', async () => {
    transition.mockRejectedValue(new Error('conflict'));
    const { client, key, wrapper } = setup();
    const { result } = renderHook(() => useTransitionTicket(), { wrapper });

    act(() => result.current.mutate({ ticketId: 't1', status: 'in_progress', version: 0 }));

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(client.getQueryData<TicketList>(key)?.items[0]?.status).toBe('ready');
  });
});
