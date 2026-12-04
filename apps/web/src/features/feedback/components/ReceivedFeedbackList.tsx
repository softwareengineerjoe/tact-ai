import { FeedbackVisibilityBadge } from './FeedbackVisibilityBadge';
import { FEEDBACK_CATEGORY_LABELS, FEEDBACK_STATUS_LABELS } from '../utils';
import { MetaItem, MetaRow } from '@/components/ui';
import { Card } from '@/components/ui/Card';
import type { Feedback } from '@/features/feedback/types';
import { formatDate } from '@/utils/formatDate';

interface ReceivedFeedbackListProps {
  items: readonly Feedback[];
}

/**
 * Read-only list of feedback an employee received, newest first. Used on the
 * People profile and in the Team Builder — it never exposes edit/delete actions
 * and only shows entries the caller is authorized to see (privacy is enforced
 * by the backend, MASTER FR-011).
 */
export function ReceivedFeedbackList({ items }: ReceivedFeedbackListProps) {
  return (
    <ul className='space-y-3'>
      {items.map((feedback) => (
        <li key={feedback.id}>
          <Card as='article' padding='none' className='flex flex-col gap-2 p-4 shadow-xs'>
            <p className='whitespace-pre-wrap text-body text-fg-body'>{feedback.body}</p>
            <MetaRow end={<FeedbackVisibilityBadge visibility={feedback.visibility} />}>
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
