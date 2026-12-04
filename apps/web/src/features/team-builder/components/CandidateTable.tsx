import { AlertTriangleIcon } from '@/components/icons';
import { PermissionGate } from '@/components/shared';
import { Avatar, Badge, MetaItem, MetaRow, cardAccent } from '@/components/ui';
import { Card } from '@/components/ui/Card';
import { cn } from '@/utils/cn';
import { Button } from '@/components/ui/Button';
import type {
  Assignment,
  RecommendationCandidate,
} from '@/features/team-builder/types';
import { FitScoreBadge } from './FitScoreBadge';
import { MatchedSkill, MissingSkill } from './SkillChips';

interface CandidateTableProps {
  candidates: readonly RecommendationCandidate[];
  pendingEmployeeId?: string;
  /** Current roster status per employee for the selected role, if any. */
  statusByEmployeeId?: ReadonlyMap<string, Assignment['status']>;
  /** Employee ids currently selected for side-by-side comparison. */
  comparedEmployeeIds?: ReadonlySet<string>;
  onToggleCompare?: (employeeId: string) => void;
  onReserve: (candidate: RecommendationCandidate) => void;
  onAssign: (candidate: RecommendationCandidate) => void;
}

const STATUS_LABELS: Record<string, string> = {
  recommended: 'Recommended',
  reserved: 'Reserved',
  pending_approval: 'Pending approval',
  confirmed: 'Confirmed',
  active: 'Active',
};

// Statuses where the candidate is fully staffed and no further action is needed.
const LOCKED_STATUSES = new Set<Assignment['status']>(['confirmed', 'active']);

/**
 * Candidate list in the shared card language: avatar + name + fit badge, the
 * recommendation reason, one meta row (capacity, supervisor, skills matched
 * x/y), skill chips, and a footer with status and the manual Reserve / Assign
 * actions. Pure.
 */
export function CandidateTable({
  candidates,
  pendingEmployeeId,
  statusByEmployeeId,
  comparedEmployeeIds,
  onToggleCompare,
  onReserve,
  onAssign,
}: CandidateTableProps) {
  const showCompare = onToggleCompare !== undefined;
  return (
    <ul className='grid gap-3 lg:grid-cols-2'>
      {candidates.map((candidate) => {
        const isPending = pendingEmployeeId === candidate.employee_id;
        const status = statusByEmployeeId?.get(candidate.employee_id);
        const isLocked = status !== undefined && LOCKED_STATUSES.has(status);
        const isReservedLike = status === 'reserved' || status === 'pending_approval';
        const compared = comparedEmployeeIds?.has(candidate.employee_id) ?? false;
        const required = candidate.matched_skills.length + candidate.missing_skills.length;
        const hasWarnings = candidate.warnings.length > 0;
        return (
          <li key={candidate.employee_id}>
            <Card
              as='article'
              padding='none'
              selected={compared}
              className={cn(
                'flex h-full flex-col gap-2 p-4 shadow-xs',
                cardAccent(hasWarnings ? 'warning' : null),
              )}
            >
              <div className='flex items-center gap-2'>
                {showCompare ? (
                  <label className='flex shrink-0 items-center'>
                    <input
                      type='checkbox'
                      checked={compared}
                      onChange={() => onToggleCompare?.(candidate.employee_id)}
                      className='h-4 w-4 rounded border-border-strong text-primary'
                    />
                    <span className='sr-only'>Compare {candidate.display_name}</span>
                  </label>
                ) : null}
                <Avatar name={candidate.display_name} size='sm' />
                <h3 className='min-w-0 flex-1 truncate text-sm font-medium text-fg'>
                  {candidate.display_name}
                </h3>
                <FitScoreBadge score={candidate.project_fit_score} />
              </div>

              <p className='text-caption text-fg-muted'>{candidate.recommendation_reason}</p>

              {hasWarnings ? (
                <ul className='space-y-1'>
                  {candidate.warnings.map((warning) => (
                    <li
                      key={warning}
                      className='flex items-start gap-1.5 text-caption text-warning'
                    >
                      <AlertTriangleIcon aria-hidden className='mt-px h-3.5 w-3.5 shrink-0' />
                      {warning}
                    </li>
                  ))}
                </ul>
              ) : null}

              <MetaRow>
                <MetaItem chip label='Remaining capacity'>
                  <span className='tabular-nums'>{candidate.remaining_capacity_percent}%</span> free
                </MetaItem>
                <MetaItem chip label='Required skills matched'>
                  <span className='tabular-nums'>
                    {candidate.matched_skills.length} of {required}
                  </span>{' '}
                  skills
                </MetaItem>
                <MetaItem truncate title={candidate.supervisor_name ?? undefined}>
                  {candidate.supervisor_name
                    ? `Reports to ${candidate.supervisor_name}`
                    : 'No supervisor'}
                </MetaItem>
              </MetaRow>

              <div className='flex flex-wrap gap-1'>
                {candidate.matched_skills.map((skill) => (
                  <MatchedSkill key={skill} skill={skill} />
                ))}
                {candidate.missing_skills.map((skill) => (
                  <MissingSkill key={skill} skill={skill} />
                ))}
              </div>

              <PermissionGate permission='team.assign'>
                <div className='mt-auto flex items-center justify-between gap-2 border-t border-border pt-3'>
                  {status !== undefined ? (
                    <Badge tone={isLocked ? 'success' : 'neutral'}>
                      {STATUS_LABELS[status] ?? status}
                    </Badge>
                  ) : (
                    <span />
                  )}
                  <div className='flex items-center gap-2'>
                    {status === undefined ? (
                      <Button
                        size='sm'
                        variant='secondary'
                        onClick={() => onReserve(candidate)}
                        disabled={isPending}
                        aria-label={`Reserve ${candidate.display_name}`}
                      >
                        Reserve
                      </Button>
                    ) : null}
                    {!isLocked ? (
                      <Button
                        size='sm'
                        variant='primary'
                        onClick={() => onAssign(candidate)}
                        disabled={isPending}
                        aria-label={`${isReservedLike ? 'Confirm' : 'Assign'} ${candidate.display_name}`}
                      >
                        {isReservedLike ? 'Confirm' : 'Assign'}
                      </Button>
                    ) : null}
                  </div>
                </div>
              </PermissionGate>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
