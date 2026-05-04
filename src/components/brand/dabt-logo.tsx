import type { ImgHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/** viewBox aspect height/width */
const LOGO_WH_RATIO = 965 / 758;

export interface DabtLogoMarkImgProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  /** Approximate rendered width in px (height derived from SVG aspect ratio). */
  pixelWidth?: number;
}

/**
 * Raster-free brand mark served from `/logo.svg`.
 * Transparent background; optional drop shadow for contrast on pale surfaces.
 */
export function DabtLogoMarkImg({
  className,
  pixelWidth = 44,
  style,
  alt = 'Dabt',
  ...rest
}: DabtLogoMarkImgProps) {
  const w = pixelWidth;
  const h = Math.round(w * LOGO_WH_RATIO);
  return (
    <img
      src="/logo.svg"
      alt={alt}
      width={w}
      height={h}
      decoding="async"
      draggable={false}
      className={cn('block max-w-none object-contain select-none', className)}
      style={{
        filter: 'drop-shadow(0 4px 14px rgba(109, 40, 217, 0.22))',
        ...style,
      }}
      {...rest}
    />
  );
}
