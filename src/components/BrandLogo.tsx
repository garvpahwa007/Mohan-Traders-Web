import { Link } from 'react-router-dom';
import { BUSINESS } from '@shared/business';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export function BrandLogo({ variant = 'dark', compact = false }: BrandLogoProps) {
  // 'light' = used on dark (forest) backgrounds: white/gold mark + white text.
  // 'dark'  = used on light backgrounds: navy/gold mark + forest text.
  const isLight = variant === 'light';
  const logoSrc = isLight ? '/images/logo-light.svg' : '/images/logo-dark.svg';

  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-[3px]"
      aria-label={`${BUSINESS.name} — Home`}
    >
      <img
        src={logoSrc}
        alt="Mohan Traders"
        width={1399}
        height={815}
        decoding="async"
        className={`block w-auto shrink-0 ${compact ? 'h-8' : 'h-10'}`}
      />

      <span className="flex flex-col leading-tight">
        <span
          className={`font-heading font-bold tracking-[-0.01em] whitespace-nowrap ${
            compact ? 'text-[16px]' : 'text-[17px]'
          } ${isLight ? 'text-white' : 'text-forest-dark'}`}
        >
          Mohan Traders
        </span>
        <span
          className={`font-medium uppercase tracking-[0.14em] whitespace-nowrap ${
            compact ? 'text-[10px]' : 'text-[11px]'
          } ${isLight ? 'text-gold-light' : 'text-gold-text'}`}
        >
          Sugar Trading &amp; Supply
        </span>
      </span>
    </Link>
  );
}
