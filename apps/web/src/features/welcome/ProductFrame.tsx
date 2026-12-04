import { cn } from '@/utils/cn';

interface ProductFrameProps {
  /** Image name under /images/product (no extension). */
  name: string;
  alt: string;
  /** Show a slim browser-style title bar above the screenshot. */
  chrome?: boolean;
  /** Zoom into the top-left of the screenshot so small cards stay legible. */
  zoom?: boolean;
  className?: string;
}

/** A framed, cropped product screenshot (rounded, bordered, soft shadow). */
export function ProductFrame({ name, alt, chrome = false, zoom = false, className }: ProductFrameProps) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border border-border-strong bg-fg p-1.5 shadow-md',
        className,
      )}
    >
      <div className='overflow-hidden rounded-lg bg-surface'>
        {chrome ? (
          <div
            aria-hidden
            className='flex h-6 items-center gap-1.5 border-b border-border bg-surface-muted px-3'
          >
            <span className='h-2 w-2 rounded-full bg-border-strong' />
            <span className='h-2 w-2 rounded-full bg-border-strong' />
            <span className='h-2 w-2 rounded-full bg-border-strong' />
          </div>
        ) : null}
        <div
          className={cn('relative overflow-hidden', zoom ? 'aspect-[4/3]' : 'aspect-[1400/875]')}
        >
          <img
            src={`/images/product/${name}.webp`}
            alt={alt}
            width={1400}
            height={875}
            loading='lazy'
            decoding='async'
            className={cn(
              'block max-w-none',
              zoom ? 'absolute -top-[12%] left-0 w-[190%]' : 'h-full w-full object-cover object-top',
            )}
          />
        </div>
      </div>
    </div>
  );
}
