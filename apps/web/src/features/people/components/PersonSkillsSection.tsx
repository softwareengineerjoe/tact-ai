import { useState } from 'react';

import { EmptyState, ErrorState, LoadingState, PermissionGate } from '@/components/shared';
import { Badge, Button, Card, CardHeader } from '@/components/ui';
import { usePersonSkills } from '@/features/people/api/usePersonDetails';
import { PROFICIENCY_LABEL } from '@/features/people/labels';
import { SkillsEditorDialog } from './SkillsEditorDialog';

interface PersonSkillsSectionProps {
  employeeId: string;
  personName: string;
}

/** Skills list; the "Manage skills" editor needs `people.skills.manage`. */
export function PersonSkillsSection({ employeeId, personName }: PersonSkillsSectionProps) {
  const skills = usePersonSkills(employeeId);
  const [editing, setEditing] = useState(false);

  return (
    <Card as='section' aria-labelledby='person-skills'>
      <CardHeader
        id='person-skills'
        title='Skills'
        action={
          skills.data ? (
            <PermissionGate permission='people.skills.manage'>
              <Button size='sm' variant='secondary' onClick={() => setEditing(true)}>
                Manage skills
              </Button>
            </PermissionGate>
          ) : undefined
        }
      />
      {skills.isPending ? (
        <LoadingState label='Loading skills' variant='cards' />
      ) : skills.isError ? (
        <ErrorState inline error={skills.error} onRetry={() => void skills.refetch()} />
      ) : skills.data.length === 0 ? (
        <EmptyState inline title='No skills recorded yet.' />
      ) : (
        <ul className='flex flex-wrap gap-2'>
          {skills.data.map((skill) => (
            <li
              key={skill.id}
              className='flex items-center gap-2 rounded-md border border-border bg-surface-muted px-3 py-1.5 text-body text-fg'
            >
              <span className='font-medium'>{skill.skill_name}</span>
              <Badge tone='neutral'>{PROFICIENCY_LABEL[skill.proficiency_level]}</Badge>
              {skill.years_of_experience != null ? (
                <span className='text-caption text-fg-muted tabular-nums'>
                  {skill.years_of_experience} {skill.years_of_experience === 1 ? 'year' : 'years'}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {skills.data ? (
        <SkillsEditorDialog
          open={editing}
          onClose={() => setEditing(false)}
          employeeId={employeeId}
          personName={personName}
          skills={skills.data}
        />
      ) : null}
    </Card>
  );
}
