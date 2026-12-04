import { useSession } from '@/app/auth/useSession';
import { CheckIcon } from '@/components/icons';
import {
  Avatar,
  Button,
  CardActionsMenu,
  MenuItem,
  MenuSeparator,
  MetaItem,
  MetaRow,
} from '@/components/ui';
import { Card } from '@/components/ui/Card';
import { useHasPermission } from '@/hooks/usePermissions';
import { cn } from '@/utils/cn';
import type { Feedback } from '@/features/feedback/types';
import { formatDate } from '@/utils/formatDate';
import {
  FEEDBACK_CATEGORY_LABELS,
  FEEDBACK_STATUS_LABELS,
  canAcknowledgeFeedback,
} from '../utils';
import { FeedbackVisibilityBadge } from './FeedbackVisibilityBadge';

interface FeedbackCardProps {
  feedback: Feedback;
  isAcknowledging: boolean;
  onAcknowledge: (feedback: Feedback) => void;
  onEdit: (feedback: Feedback) => void;
  onDelete: (feedback: Feedback) => void;
}

/**
 * Feedback entry in the shared card language: avatar + name + visibility
 * badge, the note, a one-line meta row, and at most one footer action
 * (Acknowledge, recipient only). Edit/Delete live in the "..." menu.
 */
export function FeedbackCard({
  feedback,
  isAcknowledging,
  onAcknowledge,
  onEdit,
  onDelete,
}: FeedbackCardProps) {
  const { employee } = useSession();
  const has = useHasPermission();
  const canAcknowledge = canAcknowledgeFeedback(
    feedback,
    employee?.id,
    has('feedback.acknowledge'),
  );
  const canEdit = has('feedback.edit');
  const name = feedback.employee_name ?? 'Employee';

  return (
    <Card as='article' padding='none' className='group relative flex flex-col gap-2 p-4 shadow-xs'>
      {/* Phones: the visibility badge always sits under the name, so no name is cut. */}
      <div className={cn('flex flex-wrap items-center gap-x-2 gap-y-1', canEdit && 'pr-6')}>
        <Avatar name={name} size='sm' />
        <h3 className='min-w-0 flex-1 basis-[calc(100%-2.5rem)] truncate text-sm font-medium text-fg sm:basis-20'>{name}</h3>
        <FeedbackVisibilityBadge visibility={feedback.visibility} />
      </div>

      <p className='whitespace-pre-wrap text-body text-fg-body'>{feedback.body}</p>

      <MetaRow wrap
        end={
          canAcknowledge ? (
            <Button
              size='sm'
              variant='secondary'
              icon={<CheckIcon className='h-4 w-4' />}
              onClick={() => onAcknowledge(feedback)}
              disabled={isAcknowledging}
              aria-label={`Acknowledge feedback for ${name}`}
            >
              Acknowledge
            </Button>
          ) : null
        }
      >
        <MetaItem chip label='Category'>
          {FEEDBACK_CATEGORY_LABELS[feedback.category]}
        </MetaItem>
        <MetaItem label='Status'>{FEEDBACK_STATUS_LABELS[feedback.status]}</MetaItem>
        <MetaItem label='Date'>{formatDate(feedback.created_at)}</MetaItem>
      </MetaRow>

      {canEdit ? (
        <CardActionsMenu title={`feedback for ${name}`}>
          <MenuItem onSelect={() => onEdit(feedback)}>Edit feedback</MenuItem>
          <MenuSeparator />
          <MenuItem danger onSelect={() => onDelete(feedback)}>
            Delete feedback
          </MenuItem>
        </CardActionsMenu>
      ) : null}
    </Card>
  );
}
