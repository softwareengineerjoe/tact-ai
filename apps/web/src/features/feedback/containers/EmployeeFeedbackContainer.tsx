import { useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/app/auth/useSession';
import {
  EmptyState,
  ErrorState,
  ForbiddenState,
  LoadingState,
  toast,
} from '@/components/shared';
import { useAcknowledgeFeedback } from '@/features/feedback/api/useAcknowledgeFeedback';
import { feedbackKeys } from '@/features/feedback/api/feedbackKeys';
import { canAcknowledgeFeedback } from '@/features/feedback/utils';
import { useHasPermission } from '@/hooks/usePermissions';
import { useEmployeeFeedback } from '@/features/feedback/api/useEmployeeFeedback';
import { ReceivedFeedbackList } from '@/features/feedback/components/ReceivedFeedbackList';

interface EmployeeFeedbackContainerProps {
  employeeId: string;
  /** Optional label used in the empty state, e.g. the employee's name. */
  employeeName?: string;
}

/**
 * Owns the data-fetch lifecycle for the feedback an employee received. Reused on
 * the People profile and in the Team Builder so managers see the same, privacy-
 * filtered history in both places (FRONTEND_STANDARDS §13A).
 */
export function EmployeeFeedbackContainer({
  employeeId,
  employeeName,
}: EmployeeFeedbackContainerProps) {
  const { data, isPending, isError, error, refetch } =
    useEmployeeFeedback(employeeId);
  const { employee } = useSession();
  const has = useHasPermission();
  const queryClient = useQueryClient();
  const acknowledge = useAcknowledgeFeedback();
  const isSelf = employeeName === 'You';

  if (isPending)
    return (
      <LoadingState label='Loading feedback' variant='skeleton' rows={2} />
    );
  if (isError && error.status === 403) {
    return <ForbiddenState requiredPermissions={['feedback.view_shared']} />;
  }
  if (isError)
    return <ErrorState error={error} onRetry={() => void refetch()} />;
  if (data.length === 0) {
    return (
      <EmptyState
        title='No feedback yet'
        description={
          isSelf
            ? 'Feedback your managers share with you will show up here.'
            : employeeName
              ? `${employeeName} has not received any feedback you can view.`
              : 'This employee has not received any feedback you can view.'
        }
      />
    );
  }

  return (
    <ReceivedFeedbackList
      items={data}
      canAcknowledge={(feedback) =>
        canAcknowledgeFeedback(feedback, employee?.id, has('feedback.acknowledge'))
      }
      onAcknowledge={(feedback) =>
        acknowledge.mutate(
          { feedbackId: feedback.id, projectId: feedback.project_id },
          {
            onSuccess: () => {
              void queryClient.invalidateQueries({ queryKey: feedbackKeys.employee(employeeId) });
              toast.success('Feedback acknowledged');
            },
            onError: (err) => toast.error(err.message),
          },
        )
      }
      acknowledgingId={acknowledge.isPending ? (acknowledge.variables?.feedbackId ?? null) : null}
    />
  );
}
