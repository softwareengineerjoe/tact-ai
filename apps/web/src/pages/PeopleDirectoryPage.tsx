import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { PlusIcon, UploadIcon } from '@/components/icons';
import { PageHeader, PermissionGate } from '@/components/shared';
import { Button, buttonClasses } from '@/components/ui';
import { PeopleDirectoryContainer, PersonFormDialog } from '@/features/people';

export function PeopleDirectoryPage() {
  const [adding, setAdding] = useState(false);
  const navigate = useNavigate();

  return (
    <section aria-labelledby='people-title'>
      <PageHeader
        id='people-title'
        title='People'
        description='Everyone in your organization. Open a person to see their work, allocation and feedback.'
        actions={
          <PermissionGate permission='people.edit'>
            <Link to='/imports' className={buttonClasses({ variant: 'secondary' })}>
              <UploadIcon aria-hidden className='h-4 w-4' />
              Import people
            </Link>
            <Button
              variant='primary'
              icon={<PlusIcon aria-hidden className='h-4 w-4' />}
              onClick={() => setAdding(true)}
            >
              Add person
            </Button>
          </PermissionGate>
        }
      />
      <PeopleDirectoryContainer onAddPerson={() => setAdding(true)} />
      <PermissionGate permission='people.edit'>
        <PersonFormDialog
          open={adding}
          mode='create'
          onClose={() => setAdding(false)}
          onCreated={(person) => navigate(`/people/${person.id}`)}
        />
      </PermissionGate>
    </section>
  );
}
