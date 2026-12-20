import { Link } from 'react-router-dom';
import { BUSINESS_INFO } from '@/config/siteContent';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export function BrandLogo({ variant = 'dark', compact = false }: BrandLogoProps) {
  const isLight = variant === 'light';

  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-[3px]"
      aria-label={`${BUSINESS_INFO.name} — Home`}
    >
      <span
        className={`relative flex items-center justify-center rounded-[3px] border shrink-0 transition-transform duration-200 ${
          compact ? 'w-8 h-8' : 'w-9 h-9'
        } ${
          isLight
            ? 'bg-forest border-gold/50'
            : 'bg-forest border-forest-dark/20'
        }`}
      >
        <svg
          viewBox="0 0 40 40"
          className={compact ? 'w-5 h-5' : 'w-6 h-6'}
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="2.5"
            y="2.5"
            width="35"
            height="35"
            rx="1.5"
            stroke="#C5A46D"
            strokeWidth="1.3"
          />
          <path
            d="M8.5 27.5V12.5H11.5L16 20.5L20.5 12.5H23.5V27.5H20.8V17.4L16.8 24.4H15.2L11.2 17.4V27.5H8.5Z"
            fill="#FFFFFF"
          />
          <path
            d="M24.2 12.5H32.5V15H29.7V27.5H27V15H24.2V12.5Z"
            fill="#C5A46D"
          />
        </svg>
      </span>

      <span
        className={`font-heading font-bold tracking-[-0.01em] whitespace-nowrap shrink-0 ${
          compact ? 'text-[16px]' : 'text-[17px]'
        } ${isLight ? 'text-white' : 'text-forest-dark'}`}
      >
        Mohan Traders
      </span>
    </Link>
  );
}
