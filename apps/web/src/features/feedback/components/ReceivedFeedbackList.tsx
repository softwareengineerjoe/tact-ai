import { CheckIcon } from '@/components/icons';
import { Button } from '@/components/ui/Button';
import { FeedbackVisibilityBadge } from './FeedbackVisibilityBadge';
import { FEEDBACK_CATEGORY_LABELS, FEEDBACK_STATUS_LABELS } from '../utils';
import { MetaItem, MetaRow } from '@/components/ui';
import { Card } from '@/components/ui/Card';
import type { Feedback } from '@/features/feedback/types';
import { formatDate } from '@/utils/formatDate';

interface ReceivedFeedbackListProps {
  items: readonly Feedback[];
  /** Whether the viewer may acknowledge this entry (the recipient only). */
  canAcknowledge?: (feedback: Feedback) => boolean;
  onAcknowledge?: (feedback: Feedback) => void;
  /** Id of the entry being acknowledged right now (button shows progress). */
  acknowledgingId?: string | null;
}

/**
 * List of feedback an employee received, newest first. Used on the People
 * profile, in the Team Builder and on My work. It never exposes edit/delete;
 * the recipient may acknowledge shared feedback in place. Only entries the
 * caller is authorized to see are listed (privacy is enforced by the backend,
 * MASTER FR-011).
 */
export function ReceivedFeedbackList({
  items,
  canAcknowledge,
  onAcknowledge,
  acknowledgingId = null,
}: ReceivedFeedbackListProps) {
  return (
    <ul className='space-y-3'>
      {items.map((feedback) => (
        <li key={feedback.id}>
          <Card as='article' padding='none' className='flex flex-col gap-2 p-4 shadow-xs'>
            <p className='whitespace-pre-wrap text-body text-fg-body'>{feedback.body}</p>
            <MetaRow wrap
              end={
                <span className='flex items-center gap-2'>
                  <FeedbackVisibilityBadge visibility={feedback.visibility} />
                  {onAcknowledge && canAcknowledge?.(feedback) ? (
                    <Button
                      size='sm'
                      variant='secondary'
                      icon={<CheckIcon className='h-4 w-4' />}
                      loading={acknowledgingId === feedback.id}
                      disabled={acknowledgingId !== null}
                      onClick={() => onAcknowledge(feedback)}
                      aria-label={`Acknowledge feedback from ${formatDate(feedback.created_at)}`}
                    >
                      Acknowledge
                    </Button>
                  ) : null}
                </span>
              }
            >
              <MetaItem chip label='Category'>
                {FEEDBACK_CATEGORY_LABELS[feedback.category]}
              </MetaItem>
              <MetaItem label='Status'>{FEEDBACK_STATUS_LABELS[feedback.status]}</MetaItem>
              <MetaItem label='Date'>{formatDate(feedback.created_at)}</MetaItem>
            </MetaRow>
          </Card>
        </li>
      ))}
    </ul>
  );
}
