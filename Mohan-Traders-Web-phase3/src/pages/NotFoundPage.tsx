import { Link } from 'react-router-dom';
import { ArrowLeft, Phone } from 'lucide-react';
import { BUSINESS_INFO } from '@/config/siteContent';

export function NotFoundPage() {
  return (
    <section className="bg-ivory py-24 sm:py-32">
      <div className="max-w-lg mx-auto px-5 sm:px-6 text-center">
        <p className="font-heading text-5xl font-bold text-gold-text mb-3 tabular-nums">404</p>
        <h1 className="heading-section font-heading font-bold text-forest-dark">
          Page Not Found
        </h1>
        <p className="mt-4 text-muted text-[15.5px] leading-relaxed">
          This page could not be found. Return to the homepage or contact our
          trading desk in Karnal.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-3.5">
          <Link
            to="/"
            className="btn-motion w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-[3px] bg-forest px-6 py-3 text-sm font-semibold text-white hover:bg-forest-dark whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 text-gold-text shrink-0" strokeWidth={1.75} />
            <span>Back to Home</span>
          </Link>

          <Link
            to="/contact-us"
            className="btn-motion w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-[3px] border border-input-border bg-white px-6 py-3 text-sm font-semibold text-forest-dark hover:border-forest whitespace-nowrap"
          >
            <Phone className="w-4 h-4 text-forest shrink-0" strokeWidth={1.75} />
            <span>Contact {BUSINESS_INFO.name}</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
