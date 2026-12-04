import type {
  Feedback,
  FeedbackCategory,
  FeedbackStatus,
  FeedbackVisibility,
} from '@/features/feedback/types';

export const FEEDBACK_CATEGORY_LABELS: Record<FeedbackCategory, string> = {
  recognition: 'Recognition',
  strength: 'Strength',
  improvement_area: 'Improvement area',
  coaching: 'Coaching',
  project_contribution: 'Project contribution',
  follow_up: 'Follow-up',
};

export const FEEDBACK_VISIBILITY_LABELS: Record<FeedbackVisibility, string> = {
  manager_only: 'Manager only',
  manager_and_employee: 'Manager and employee',
  project_leadership: 'Project leadership',
  hr_partner: 'HR partner',
};

export const FEEDBACK_STATUS_LABELS: Record<FeedbackStatus, string> = {
  draft: 'Draft',
  submitted: 'Submitted',
  shared: 'Shared',
  acknowledged: 'Acknowledged',
  closed: 'Closed',
};

/**
 * Only the person the feedback is about can acknowledge it, and only shared
 * feedback that is still open (the API enforces the same rule).
 */
export function canAcknowledgeFeedback(
  feedback: Feedback,
  employeeId: string | null | undefined,
  hasAcknowledgePermission: boolean,
): boolean {
  return (
    Boolean(employeeId) &&
    employeeId === feedback.employee_id &&
    hasAcknowledgePermission &&
    feedback.visibility !== 'manager_only' &&
    feedback.status !== 'acknowledged' &&
    feedback.status !== 'closed'
  );
}
