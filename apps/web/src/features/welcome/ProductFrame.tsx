import { cn } from '@/utils/cn';

interface ProductFrameProps {
  /** Image name under /images/product (no extension). */
  name: string;
  alt: string;
  /** Show a slim browser-style title bar above the screenshot. */
  chrome?: boolean;
  /** Zoom into the top-left of the screenshot so small cards stay legible. */
  zoom?: boolean;
  /**
   * A phone capture exists at /images/product/<name>-mobile.webp (3:4). Small
   * screens get it instead of a shrunken desktop shot, so its text stays readable.
   */
  mobile?: boolean;
  className?: string;
}

/** A framed, cropped product screenshot (rounded, bordered, soft shadow). */
export function ProductFrame({
  name,
  alt,
  chrome = false,
  zoom = false,
  mobile = false,
  className,
}: ProductFrameProps) {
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
          className={cn(
            'relative overflow-hidden',
            zoom ? 'aspect-[4/3]' : 'aspect-[1400/875]',
            mobile && 'max-sm:aspect-[3/4]',
          )}
        >
          <picture>
            {mobile ? (
              <source
                media='(max-width: 639px)'
                srcSet={`/images/product/${name}-mobile.webp`}
                width={780}
                height={1040}
              />
            ) : null}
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
                mobile && 'max-sm:static max-sm:h-full max-sm:w-full max-sm:object-cover max-sm:object-top',
              )}
            />
          </picture>
        </div>
      </div>
    </div>
  );
}
