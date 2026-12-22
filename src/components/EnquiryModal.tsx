import { useCallback, useEffect, useRef, useState } from 'react';
import { postEnquiry } from '@/lib/enquirySubmit';
import { enquiryFormSchema, type EnquiryFormValues } from '@shared/enquiry';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, Loader2, AlertCircle } from 'lucide-react';
import { ENQUIRY_TYPES } from '@shared/enquiry';
import { BUSINESS, buildWhatsAppUrl } from '@shared/business';
import { useEnquiryModal } from './EnquiryModalContext';
import { TurnstileWidget, usePublicEnquiryConfig } from './TurnstileWidget';
import { WhatsAppIcon } from './WhatsAppWidget';
import { trackEvent } from '@/lib/analytics';

export function EnquiryModal() {
  const { isOpen, defaultEnquiryType, closeModal } = useEnquiryModal();
  const prefersReduced = useReducedMotion();
  const navigate = useNavigate();
  const modalRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const submittingRef = useRef(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetSignal, setTurnstileResetSignal] = useState(0);
  const { turnstileSiteKey, turnstileRequired } = usePublicEnquiryConfig();

  const handleTurnstileToken = useCallback((token: string) => {
    setTurnstileToken(token);
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquiryFormSchema),
    defaultValues: {
      fullName: '',
      companyName: '',
      mobileNumber: '',
      email: '',
      enquiryType: defaultEnquiryType,
      quantityMt: '',
      deliveryLocation: '',
      message: '',
      privacyAccepted: false,
      websiteUrl: '',
      turnstileToken: '',
    },
  });

  useEffect(() => {
    setValue('enquiryType', defaultEnquiryType);
  }, [defaultEnquiryType, setValue]);

  useEffect(() => {
    if (!isOpen) return;
    setServerError(null);

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Make the rest of the page inert while the dialog is open, so screen
    // readers and keyboard focus cannot reach the background.
    const inertedNodes: HTMLElement[] = [];
    const overlay = overlayRef.current;
    if (overlay?.parentElement) {
      Array.from(overlay.parentElement.children).forEach((child) => {
        if (child !== overlay && child instanceof HTMLElement && !child.inert) {
          child.inert = true;
          inertedNodes.push(child);
        }
      });
    }

    const focusableSelector =
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    // Focus the dialog heading rather than a text field, so opening the
    // modal on a phone does not raise the virtual keyboard.
    const timer = window.setTimeout(() => {
      titleRef.current?.focus({ preventScroll: true });
    }, 60);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
        return;
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusables = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(focusableSelector)
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        // Focus starts on the dialog heading, which is not in the focusable
        // list. Pull focus back into the dialog from there so Shift+Tab
        // cannot escape to the page behind it.
        if (!focusables.includes(document.activeElement as HTMLElement)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
          return;
        }

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = originalOverflow;
      inertedNodes.forEach((node) => {
        node.inert = false;
      });
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeModal]);

  const onSubmit = async (values: EnquiryFormValues) => {
    if (submittingRef.current) return;
    setServerError(null);

    if (turnstileRequired && !turnstileToken) {
      setServerError(
        'Please complete the security verification check before submitting.'
      );
      return;
    }

    submittingRef.current = true;
    try {
      const outcome = await postEnquiry(values, turnstileToken, {
        fallbackMessage: `Unable to submit your enquiry right now. Please try WhatsApp or call ${BUSINESS.contact.primaryPhoneDisplay}.`,
        networkMessage:
          'Network error while submitting your enquiry. Please check your connection or use WhatsApp.',
      });
      if (!outcome.ok) {
        setServerError(outcome.message);
        if (turnstileSiteKey) {
          setTurnstileResetSignal((n) => n + 1);
        }
        return;
      }

      trackEvent('business_enquiry_submit', {
        enquiry_type: values.enquiryType,
        form_source: 'modal',
      });
      reset();
      setTurnstileToken('');
      setTurnstileResetSignal((n) => n + 1);
      closeModal();
      navigate('/thank-you');
    } catch {
      setServerError(
        'Network error while submitting your enquiry. Please check your connection or use WhatsApp.'
      );
      if (turnstileSiteKey) {
        setTurnstileResetSignal((n) => n + 1);
      }
    } finally {
      submittingRef.current = false;
    }
  };

  const whatsappUrl = buildWhatsAppUrl({
    companyName: watch('companyName'),
    quantityMt: watch('quantityMt'),
    deliveryLocation: watch('deliveryLocation'),
  });

  const transitionDuration = prefersReduced ? 0 : 0.3;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={overlayRef}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-forest-dark/65"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: transitionDuration, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="enquiry-modal-title"
        >
          <motion.div
            ref={modalRef}
            initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: transitionDuration, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[540px] max-h-[calc(100dvh-1rem)] sm:max-h-[90vh] flex flex-col overflow-hidden bg-white rounded-t-[8px] sm:rounded-[4px] shadow-2xl border border-border"
          >
            <div className="shrink-0 flex items-start justify-between gap-4 px-5 sm:px-8 pt-5 sm:pt-6 pb-4 sm:pb-5 border-b border-border bg-white">
              <div>
                <p className="eyebrow text-forest-natural mb-1">Trade Desk</p>
                <h2
                  id="enquiry-modal-title"
                  ref={titleRef}
                  tabIndex={-1}
                  className="font-heading text-xl sm:text-2xl font-bold text-forest-dark focus:outline-none"
                >
                  Bulk Sugar Enquiry
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close enquiry modal"
                className="w-11 h-11 -mr-2 inline-flex items-center justify-center rounded-[3px] text-muted hover:text-forest-dark hover:bg-ivory transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-forest"
              >
                <X className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>

            <div
              className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-8 pt-5 sm:pt-6 pb-6"
              style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}
            >
              {serverError && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 p-3.5 rounded-[3px] bg-red-50 border border-red-200 text-sm text-red-800"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{serverError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                  {...register('websiteUrl')}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="modal-fullName"
                      className="block text-[12.5px] font-medium text-charcoal mb-1.5"
                    >
                      Full Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="modal-fullName"
                      type="text"
                      autoComplete="name"
                      aria-invalid={errors.fullName ? 'true' : undefined}
                      aria-describedby={errors.fullName ? 'modal-fullName-error' : undefined}
                      {...register('fullName')}
                      placeholder="Your name"
                      className="w-full min-h-[44px] rounded-[3px] border border-input-border px-3.5 py-2.5 text-base sm:text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest"
                    />
                    {errors.fullName && (
                      <p id="modal-fullName-error" className="mt-1 text-xs text-red-600">
                        {errors.fullName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="modal-companyName"
                      className="block text-[12.5px] font-medium text-charcoal mb-1.5"
                    >
                      Company Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="modal-companyName"
                      type="text"
                      autoComplete="organization"
                      aria-invalid={errors.companyName ? 'true' : undefined}
                      aria-describedby={errors.companyName ? 'modal-companyName-error' : undefined}
                      {...register('companyName')}
                      placeholder="Firm / Organisation"
                      className="w-full min-h-[44px] rounded-[3px] border border-input-border px-3.5 py-2.5 text-base sm:text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest"
                    />
                    {errors.companyName && (
                      <p id="modal-companyName-error" className="mt-1 text-xs text-red-600">
                        {errors.companyName.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="modal-mobileNumber"
                      className="block text-[12.5px] font-medium text-charcoal mb-1.5"
                    >
                      Mobile Number <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="modal-mobileNumber"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      aria-invalid={errors.mobileNumber ? 'true' : undefined}
                      aria-describedby={errors.mobileNumber ? 'modal-mobileNumber-error' : undefined}
                      {...register('mobileNumber')}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full min-h-[44px] rounded-[3px] border border-input-border px-3.5 py-2.5 text-base sm:text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest tabular-nums"
                    />
                    {errors.mobileNumber && (
                      <p id="modal-mobileNumber-error" className="mt-1 text-xs text-red-600">
                        {errors.mobileNumber.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="modal-email"
                      className="block text-[12.5px] font-medium text-charcoal mb-1.5"
                    >
                      Email Address <span className="text-muted font-normal">(Optional)</span>
                    </label>
                    <input
                      id="modal-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      aria-invalid={errors.email ? 'true' : undefined}
                      aria-describedby={errors.email ? 'modal-email-error' : undefined}
                      {...register('email')}
                      placeholder="name@company.com"
                      className="w-full min-h-[44px] rounded-[3px] border border-input-border px-3.5 py-2.5 text-base sm:text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest"
                    />
                    {errors.email && (
                      <p id="modal-email-error" className="mt-1 text-xs text-red-600">
                        {errors.email.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="modal-enquiryType"
                    className="block text-[12.5px] font-medium text-charcoal mb-1.5"
                  >
                    Enquiry Type <span className="text-red-600">*</span>
                  </label>
                  <select
                    id="modal-enquiryType"
                    {...register('enquiryType')}
                    className="w-full min-h-[44px] rounded-[3px] border border-input-border bg-white px-3.5 py-2.5 text-base sm:text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest"
                  >
                    {ENQUIRY_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="modal-quantityMt"
                      className="block text-[12.5px] font-medium text-charcoal mb-1.5"
                    >
                      Quantity (MT)
                    </label>
                    <input
                      id="modal-quantityMt"
                      type="text"
                      {...register('quantityMt')}
                      placeholder="e.g., 25 MT / Truckload"
                      className="w-full min-h-[44px] rounded-[3px] border border-input-border px-3.5 py-2.5 text-base sm:text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="modal-deliveryLocation"
                      className="block text-[12.5px] font-medium text-charcoal mb-1.5"
                    >
                      Delivery City / State
                    </label>
                    <input
                      id="modal-deliveryLocation"
                      type="text"
                      {...register('deliveryLocation')}
                      placeholder="City / State"
                      className="w-full min-h-[44px] rounded-[3px] border border-input-border px-3.5 py-2.5 text-base sm:text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="modal-message"
                    className="block text-[12.5px] font-medium text-charcoal mb-1.5"
                  >
                    Additional Details
                  </label>
                  <textarea
                    id="modal-message"
                    rows={3}
                    {...register('message')}
                    placeholder="Expected schedule or trade notes..."
                    className="w-full rounded-[3px] border border-input-border px-3.5 py-2.5 text-base sm:text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest resize-none"
                  />
                </div>

                <div className="flex items-start gap-2.5 pt-1">
                  <input
                    id="modal-privacy"
                    type="checkbox"
                    {...register('privacyAccepted')}
                    className="mt-1 h-4.5 w-4.5 shrink-0 rounded-[2px] border-input-border text-forest focus:ring-forest"
                  />
                  <label htmlFor="modal-privacy" className="text-xs text-muted leading-relaxed">
                    I agree to the{' '}
                    <Link
                      to="/privacy-policy"
                      onClick={closeModal}
                      className="text-forest font-medium underline hover:text-forest-dark"
                    >
                      Privacy Policy
                    </Link>{' '}
                    and consent to Mohan Traders contacting me regarding this enquiry.
                  </label>
                </div>
                {errors.privacyAccepted && (
                  <p className="text-xs text-red-600">
                    {errors.privacyAccepted.message}
                  </p>
                )}

                <TurnstileWidget
                  siteKey={turnstileSiteKey}
                  resetSignal={turnstileResetSignal}
                  onTokenChange={handleTurnstileToken}
                />

                <div className="pt-3 flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-motion flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-[3px] bg-forest px-5 py-3 text-[15px] sm:text-sm font-semibold text-white hover:bg-forest-dark disabled:opacity-60 whitespace-nowrap"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <span>Submit Enquiry</span>
                    )}
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent('whatsapp_click', { placement: 'enquiry_modal' })
                    }
                    className="btn-motion min-h-[48px] inline-flex items-center justify-center gap-2 rounded-[3px] border border-input-border bg-white px-4 py-3 text-[15px] sm:text-sm font-semibold text-forest-dark hover:border-forest hover:bg-ivory whitespace-nowrap"
                  >
                    <WhatsAppIcon className="w-4 h-4 text-forest-natural shrink-0" />
                    <span>WhatsApp Us</span>
                  </a>
                </div>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
