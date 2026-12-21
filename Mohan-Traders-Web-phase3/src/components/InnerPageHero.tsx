import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface InnerPageHeroProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  currentPage: string;
}

export function InnerPageHero({
  eyebrow,
  title,
  subtitle,
  currentPage,
}: InnerPageHeroProps) {
  return (
    <section className="bg-forest-dark text-white border-b border-white/10 py-14 sm:py-18">
      <div className="container-site px-5 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-5">
          <ol className="flex items-center gap-2 text-xs text-white/65">
            <li>
              <Link to="/" className="hover:text-gold transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>
            <li className="text-gold font-medium" aria-current="page">
              {currentPage}
            </li>
          </ol>
        </nav>

        <p className="eyebrow text-gold mb-3">{eyebrow}</p>
        <h1 className="heading-hero font-heading font-bold max-w-2xl text-white">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-[15.5px] sm:text-lg text-white/80 leading-relaxed">
          {subtitle}
        </p>
      </div>
    </section>
  );
}
