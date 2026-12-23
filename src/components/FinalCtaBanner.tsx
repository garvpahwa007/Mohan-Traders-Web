import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useEnquiryModal } from './EnquiryModalContext';
import { trackEvent } from '@/lib/analytics';

export function FinalCtaBanner() {
  const { openModal } = useEnquiryModal();

  return (
    <section className="bg-forest text-white border-t border-gold/25 py-16 md:py-20">
      <div className="container-site px-5 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-xl">
            <p className="eyebrow text-gold mb-3">Business Enquiries</p>
            <h2 className="heading-section font-heading font-bold text-white">
              Discuss Your Bulk Sugar Requirement With Us.
            </h2>
            <p className="mt-3 text-white/80 text-[15.5px] leading-relaxed">
              Reach our trading desk in Karnal for wholesale orders, industrial
              procurement, or sugar mill supply discussions.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                trackEvent('bulk_rate_enquiry', {
                  placement: 'final_cta_banner',
                  enquiry_type: 'Bulk Sugar Requirement',
                });
                openModal({
                  defaultEnquiryType: 'Bulk Sugar Requirement',
                  triggerElement: e.currentTarget,
                });
              }}
              className="btn-motion group w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-[3px] bg-gradient-to-r from-[#D4AF37] to-[#C59A45] px-6 py-3.5 text-[14.5px] font-bold text-forest-dark shadow-lg shadow-black/20 hover:brightness-110 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-bright focus-visible:ring-offset-2 focus-visible:ring-offset-forest-dark"
            >
              <span>Enquire for Bulk Rates</span>
              <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>

            <Link
              to="/contact-us"
              className="btn-motion group w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-[3px] border border-white/45 px-6 py-3.5 text-[14.5px] font-semibold text-white hover:bg-white/10 whitespace-nowrap"
            >
              <span>Contact Us</span>
              <ArrowRight className="w-4 h-4 text-gold shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
