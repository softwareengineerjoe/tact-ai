import type { ProjectProgress } from '@/features/projects/types';

interface ProgressBarProps {
  progress: ProjectProgress;
}

const UNIT_LABEL: Record<ProjectProgress['method'], string> = {
  story_points: 'story points',
  tickets: 'tickets',
};

/** Presentational progress bar with the counts it is based on. Pure. */
export function ProgressBar({ progress }: ProgressBarProps) {
  return (
    <div>
      <div className='flex items-baseline justify-between gap-2'>
        <span className='text-metric tabular-nums text-fg'>
          {progress.percent}%
        </span>
        <span className='text-caption text-fg-muted'>
          {progress.completed} of {progress.total} {UNIT_LABEL[progress.method]}{' '}
          done
        </span>
      </div>
      <div
        role='progressbar'
        aria-valuenow={progress.percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label='Project progress'
        className='mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-muted'
      >
        <div
          className='h-full rounded-full bg-primary'
          style={{ width: `${progress.percent}%` }}
        />
      </div>
    </div>
  );
}
