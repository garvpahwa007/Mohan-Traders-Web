import { useCallback, useRef, useState } from 'react';
import { postEnquiry } from '@/lib/enquirySubmit';
import { enquiryFormSchema, type EnquiryFormValues } from '@shared/enquiry';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, AlertCircle } from 'lucide-react';
import { ENQUIRY_TYPES } from '@shared/enquiry';
import { BUSINESS } from '@shared/business';
import { TurnstileWidget, usePublicEnquiryConfig } from './TurnstileWidget';
import { trackEvent } from '@/lib/analytics';

export function BusinessEnquiryForm() {
  const navigate = useNavigate();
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
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquiryFormSchema),
    defaultValues: {
      fullName: '',
      companyName: '',
      mobileNumber: '',
      email: '',
      enquiryType: 'Wholesale Sugar Purchase',
      quantityMt: '',
      deliveryLocation: '',
      message: '',
      privacyAccepted: false,
      websiteUrl: '',
      turnstileToken: '',
    },
  });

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
        fallbackMessage: `Unable to submit enquiry. Please try again or call ${BUSINESS.contact.primaryPhoneDisplay}.`,
        networkMessage:
          'Network error while submitting your enquiry. Please try again or contact us directly.',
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
        form_source: 'contact_page',
      });
      reset();
      setTurnstileToken('');
      setTurnstileResetSignal((n) => n + 1);
      navigate('/thank-you');
    } catch {
      setServerError(
        'Network error while submitting your enquiry. Please try again or contact us directly.'
      );
      if (turnstileSiteKey) {
        setTurnstileResetSignal((n) => n + 1);
      }
    } finally {
      submittingRef.current = false;
    }
  };

  return (
    <div className="bg-white border border-border rounded-[4px] p-5 sm:p-9">
      <div className="pb-6 border-b border-border">
        <p className="eyebrow text-forest-natural mb-1.5">Direct Trade Desk</p>
        <h2 className="font-heading text-2xl font-bold text-forest-dark">
          Submit a Business Enquiry
        </h2>
        <p className="mt-1.5 text-sm text-muted">
          Required fields are marked with an asterisk. Our team responds during
          standard business hours.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 p-3.5 rounded-[3px] bg-red-50 border border-red-200 text-sm text-red-800"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-6">
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
          {...register('websiteUrl')}
        />

        {/* Group 1: Contact Details */}
        <fieldset className="space-y-4">
          <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-muted mb-3">
            Contact Details
          </legend>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="contact-fullName"
                className="block text-[13px] font-medium text-charcoal mb-1.5"
              >
                Full Name <span className="text-red-600">*</span>
              </label>
              <input
                id="contact-fullName" autoComplete="name"
                type="text"
                {...register('fullName')}
                aria-invalid={!!errors.fullName}
                aria-describedby={errors.fullName ? "contact-fullName-error" : undefined}
                placeholder="Your full name"
                className="w-full min-h-[44px] rounded-[3px] border border-input-border px-3.5 py-2.5 text-base sm:text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest"
              />
              {errors.fullName && (
                <p id="contact-fullName-error" className="mt-1 text-xs text-red-600">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-companyName"
                className="block text-[13px] font-medium text-charcoal mb-1.5"
              >
                Company / Firm Name <span className="text-red-600">*</span>
              </label>
              <input
                id="contact-companyName" autoComplete="organization"
                type="text"
                {...register('companyName')}
                aria-invalid={!!errors.companyName}
                aria-describedby={errors.companyName ? "contact-companyName-error" : undefined}
                placeholder="Company or trading firm"
                className="w-full min-h-[44px] rounded-[3px] border border-input-border px-3.5 py-2.5 text-base sm:text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest"
              />
              {errors.companyName && (
                <p id="contact-companyName-error" className="mt-1 text-xs text-red-600">
                  {errors.companyName.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="contact-mobileNumber"
                className="block text-[13px] font-medium text-charcoal mb-1.5"
              >
                Mobile Number <span className="text-red-600">*</span>
              </label>
              <input
                id="contact-mobileNumber" inputMode="tel" autoComplete="tel"
                type="tel"
                {...register('mobileNumber')}
                aria-invalid={!!errors.mobileNumber}
                aria-describedby={errors.mobileNumber ? "contact-mobileNumber-error" : undefined}
                placeholder="+91 98XXXXXXXX"
                className="w-full min-h-[44px] rounded-[3px] border border-input-border px-3.5 py-2.5 text-base sm:text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest tabular-nums"
              />
              {errors.mobileNumber && (
                <p id="contact-mobileNumber-error" className="mt-1 text-xs text-red-600">
                  {errors.mobileNumber.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-[13px] font-medium text-charcoal mb-1.5"
              >
                Email Address <span className="text-muted font-normal">(Optional)</span>
              </label>
              <input
                id="contact-email" inputMode="email" autoComplete="email"
                type="email"
                {...register('email')}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
                placeholder="name@company.com"
                className="w-full min-h-[44px] rounded-[3px] border border-input-border px-3.5 py-2.5 text-base sm:text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest"
              />
              {errors.email && (
                <p id="contact-email-error" className="mt-1 text-xs text-red-600">
                  {errors.email.message}
                </p>
              )}
            </div>
          </div>
        </fieldset>

        {/* Group 2: Requirement Details */}
        <fieldset className="space-y-4 pt-5 border-t border-border">
          <legend className="text-xs font-semibold uppercase tracking-[0.12em] text-muted mb-3">
            Requirement Details
          </legend>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="contact-enquiryType"
                className="block text-[13px] font-medium text-charcoal mb-1.5"
              >
                Enquiry Type <span className="text-red-600">*</span>
              </label>
              <select
                id="contact-enquiryType"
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

            <div>
              <label
                htmlFor="contact-quantityMt"
                className="block text-[13px] font-medium text-charcoal mb-1.5"
              >
                Approximate Quantity (MT)
              </label>
              <input
                id="contact-quantityMt"
                type="text"
                {...register('quantityMt')}
                placeholder="e.g., 25 MT / Full truckload"
                className="w-full min-h-[44px] rounded-[3px] border border-input-border px-3.5 py-2.5 text-base sm:text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-deliveryLocation"
              className="block text-[13px] font-medium text-charcoal mb-1.5"
            >
              Delivery Location
            </label>
            <input
              id="contact-deliveryLocation"
              type="text"
              {...register('deliveryLocation')}
              placeholder="City, industrial area, or state"
              className="w-full min-h-[44px] rounded-[3px] border border-input-border px-3.5 py-2.5 text-base sm:text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest"
            />
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="block text-[13px] font-medium text-charcoal mb-1.5"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              rows={4}
              {...register('message')}
              placeholder="Share preferred delivery window or any relevant trade details..."
              className="w-full rounded-[3px] border border-input-border px-3.5 py-2.5 text-base sm:text-sm text-charcoal focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest resize-y"
            />
            {errors.message && (
              <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>
            )}
          </div>
        </fieldset>

        <div className="pt-2 space-y-5">
          <div className="flex items-start gap-2.5">
            <input
              id="contact-privacy"
              type="checkbox"
              {...register('privacyAccepted')}
              className="mt-1 h-4.5 w-4.5 shrink-0 rounded-[2px] border-input-border text-forest focus:ring-forest"
            />
            <label htmlFor="contact-privacy" className="text-xs text-muted leading-relaxed">
              I agree to the{' '}
              <Link
                to="/privacy-policy"
                className="text-forest font-semibold underline hover:text-forest-dark"
              >
                Privacy Policy
              </Link>{' '}
              and consent to Mohan Traders contacting me regarding this enquiry.
            </label>
          </div>
          {errors.privacyAccepted && (
            <p className="text-xs text-red-600">{errors.privacyAccepted.message}</p>
          )}

          <TurnstileWidget
            siteKey={turnstileSiteKey}
            resetSignal={turnstileResetSignal}
            onTokenChange={handleTurnstileToken}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-motion w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-[3px] bg-forest px-8 py-3.5 text-[15px] sm:text-[14.5px] font-semibold text-white hover:bg-forest-dark disabled:opacity-60 whitespace-nowrap"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sending Enquiry...</span>
              </>
            ) : (
              <span>Submit Enquiry</span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
