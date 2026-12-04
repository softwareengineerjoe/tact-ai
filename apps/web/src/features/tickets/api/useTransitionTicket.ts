import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';

import { ticketsService } from '@/services/ticketsService';
import type { ApiError } from '@/services/httpClient';
import type { Ticket, TicketList, TransitionTicketInput } from '@/features/tickets/types';
import { ticketKeys } from './ticketKeys';

type Snapshot = [QueryKey, TicketList | undefined][];

/**
 * Moves a ticket between statuses. The board updates optimistically (list
 * caches only) and rolls back to the previous snapshot if the server refuses.
 */
export function useTransitionTicket() {
  const queryClient = useQueryClient();
  return useMutation<Ticket, ApiError, TransitionTicketInput, { snapshot: Snapshot }>({
    mutationFn: (input) => ticketsService.transition(input),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: ticketKeys.lists() });
      const snapshot = queryClient.getQueriesData<TicketList>({
        queryKey: ticketKeys.lists(),
      });
      queryClient.setQueriesData<TicketList>({ queryKey: ticketKeys.lists() }, (old) =>
        old
          ? {
              ...old,
              items: old.items.map((ticket) =>
                ticket.id === input.ticketId
                  ? {
                      ...ticket,
                      status: input.status,
                      blocker_reason:
                        input.status === 'blocked'
                          ? (input.blockerReason ?? ticket.blocker_reason)
                          : null,
                    }
                  : ticket,
              ),
            }
          : old,
      );
      return { snapshot };
    },
    onError: (_error, _input, context) => {
      for (const [key, data] of context?.snapshot ?? []) {
        queryClient.setQueryData(key, data);
      }
    },
    onSettled: (_ticket, _error, input) => {
      void queryClient.invalidateQueries({ queryKey: ticketKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: ticketKeys.detail(input.ticketId) });
    },
  });
}
