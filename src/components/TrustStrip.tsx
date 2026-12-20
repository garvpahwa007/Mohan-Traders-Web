import { CountUpNumber, FadeUp } from './MotionPrimitives';

export function TrustStrip() {
  return (
    <section
      aria-label="Key Commercial Credentials"
      className="bg-white border-b border-border"
    >
      <div className="container-site px-4 sm:px-6 lg:px-8 py-6 sm:py-9">
        <div className="grid grid-cols-2 lg:grid-cols-4 lg:divide-x divide-border">
          <FadeUp className="pr-3.5 pb-5 border-b border-r border-border lg:pr-8 lg:pb-0 lg:border-b-0 lg:border-r-0">
            <p className="font-heading text-2xl sm:text-[26px] font-bold text-forest-dark leading-tight tabular-nums">
              <CountUpNumber target={40} suffix="+" />
            </p>
            <p className="mt-1 text-xs sm:text-[13.5px] text-muted leading-snug">
              Years in Sugar Trading
            </p>
          </FadeUp>

          <FadeUp delay={0.08} className="pl-3.5 pb-5 border-b border-border lg:px-8 lg:pb-0 lg:border-b-0">
            <p className="font-heading text-[15.5px] sm:text-[18px] font-bold text-forest-dark leading-snug">
              Wholesale Sugar
            </p>
            <p className="mt-1 text-xs sm:text-[13.5px] text-muted leading-snug">
              Dedicated B2B Trading
            </p>
          </FadeUp>

          <FadeUp delay={0.16} className="pr-3.5 pt-5 border-r border-border lg:px-8 lg:pt-0 lg:border-r-0">
            <p className="font-heading text-[15.5px] sm:text-[18px] font-bold text-forest-dark leading-snug">
              Mill-Based Sourcing
            </p>
            <p className="mt-1 text-xs sm:text-[13.5px] text-muted leading-snug">
              Commercial Procurement
            </p>
          </FadeUp>

          <FadeUp delay={0.24} className="pl-3.5 pt-5 lg:pl-8 lg:pt-0">
            <p className="font-heading text-[15.5px] sm:text-[18px] font-bold text-forest-dark leading-snug">
              Bulk Supply
            </p>
            <p className="mt-1 text-xs sm:text-[13.5px] text-muted leading-snug">
              Dispatch Coordination
            </p>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}
