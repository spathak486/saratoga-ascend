import React from 'react';
import Image, { type ImageProps } from 'next/image';

export type ImageAspectRatio = 'square' | 'video' | 'portrait' | 'tall' | 'wide' | 'banner' | 'auto';
export type ImageOverlay = 'none' | 'dark' | 'brand' | 'blue' | 'vignette';
export type ImageRounded = 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'full';

export interface GlobalImageProps extends Omit<ImageProps, 'alt'> {
  /** Accessible description. Use `""` only for decorative images. */
  alt: string;
  aspectRatio?: ImageAspectRatio;
  overlay?: ImageOverlay;
  rounded?: ImageRounded;
  hoverEffect?: boolean;
  containerClassName?: string;
}

const aspectRatioStyles: Record<ImageAspectRatio, string> = {
  square: 'aspect-square',
  video: 'aspect-video',
  portrait: 'aspect-[4/5]',
  tall: 'aspect-[3/4]',
  wide: 'aspect-[21/9]',
  banner: 'aspect-[3/1]',
  auto: '',
};

const roundedStyles: Record<ImageRounded, string> = {
  /* Empty rather than `rounded-none` so a radius passed via
     `containerClassName` is not cancelled out by the default. */
  none: '',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  '3xl': 'rounded-3xl',
  full: 'rounded-full',
};

const overlayStyles: Record<ImageOverlay, string> = {
  none: '',
  dark: 'bg-gradient-to-t from-brand-navy-deep/90 via-brand-navy-deep/40 to-transparent',
  brand: 'bg-gradient-to-tr from-brand-navy/85 via-brand-navy-card/50 to-brand-red/40',
  blue: 'bg-gradient-to-t from-brand-navy/80 via-brand-sky/20 to-transparent',
  vignette:
    'bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--color-brand-navy-deep)_100%)]',
};

const DEFAULT_FILL_SIZES = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw';

/** SVGs and GIFs skip the optimizer. SVG script is sandboxed in next.config; GIF animation would be flattened. */
function shouldSkipOptimizer(src: GlobalImageProps['src']): boolean {
  return typeof src === 'string' && /\.(?:svg|gif)(?:$|[?#])/i.test(src);
}

function hasUtility(className: string, utility: RegExp): boolean {
  return utility.test(` ${className} `);
}

/** Unprefixed only. `xl:absolute` must keep the base `relative` below that breakpoint. */
function hasUnprefixed(className: string, names: readonly string[]): boolean {
  return className.split(/\s+/).some((token) => names.includes(token.replace(/!$/, '')));
}

export const GlobalImage: React.FC<GlobalImageProps> = ({
  src,
  alt,
  aspectRatio = 'auto',
  overlay = 'none',
  rounded = 'none',
  hoverEffect = false,
  fill,
  width,
  height,
  priority = false,
  preload,
  loading,
  fetchPriority,
  quality = 90,
  sizes,
  unoptimized = false,
  className = '',
  containerClassName = '',
  ...props
}) => {
  const hasIntrinsicSize = width != null && height != null;
  const shouldFill = fill ?? !hasIntrinsicSize;
  const isAboveTheFold = Boolean(priority || preload);
  const hasObjectFit = hasUtility(
    className,
    /(?:^|\s)(?:[\w-]+:)*object-(?:contain|cover|fill|none|scale-down)!?(?=\s|$)/,
  );
  const containerSetsBox = hasUtility(
    containerClassName,
    /(?:^|\s)(?:[\w-]+:)*(?:size-|h-|w-|min-h-|min-w-|max-h-|max-w-|inset-|aspect-|top-|bottom-|left-|right-)/,
  );
  const containerSetsBackground = hasUtility(
    containerClassName,
    /(?:^|\s)(?:[\w-]+:)*!?bg-/,
  );
  const containerSetsOverflow = hasUtility(
    containerClassName,
    /(?:^|\s)(?:[\w-]+:)*overflow-/,
  );
  const containerSetsPosition = hasUnprefixed(containerClassName, [
    'absolute',
    'relative',
    'fixed',
    'sticky',
  ]);

  const containerClass = [
    containerSetsPosition ? '' : 'relative',
    containerSetsOverflow ? '' : 'overflow-hidden',
    containerSetsBackground ? '' : 'bg-brand-tile',
    aspectRatioStyles[aspectRatio],
    roundedStyles[rounded],
    shouldFill && aspectRatio === 'auto' && !containerSetsBox ? 'size-full' : '',
    containerClassName,
  ]
    .filter(Boolean)
    .join(' ');

  const imageClass = [
    hasObjectFit ? '' : 'object-cover',
    hoverEffect ? 'transition-transform duration-700 ease-out hover:scale-105' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={containerClass}>
      <Image
        src={src}
        alt={alt}
        fill={shouldFill}
        width={shouldFill ? undefined : width}
        height={shouldFill ? undefined : height}
        quality={quality}
        sizes={sizes ?? (shouldFill ? DEFAULT_FILL_SIZES : undefined)}
        loading={loading ?? (isAboveTheFold ? 'eager' : undefined)}
        fetchPriority={fetchPriority ?? (isAboveTheFold ? 'high' : undefined)}
        unoptimized={unoptimized || shouldSkipOptimizer(src)}
        className={imageClass}
        {...props}
      />

      {overlay !== 'none' && (
        <div
          className={`pointer-events-none absolute inset-0 ${overlayStyles[overlay]}`}
          aria-hidden="true"
        />
      )}
    </div>
  );
};
