import { useState } from 'react';
import { Package } from 'lucide-react';

interface CommercialImageProps {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  width?: number;
  height?: number;
}

/**
 * Renders verified local photography with a styled architectural fallback
 * container so broken image frames never appear.
 */
export function CommercialImage({
  src,
  alt,
  className = 'w-full h-full object-cover object-center',
  priority = false,
  width,
  height,
}: CommercialImageProps) {
  // Two-stage fail-safe: if an AVIF/WebP source fails, drop the modern sources and
  // retry the original JPEG. Only if the JPEG also fails show the styled fallback.
  const [sourcesFailed, setSourcesFailed] = useState(false);
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-forest-dark via-forest to-forest-natural/80 text-white/80 p-6 text-center"
      >
        <Package className="w-8 h-8 text-gold/80 mb-2" strokeWidth={1.5} />
        <span className="text-xs font-medium tracking-wide text-white/75 max-w-[200px]">
          Mohan Traders
        </span>
      </div>
    );
  }

  // JPEG photos ship AVIF and WebP siblings (same name, see public/images).
  // The browser picks the best supported format; the JPEG is the fallback.
  const isJpeg = /\.jpe?g$/i.test(src);
  const modernBase = src.replace(/\.jpe?g$/i, '');
  // Phones get a 1200px variant (covers ~1080 device px); larger screens get the full-size file.
  // The full-size descriptor uses the image's real width (from MEDIA_ASSETS).
  const fullWidth = width ?? 1376;
  const srcSetFor = (ext: 'avif' | 'webp') =>
    `${modernBase}-1200.${ext} 1200w, ${modernBase}.${ext} ${fullWidth}w`;

  return (
    <picture className="block w-full h-full">
      {isJpeg && !sourcesFailed && <source type="image/avif" srcSet={srcSetFor('avif')} sizes="100vw" />}
      {isJpeg && !sourcesFailed && <source type="image/webp" srcSet={srcSetFor('webp')} sizes="100vw" />}
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        referrerPolicy="no-referrer"
        onError={() => {
          if (isJpeg && !sourcesFailed) {
            setSourcesFailed(true);
          } else {
            setFailed(true);
          }
        }}
        className={className}
      />
    </picture>
  );
}
