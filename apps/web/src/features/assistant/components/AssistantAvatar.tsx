import { cn } from '@/utils/cn';

interface AssistantAvatarProps {
  /** Visual size in pixels (width & height). */
  size?: number;
  /** `thinking` turns Tia's eyes up and to the side while an answer is on its way. */
  state?: 'idle' | 'thinking';
  /** @deprecated Ignored. The avatar is static. */
  still?: boolean;
  className?: string;
}

/** The brand spark (same family as the TACT AI Spark-T), as Tia's body. */
const TIA_SPARK_PATH =
  'M16 4C17.65 13.15 17.65 13.15 28.5 16.5C17.65 19.85 17.65 19.85 16 29C14.35 19.85 14.35 19.85 3.5 16.5C14.35 13.15 14.35 13.15 16 4Z';

/**
 * "Tia": the TACT AI spark with a face, on the brand green. Decorative (her
 * name is always given in text next to it), static, no motion.
 */
export function AssistantAvatar({ size = 32, state = 'idle', className }: AssistantAvatarProps) {
  const thinking = state === 'thinking';
  const eyeY = thinking ? 15 : 16;
  const eyeShift = thinking ? 0.9 : 0;
  return (
    <svg
      aria-hidden
      viewBox='0 0 32 32'
      width={size}
      height={size}
      className={cn('shrink-0', className)}
    >
      <circle cx='16' cy='16' r='16' className='fill-primary' />
      <path d={TIA_SPARK_PATH} className='fill-accent-mint' />
      <ellipse cx={13.5 + eyeShift} cy={eyeY} rx='1.55' ry='2.1' className='fill-sidebar' />
      <ellipse cx={18.5 + eyeShift} cy={eyeY} rx='1.55' ry='2.1' className='fill-sidebar' />
    </svg>
  );
}
