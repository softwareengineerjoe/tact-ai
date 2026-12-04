import { useState } from 'react';

import { PlusIcon } from '@/components/icons';
import { PageHeader, PermissionGate } from '@/components/shared';
import { Button } from '@/components/ui';
import { TicketsContainer } from '@/features/tickets';

export function TicketListPage() {
  const [creating, setCreating] = useState(false);

  return (
    <section aria-labelledby='tickets-title'>
      <PageHeader
        id='tickets-title'
        title='Tickets'
        description='Tickets across your projects.'
        actions={
          <PermissionGate permission='tickets.create'>
            <Button
              variant='primary'
              icon={<PlusIcon className='h-4 w-4' />}
              onClick={() => setCreating(true)}
            >
              New ticket
            </Button>
          </PermissionGate>
        }
      />
      <TicketsContainer creating={creating} onCreatingChange={setCreating} />
    </section>
  );
}
