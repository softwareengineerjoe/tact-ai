import type { RecommendationCandidate } from '@/features/team-builder/types';
import { AlertTriangleIcon } from '@/components/icons';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FitScoreBadge } from './FitScoreBadge';
import { MatchedSkill, MissingSkill } from './SkillChips';

interface CandidateComparisonProps {
  candidates: readonly RecommendationCandidate[];
  onClear: () => void;
}

/**
 * Side-by-side comparison of the selected candidates (MASTER FR-007, §27).
 * Presentational and pure: it only reflects the scores and the matched/missing
 * skills already computed by the backend.
 */
export function CandidateComparison({
  candidates,
  onClear,
}: CandidateComparisonProps) {
  return (
    <Card>
      <div className='mb-3 flex items-center justify-between gap-2'>
        <h3 className='text-h3 text-fg'>
          Comparing {candidates.length} candidates
        </h3>
        <Button size='sm' variant='secondary' onClick={onClear}>
          Clear comparison
        </Button>
      </div>

      <div className='overflow-x-auto'>
        <table className='w-full min-w-[32rem] text-left text-sm'>
          <thead>
            <tr>
              <th scope='col' className='sr-only'>
                Attribute
              </th>
              {candidates.map((candidate) => (
                <th
                  key={candidate.employee_id}
                  scope='col'
                  className='px-3 py-2 align-bottom text-label text-fg'
                >
                  {candidate.display_name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className='align-top'>
            <ComparisonRow label='Fit score'>
              {candidates.map((candidate) => (
                <td key={candidate.employee_id} className='px-3 py-2.5'>
                  <FitScoreBadge score={candidate.project_fit_score} />
                </td>
              ))}
            </ComparisonRow>

            <ComparisonRow label='Remaining capacity'>
              {candidates.map((candidate) => (
                <td
                  key={candidate.employee_id}
                  className='px-3 py-2.5 tabular-nums text-fg-body'
                >
                  {candidate.remaining_capacity_percent}%
                </td>
              ))}
            </ComparisonRow>

            <ComparisonRow label='Matched skills'>
              {candidates.map((candidate) => (
                <td key={candidate.employee_id} className='px-3 py-2.5'>
                  {candidate.matched_skills.length > 0 ? (
                    <div className='flex flex-wrap gap-1'>
                      {candidate.matched_skills.map((skill) => (
                        <MatchedSkill key={skill} skill={skill} />
                      ))}
                    </div>
                  ) : (
                    <span className='text-caption text-fg-muted'>None</span>
                  )}
                </td>
              ))}
            </ComparisonRow>

            <ComparisonRow label='Missing skills'>
              {candidates.map((candidate) => (
                <td key={candidate.employee_id} className='px-3 py-2.5'>
                  {candidate.missing_skills.length > 0 ? (
                    <div className='flex flex-wrap gap-1'>
                      {candidate.missing_skills.map((skill) => (
                        <MissingSkill key={skill} skill={skill} />
                      ))}
                    </div>
                  ) : (
                    <span className='text-caption text-success'>Full coverage</span>
                  )}
                </td>
              ))}
            </ComparisonRow>

            <ComparisonRow label='Supervisor'>
              {candidates.map((candidate) => (
                <td
                  key={candidate.employee_id}
                  className='px-3 py-2.5 text-fg-body'
                >
                  {candidate.supervisor_name ?? (
                    <span className='text-fg-muted'>—</span>
                  )}
                </td>
              ))}
            </ComparisonRow>

            <ComparisonRow label='Warnings'>
              {candidates.map((candidate) => (
                <td key={candidate.employee_id} className='px-3 py-2.5'>
                  {candidate.warnings.length > 0 ? (
                    <ul className='space-y-1'>
                      {candidate.warnings.map((warning) => (
                        <li
                          key={warning}
                          className='flex items-start gap-1.5 text-caption text-warning'
                        >
                          <AlertTriangleIcon
                            aria-hidden
                            className='mt-px h-3.5 w-3.5 shrink-0'
                          />
                          {warning}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className='text-caption text-success'>None</span>
                  )}
                </td>
              ))}
            </ComparisonRow>
          </tbody>
        </table>
      </div>
    </Card>
  );
}

interface ComparisonRowProps {
  label: string;
  children: React.ReactNode;
}

function ComparisonRow({ label, children }: ComparisonRowProps) {
  return (
    <tr className='border-t border-border'>
      <th
        scope='row'
        className='px-3 py-2.5 text-label text-fg-muted'
      >
        {label}
      </th>
      {children}
    </tr>
  );
}
