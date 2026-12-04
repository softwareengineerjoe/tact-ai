import { Badge, type BadgeTone } from '@/components/ui/Badge';

interface FitScoreBadgeProps {
  score: number;
  className?: string;
}

/**
 * Project Fit Score badge (MASTER FR-009). Tone is a visual aid only and is
 * always paired with the numeric label, never colour alone (DESIGN_GUIDELINES).
 */
export function FitScoreBadge({ score, className }: FitScoreBadgeProps) {
  const tone: BadgeTone =
    score >= 80 ? 'success' : score >= 60 ? 'warning' : 'neutral';
  return (
    <Badge tone={tone} className={className}>
      <span>
        Fit <span className='tabular-nums'>{score}</span>
      </span>
      <span className='sr-only'> out of 100, Project Fit Score</span>
    </Badge>
  );
}
