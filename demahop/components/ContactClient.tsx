'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  User,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { MapLocationPin } from './AdvisoryMap';
import { CustomSelect } from './CustomSelect';
import {
  AmbientArchitecturalOrbs,
  ArchitecturalPatternLayer,
  BlurFocusReveal,
  MaskHeadline,
  MotionActionButton,
  ScrollCardReveal,
  SideTextReveal,
  StaggeredTextReveal,
} from './MotionPrimitives';
import { validateInquiryPayload } from '../src/lib/property-utils';

const AdvisoryMap = dynamic(
  () => import('./AdvisoryMap').then((mod) => mod.AdvisoryMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-[340px] w-full rounded-[40px] border border-black/10 bg-[#ECEAE4]/70 animate-pulse" />
    ),
  }
);

interface ContactPropertyOption extends MapLocationPin {}

interface ContactClientProps {
  mapsApiKey: string;
  properties: ContactPropertyOption[];
  initialPropertySlug?: string;
  initialInquiryType?: string;
}

const INQUIRY_TYPES = [
  'Property Inquiry',
  'Viewing Appointment',
  'Advisory & Acquisition',
  'General Business',
];

const PREFERRED_CONTACT_OPTIONS = [
  { value: 'Email', label: 'Email', hint: 'Written dossier & calendar' },
  { value: 'Phone', label: 'Phone Call', hint: 'Direct partner consultation' },
  { value: 'WhatsApp', label: 'WhatsApp', hint: 'Fast scheduling desk' },
];

export function ContactClient({
  mapsApiKey,
  properties,
  initialPropertySlug = '',
  initialInquiryType = 'Property Inquiry',
}: ContactClientProps) {
  const searchParams = useSearchParams();
  const paramProperty = searchParams.get('property') ?? initialPropertySlug;
  const paramType = searchParams.get('type') ?? initialInquiryType;

  const matchedInitial = properties.find((p) => p.slug === paramProperty);

  const [prevParamProp, setPrevParamProp] = useState(paramProperty);
  const [prevParamType, setPrevParamType] = useState(paramType);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [inquiryType, setInquiryType] = useState(
    INQUIRY_TYPES.includes(paramType) ? paramType : 'Property Inquiry'
  );
  const [propertySlug, setPropertySlug] = useState(matchedInitial?.slug ?? '');

  if (prevParamProp !== paramProperty) {
    setPrevParamProp(paramProperty);
    if (matchedInitial) setPropertySlug(matchedInitial.slug);
  }
  if (prevParamType !== paramType) {
    setPrevParamType(paramType);
    if (INQUIRY_TYPES.includes(paramType)) setInquiryType(paramType);
  }
  const [preferredContact, setPreferredContact] = useState<
    'Email' | 'Phone' | 'WhatsApp'
  >('Email');
  const [message, setMessage] = useState('');
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  const propertyOptions = useMemo(
    () => [
      {
        value: '',
        label: 'General Portfolio / No Specific Residence',
        hint: 'Advisory desk overview',
      },
      ...properties.map((prop) => ({
        value: prop.slug,
        label: prop.title,
        hint: `${prop.city}, ${prop.country}`,
      })),
    ],
    [properties]
  );

  const buildPayload = (overrides?: Partial<{
    fullName: string;
    email: string;
    phone: string;
    message: string;
    privacyConsent: boolean;
    propertySlug: string;
  }>) => {
    const activeSlug = overrides?.propertySlug ?? propertySlug;
    const selectedProp = properties.find((p) => p.slug === activeSlug);
    return {
      fullName: overrides?.fullName ?? fullName,
      email: overrides?.email ?? email,
      phone: overrides?.phone ?? phone,
      inquiryType,
      propertySlug: selectedProp?.slug || undefined,
      propertyTitle: selectedProp?.title || undefined,
      preferredContact,
      message: overrides?.message ?? message,
      privacyConsent: overrides?.privacyConsent ?? privacyConsent,
      website,
    };
  };

  const syncFieldValidation = (
    field: string,
    nextOverrides?: Parameters<typeof buildPayload>[0]
  ) => {
    const nextErrors = validateInquiryPayload(buildPayload(nextOverrides));
    setFieldErrors((prev) => {
      const updated = { ...prev };
      if (nextErrors[field]) {
        updated[field] = nextErrors[field];
      } else {
        delete updated[field];
      }
      return updated;
    });
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    syncFieldValidation(field);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const payload = buildPayload();
    const errors = validateInquiryPayload(payload);
    setTouched({
      fullName: true,
      email: true,
      phone: true,
      message: true,
      privacyConsent: true,
    });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setSubmitError(data.error || 'Unable to submit inquiry.');
        return;
      }

      setReferenceCode(data.referenceCode);
      setFullName('');
      setEmail('');
      setPhone('');
      setMessage('');
      setPrivacyConsent(false);
      setTouched({});
      setFieldErrors({});
    } catch {
      setSubmitError('Network error while sending your inquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputBaseClass = (field: string, value: string) => {
    const hasError = Boolean(fieldErrors[field]);
    const isValid = Boolean(touched[field] && !hasError && value.trim().length > 0);
    return `w-full rounded-[16px] border px-4 py-3 text-sm text-[#141516] placeholder:text-[#8A8D93] transition-all duration-200 focus:outline-none ${
      hasError
        ? 'bg-[#FEF3F2]/70 border-[#B42318] shadow-[0_0_0_3px_rgba(180,35,24,0.12)]'
        : isValid
          ? 'bg-white border-emerald-700/40 focus:border-[#141516] focus:shadow-[0_0_0_3px_rgba(168,74,36,0.12)]'
          : 'bg-[#FAF9F6] hover:bg-white border-black/15 focus:bg-white focus:border-[#141516] focus:shadow-[0_0_0_3px_rgba(168,74,36,0.12)] shadow-[0_2px_6px_rgba(20,21,22,0.03)]'
    }`;
  };

  return (
    <div className="relative overflow-hidden pt-28 pb-24 bg-[#F7F6F3] min-h-screen">
      <ArchitecturalPatternLayer variant="dots" className="opacity-[0.14]" />
      <AmbientArchitecturalOrbs variant="stone" />
      <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8">
        {/* Introductory Header */}
        <div className="pb-12 border-b border-black/10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-4">
            <SideTextReveal immediate direction="left">
              <p className="font-body text-xs font-semibold uppercase tracking-[0.18em] text-[#A84A24]">
                Private Client Desk
              </p>
            </SideTextReveal>
            <MaskHeadline immediate direction="left" delay={0.05}>
              <h1 className="font-display text-[2rem] sm:text-5xl lg:text-6xl leading-[1.06] text-[#141516]">
                Engage DEMAHOP Advisory
              </h1>
            </MaskHeadline>
          </div>
          <StaggeredTextReveal immediate direction="right" delay={0.12} className="lg:col-span-5">
            <p className="text-base text-[#585A5E] leading-relaxed">
              Submit a private viewing request, acquisition mandate, or development
              inquiry. Every submission is persisted directly to our advisory desk
              and reviewed by senior partners.
            </p>
          </StaggeredTextReveal>
        </div>

        {/* Split-Screen Composition */}
        <div className="pt-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Interactive Map & Advisory Desk Context */}
          <div className="lg:col-span-5 space-y-8">
            <StaggeredTextReveal immediate direction="left" delay={0.08}>
              <AdvisoryMap
                apiKey={mapsApiKey}
                locations={properties}
                selectedSlug={propertySlug || undefined}
                onSelectLocation={(slug) => setPropertySlug(slug)}
              />
            </StaggeredTextReveal>

            <ScrollCardReveal
              direction="left"
              delay={0.14}
              className="bg-white border border-black/10 rounded-[40px] p-7 space-y-6 shadow-[0_10px_28px_rgba(20,21,22,0.04)]"
            >
              <h2 className="font-display text-2xl text-[#141516]">
                Advisory Offices
              </h2>

              <div className="space-y-4 text-sm text-[#585A5E]">
                <div className="flex items-start gap-3">
                  <MapPin
                    className="w-4 h-4 text-[#A84A24] shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-[#141516]">
                      Primary Studio Address (Placeholder)
                    </p>
                    <p>Replace with verified DEMAHOP street address and suite.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail
                    className="w-4 h-4 text-[#A84A24] shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-medium text-[#141516]">Direct Desk Email</p>
                    <a
                      href="mailto:advisory@demahop.example"
                      className="hover:text-[#A84A24] transition-colors"
                    >
                      advisory@demahop.example
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-black/10 text-xs text-[#76787D] leading-relaxed">
                Select any portfolio marker on the map above to inspect coordinates,
                open directions, or pre-link that residence to your inquiry.
              </div>
            </ScrollCardReveal>
          </div>

          {/* Right Column: Interactive Validated Form */}
          <BlurFocusReveal
            direction="right"
            delay={0.14}
            className="lg:col-span-7 bg-white border border-black/10 rounded-[40px] p-7 sm:p-10 shadow-[0_14px_38px_rgba(20,21,22,0.05)]"
          >
            <AnimatePresence mode="wait">
              {referenceCode ? (
                <motion.div
                  key="contact-confirmed"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="py-10 space-y-5"
                >
                  <CheckCircle2
                    className="w-10 h-10 text-[#A84A24]"
                    aria-hidden="true"
                  />
                  <div className="space-y-2">
                    <p className="font-body text-xs font-semibold uppercase tracking-[0.14em] text-[#A84A24]">
                      Inquiry Persisted · Reference {referenceCode}
                    </p>
                    <h2 className="font-display text-3xl text-[#141516]">
                      Your inquiry has been received.
                    </h2>
                    <p className="text-sm text-[#585A5E] max-w-lg leading-relaxed">
                      Thank you for contacting DEMAHOP. Our advisory team has logged
                      your brief under reference{' '}
                      <span className="font-mono-tabular font-semibold text-[#141516]">
                        {referenceCode}
                      </span>{' '}
                      and will follow up via your preferred channel.
                    </p>
                  </div>
                  <MotionActionButton
                    onClick={() => setReferenceCode(null)}
                    className="bg-[#141516] hover:bg-[#A84A24] text-white px-6 py-3 rounded-[50px] text-xs font-semibold uppercase tracking-[0.1em] transition-colors"
                  >
                    Send Another Inquiry
                  </MotionActionButton>
                </motion.div>
              ) : (
                <motion.form
                  key="contact-form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-6"
                >
                  <div className="space-y-2 pb-4 border-b border-black/10">
                    <h2 className="font-display text-2xl sm:text-3xl text-[#141516]">
                      Private Inquiry Brief
                    </h2>
                    <p className="text-xs text-[#585A5E]">
                      Select an inquiry category below and share your objectives.
                    </p>
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="flex items-center gap-2.5 rounded-[18px] bg-[#FEF3F2] border border-[#FECDCA] text-[#B42318] px-4 py-3 text-xs font-medium"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  {/* Inquiry Category Buttons */}
                  <div>
                    <span className="block text-xs font-semibold text-[#141516] mb-2.5">
                      Inquiry Category *
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {INQUIRY_TYPES.map((type) => (
                        <MotionActionButton
                          key={type}
                          onClick={() => setInquiryType(type)}
                          className={`px-5 py-2.5 rounded-[50px] text-left text-xs font-medium border transition-colors ${
                            inquiryType === type
                              ? 'bg-[#141516] text-white border-[#141516] shadow-xs'
                              : 'bg-[#FAF9F6] text-[#141516] border-black/15 hover:bg-white hover:border-black/35'
                          }`}
                        >
                          {type}
                        </MotionActionButton>
                      ))}
                    </div>
                  </div>

                  {/* Honeypot */}
                  <input
                    type="text"
                    name="website"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    className="hidden"
                    aria-hidden="true"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-fullName"
                        className="block text-xs font-semibold text-[#141516] mb-1.5"
                      >
                        Full Name *
                      </label>
                      <div className="relative">
                        <User
                          className="w-4 h-4 text-[#8A8D93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          id="contact-fullName"
                          type="text"
                          value={fullName}
                          aria-invalid={Boolean(fieldErrors.fullName)}
                          aria-describedby={
                            fieldErrors.fullName ? 'contact-fullName-error' : undefined
                          }
                          onBlur={() => handleBlur('fullName')}
                          onChange={(e) => {
                            const next = e.target.value;
                            setFullName(next);
                            if (touched.fullName || fieldErrors.fullName) {
                              syncFieldValidation('fullName', { fullName: next });
                            }
                          }}
                          placeholder="Your full name"
                          className={`${inputBaseClass('fullName', fullName)} pl-10 pr-9`}
                        />
                        {touched.fullName &&
                          !fieldErrors.fullName &&
                          fullName.trim().length >= 2 && (
                            <Check
                              className="w-4 h-4 text-emerald-700 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                              aria-hidden="true"
                            />
                          )}
                      </div>
                      <AnimatePresence>
                        {fieldErrors.fullName && (
                          <motion.p
                            id="contact-fullName-error"
                            role="alert"
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B42318]"
                          >
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{fieldErrors.fullName}</span>
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-[#141516] mb-1.5"
                      >
                        Email Address *
                      </label>
                      <div className="relative">
                        <Mail
                          className="w-4 h-4 text-[#8A8D93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          aria-invalid={Boolean(fieldErrors.email)}
                          aria-describedby={
                            fieldErrors.email ? 'contact-email-error' : undefined
                          }
                          onBlur={() => handleBlur('email')}
                          onChange={(e) => {
                            const next = e.target.value;
                            setEmail(next);
                            if (touched.email || fieldErrors.email) {
                              syncFieldValidation('email', { email: next });
                            }
                          }}
                          placeholder="name@domain.com"
                          className={`${inputBaseClass('email', email)} pl-10 pr-9`}
                        />
                        {touched.email &&
                          !fieldErrors.email &&
                          email.trim().length > 3 && (
                            <Check
                              className="w-4 h-4 text-emerald-700 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                              aria-hidden="true"
                            />
                          )}
                      </div>
                      <AnimatePresence>
                        {fieldErrors.email && (
                          <motion.p
                            id="contact-email-error"
                            role="alert"
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B42318]"
                          >
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{fieldErrors.email}</span>
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-semibold text-[#141516] mb-1.5"
                      >
                        Phone Number *
                      </label>
                      <div className="relative">
                        <Phone
                          className="w-4 h-4 text-[#8A8D93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          id="contact-phone"
                          type="tel"
                          value={phone}
                          aria-invalid={Boolean(fieldErrors.phone)}
                          aria-describedby={
                            fieldErrors.phone ? 'contact-phone-error' : undefined
                          }
                          onBlur={() => handleBlur('phone')}
                          onChange={(e) => {
                            const next = e.target.value;
                            setPhone(next);
                            if (touched.phone || fieldErrors.phone) {
                              syncFieldValidation('phone', { phone: next });
                            }
                          }}
                          placeholder="+1 212 555 0199"
                          className={`${inputBaseClass('phone', phone)} pl-10 pr-9`}
                        />
                        {touched.phone &&
                          !fieldErrors.phone &&
                          phone.trim().length >= 5 && (
                            <Check
                              className="w-4 h-4 text-emerald-700 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                              aria-hidden="true"
                            />
                          )}
                      </div>
                      <AnimatePresence>
                        {fieldErrors.phone && (
                          <motion.p
                            id="contact-phone-error"
                            role="alert"
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B42318]"
                          >
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{fieldErrors.phone}</span>
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-preferred"
                        className="block text-xs font-semibold text-[#141516] mb-1.5"
                      >
                        Preferred Contact Method
                      </label>
                      <CustomSelect
                        id="contact-preferred"
                        ariaLabel="Preferred Contact Method"
                        value={preferredContact}
                        options={PREFERRED_CONTACT_OPTIONS}
                        onChange={(val) =>
                          setPreferredContact(val as 'Email' | 'Phone' | 'WhatsApp')
                        }
                        leadingIcon={<MessageSquare className="w-4 h-4" />}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-property"
                      className="block text-xs font-semibold text-[#141516] mb-1.5"
                    >
                      Property Reference (Optional)
                    </label>
                    <CustomSelect
                      id="contact-property"
                      ariaLabel="Property Reference"
                      value={propertySlug}
                      options={propertyOptions}
                      onChange={(val) => setPropertySlug(val)}
                      leadingIcon={<Building2 className="w-4 h-4" />}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-[#141516] mb-1.5"
                    >
                      Message &amp; Objectives *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      aria-invalid={Boolean(fieldErrors.message)}
                      aria-describedby={
                        fieldErrors.message ? 'contact-message-error' : undefined
                      }
                      onBlur={() => handleBlur('message')}
                      onChange={(e) => {
                        const next = e.target.value;
                        setMessage(next);
                        if (touched.message || fieldErrors.message) {
                          syncFieldValidation('message', { message: next });
                        }
                      }}
                      placeholder="Share your timeline, architectural preferences, or questions regarding a residence..."
                      className={inputBaseClass('message', message)}
                    />
                    <AnimatePresence>
                      {fieldErrors.message && (
                        <motion.p
                          id="contact-message-error"
                          role="alert"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B42318]"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{fieldErrors.message}</span>
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <div>
                    <label
                      className={`flex items-start gap-3 cursor-pointer rounded-[16px] border p-3.5 text-xs transition-colors ${
                        fieldErrors.privacyConsent
                          ? 'bg-[#FEF3F2]/60 border-[#B42318]/60 text-[#141516]'
                          : 'bg-[#FAF9F6] border-black/10 text-[#585A5E] hover:bg-white'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={privacyConsent}
                        aria-invalid={Boolean(fieldErrors.privacyConsent)}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setPrivacyConsent(checked);
                          setTouched((prev) => ({ ...prev, privacyConsent: true }));
                          syncFieldValidation('privacyConsent', {
                            privacyConsent: checked,
                          });
                        }}
                        className="mt-0.5 w-4 h-4 accent-[#A84A24] rounded"
                      />
                      <span>
                        I consent to DEMAHOP storing and processing my contact
                        information solely to respond to this real estate inquiry.
                      </span>
                    </label>
                    <AnimatePresence>
                      {fieldErrors.privacyConsent && (
                        <motion.p
                          role="alert"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B42318]"
                        >
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{fieldErrors.privacyConsent}</span>
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <MotionActionButton
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 w-full sm:w-auto bg-[#141516] hover:bg-[#A84A24] disabled:opacity-60 text-white px-8 py-4 rounded-[50px] text-xs font-semibold uppercase tracking-[0.12em] transition-colors shadow-[0_12px_28px_rgba(20,21,22,0.16)]"
                  >
                    <span>{submitting ? 'Submitting Inquiry...' : 'Submit Inquiry'}</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </MotionActionButton>
                </motion.form>
              )}
            </AnimatePresence>
          </BlurFocusReveal>
        </div>
      </div>
    </div>
  );
}
