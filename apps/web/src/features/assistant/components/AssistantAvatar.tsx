import { SparklesIcon } from '@/components/icons';
import { cn } from '@/utils/cn';

interface AssistantAvatarProps {
  /** Visual size in pixels (width & height). */
  size?: number;
  /** @deprecated Ignored. The avatar is flat and static. */
  state?: 'idle' | 'thinking';
  /** @deprecated Ignored. The avatar is flat and static. */
  still?: boolean;
  className?: string;
}

/** "Tia": a flat primary circle with the sparkle glyph. Decorative. */
export function AssistantAvatar({ size = 32, className }: AssistantAvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-primary text-primary-fg',
        className,
      )}
      style={{ width: size, height: size }}
    >
      <SparklesIcon
        style={{ width: Math.round(size * 0.5), height: Math.round(size * 0.5) }}
      />
    </span>
  );
}
