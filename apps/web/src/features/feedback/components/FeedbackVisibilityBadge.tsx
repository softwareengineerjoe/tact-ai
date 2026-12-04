import { LockIcon } from '@/components/icons';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import type { FeedbackVisibility } from '@/features/feedback/types';
import { FEEDBACK_VISIBILITY_LABELS } from '../utils';

interface FeedbackVisibilityBadgeProps {
  visibility: FeedbackVisibility;
  className?: string;
}

const TONE: Record<FeedbackVisibility, BadgeTone> = {
  manager_only: 'warning',
  manager_and_employee: 'success',
  project_leadership: 'neutral',
  hr_partner: 'neutral',
};

/** Visibility pill: pairs an icon/dot with the label, never colour alone. */
export function FeedbackVisibilityBadge({
  visibility,
  className,
}: FeedbackVisibilityBadgeProps) {
  const isPrivate = visibility === 'manager_only';
  return (
    <Badge
      tone={TONE[visibility]}
      className={className}
      icon={isPrivate ? <LockIcon className='h-3.5 w-3.5' strokeWidth={2} /> : undefined}
    >
      {FEEDBACK_VISIBILITY_LABELS[visibility]}
    </Badge>
  );
}
