import { useState, type Ref } from 'react';

import { Button, Field, Input, Select, Textarea } from '@/components/ui';
import type { Project } from '@/features/projects';
import type { CreateTicketInput, TicketPriority, TicketType } from '@/features/tickets/types';
import { TICKET_PRIORITY_LABELS, TICKET_TYPE_LABELS } from '../utils';

interface CreateTicketFormProps {
  projects: readonly Project[];
  /** Pre-selects this project (e.g. the active project filter). */
  defaultProjectId?: string;
  isPending?: boolean;
  onSubmit: (input: Omit<CreateTicketInput, 'assigneeId'>) => void;
  onCancel: () => void;
  /** Ref for the title input so a parent dialog can focus it on open. */
  titleRef?: Ref<HTMLInputElement>;
}

const TYPES: TicketType[] = ['task', 'user_story', 'bug', 'improvement', 'epic', 'support_issue'];
const PRIORITIES: TicketPriority[] = ['low', 'medium', 'high', 'critical'];

/** Create-ticket form (rendered inside a Dialog). Validates on submit. */
export function CreateTicketForm({
  projects,
  defaultProjectId,
  isPending = false,
  onSubmit,
  onCancel,
  titleRef,
}: CreateTicketFormProps) {
  const [projectId, setProjectId] = useState(
    defaultProjectId && projects.some((p) => p.id === defaultProjectId)
      ? defaultProjectId
      : (projects[0]?.id ?? ''),
  );
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ticketType, setTicketType] = useState<TicketType>('task');
  const [priority, setPriority] = useState<TicketPriority>('medium');
  const [storyPoints, setStoryPoints] = useState('');
  const [titleError, setTitleError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (title.trim() === '') {
      setTitleError('Enter a title for the ticket.');
      event.currentTarget.querySelector<HTMLInputElement>('input[name="title"]')?.focus();
      return;
    }
    if (projectId === '' || isPending) return;
    setTitleError(null);
    onSubmit({
      projectId,
      title: title.trim(),
      description: description.trim() || null,
      ticketType,
      priority,
      storyPoints: storyPoints === '' ? null : Number(storyPoints),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className='space-y-4'>
      <Field label='Project' required>
        {(control) => (
          <Select
            {...control}
            value={projectId}
            onChange={(event) => setProjectId(event.target.value)}
          >
            {projects.length === 0 ? <option value=''>No projects</option> : null}
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <Field label='Title' required error={titleError ?? undefined}>
        {(control) => (
          <Input
            {...control}
            ref={titleRef}
            name='title'
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={240}
          />
        )}
      </Field>

      <Field label='Description' optional>
        {(control) => (
          <Textarea
            {...control}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
          />
        )}
      </Field>

      <div className='grid gap-4 sm:grid-cols-3'>
        <Field label='Type'>
          {(control) => (
            <Select
              {...control}
              value={ticketType}
              onChange={(event) => setTicketType(event.target.value as TicketType)}
            >
              {TYPES.map((type) => (
                <option key={type} value={type}>
                  {TICKET_TYPE_LABELS[type]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label='Priority'>
          {(control) => (
            <Select
              {...control}
              value={priority}
              onChange={(event) => setPriority(event.target.value as TicketPriority)}
            >
              {PRIORITIES.map((value) => (
                <option key={value} value={value}>
                  {TICKET_PRIORITY_LABELS[value]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label='Story points' optional>
          {(control) => (
            <Input
              {...control}
              type='number'
              min={0}
              max={100}
              value={storyPoints}
              onChange={(event) => setStoryPoints(event.target.value)}
            />
          )}
        </Field>
      </div>

      <div className='flex justify-end gap-2 pt-2'>
        <Button variant='ghost' onClick={onCancel} disabled={isPending}>
          Cancel
        </Button>
        <Button type='submit' variant='primary' loading={isPending}>
          {isPending ? 'Saving…' : 'Create ticket'}
        </Button>
      </div>
    </form>
  );
}
