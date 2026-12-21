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

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
