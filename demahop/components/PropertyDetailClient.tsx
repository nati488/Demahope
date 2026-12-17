'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
  Compass,
  Expand,
  MapPin,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CustomSelect } from './CustomSelect';
import {
  ArchitecturalImage,
  ArchitecturalPatternLayer,
  BlurFocusReveal,
  MaskHeadline,
  MotionActionButton,
  ScrollCardReveal,
  ScrollZoomImageFrame,
  SideTextReveal,
  StaggeredTextReveal,
} from './MotionPrimitives';
import {
  formatArea,
  formatPropertyPrice,
  validateViewingPayload,
} from '../src/lib/property-utils';
import type { FloorPlanSpec } from '../src/db/schema';

export interface PropertyDetailData {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  categoryName: string;
  listingType: string;
  propertyType: string;
  status: string;
  price: number;
  currency: string;
  location: string;
  neighborhood: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  bedrooms: number;
  bathrooms: number;
  areaSqm: number;
  lotSqm: number | null;
  yearBuilt: number | null;
  architect: string | null;
  summary: string;
  description: string;
  amenities: string[];
  highlights: string[];
  floorPlans: FloorPlanSpec[];
  heroImage: string;
  images: Array<{
    id: number;
    url: string;
    caption: string;
    altText: string;
  }>;
  similar: Array<{
    id: number;
    slug: string;
    title: string;
    location: string;
    price: number;
    currency: string;
    listingType: string;
    bedrooms: number;
    bathrooms: number;
    areaSqm: number;
    heroImage: string;
  }>;
}

export function PropertyDetailClient({
  property,
}: {
  property: PropertyDetailData;
}) {
  const gallery =
    property.images.length > 0
      ? property.images
      : [
          {
            id: 0,
            url: property.heroImage,
            caption: property.title,
            altText: property.subtitle,
          },
        ];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeFloorIdx, setActiveFloorIdx] = useState(0);

  // Viewing request form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('10:00 AM');
  const [viewingType, setViewingType] = useState('Private In-Person');
  const [notes, setNotes] = useState('');
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmationCode, setConfirmationCode] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (lightboxOpen && e.key === 'ArrowRight') {
        setActiveImageIdx((prev) => (prev + 1) % gallery.length);
      }
      if (lightboxOpen && e.key === 'ArrowLeft') {
        setActiveImageIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, gallery.length]);

  const currentFloor = property.floorPlans[activeFloorIdx] ?? null;

  const buildViewingPayload = (overrides?: Partial<{
    fullName: string;
    email: string;
    phone: string;
    preferredDate: string;
    notes: string;
  }>) => ({
    propertySlug: property.slug,
    propertyTitle: property.title,
    fullName: overrides?.fullName ?? fullName,
    email: overrides?.email ?? email,
    phone: overrides?.phone ?? phone,
    preferredDate: overrides?.preferredDate ?? preferredDate,
    preferredTime,
    viewingType,
    notes: overrides?.notes ?? notes,
  });

  const syncViewingField = (
    field: string,
    overrides?: Parameters<typeof buildViewingPayload>[0]
  ) => {
    const nextErrors = validateViewingPayload(buildViewingPayload(overrides));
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

  const handleViewingBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    syncViewingField(field);
  };

  const viewingInputClass = (field: string, value: string) => {
    const hasError = Boolean(fieldErrors[field]);
    const isValid = Boolean(touched[field] && !hasError && value.trim().length > 0);
    return `w-full rounded-[16px] border px-3.5 py-2.5 text-sm text-[#141516] placeholder:text-[#8A8D93] transition-all duration-200 focus:outline-none ${
      hasError
        ? 'bg-[#FEF3F2]/70 border-[#B42318] shadow-[0_0_0_3px_rgba(180,35,24,0.12)]'
        : isValid
          ? 'bg-white border-emerald-700/40 focus:border-[#141516] focus:shadow-[0_0_0_3px_rgba(168,74,36,0.12)]'
          : 'bg-[#FAF9F6] hover:bg-white border-black/15 focus:bg-white focus:border-[#141516] focus:shadow-[0_0_0_3px_rgba(168,74,36,0.12)] shadow-[0_2px_6px_rgba(20,21,22,0.03)]'
    }`;
  };

  const handleViewingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const payload = buildViewingPayload();
    const errors = validateViewingPayload(payload);
    setTouched({
      fullName: true,
      email: true,
      phone: true,
      preferredDate: true,
    });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/viewings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setSubmitError(data.error || 'Unable to submit viewing request.');
        return;
      }
      setConfirmationCode(data.referenceCode);
      setFullName('');
      setEmail('');
      setPhone('');
      setNotes('');
      setTouched({});
      setFieldErrors({});
    } catch {
      setSubmitError('Network error while submitting your request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative overflow-x-clip pt-24 pb-24 bg-[#F7F6F3] min-h-screen">
      <ArchitecturalPatternLayer variant="grid" className="opacity-[0.025]" />
      <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8">
        {/* Breadcrumb & Header */}
        <div className="py-6 flex flex-wrap items-center justify-between gap-4 border-b border-black/10">
          <Link
            href="/properties"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-[#585A5E] hover:text-[#141516] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Properties</span>
          </Link>
          <div className="text-xs text-[#585A5E]">
            <span>{property.categoryName}</span>
            <span aria-hidden="true"> · </span>
            <span>{property.listingType === 'rent' ? 'For Lease' : 'For Sale'}</span>
            <span aria-hidden="true"> · </span>
            <span className="font-medium text-[#141516]">{property.status}</span>
          </div>
        </div>

        <div className="py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-3">
            <MaskHeadline immediate direction="left">
              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] leading-[1.06] text-[#141516]">
                {property.title}
              </h1>
            </MaskHeadline>
            <SideTextReveal immediate direction="left" delay={0.08}>
              <p className="text-base text-[#585A5E]">{property.subtitle}</p>
            </SideTextReveal>
            <p className="inline-flex items-center gap-1.5 text-sm text-[#141516]">
              <MapPin className="w-4 h-4 text-[#A84A24]" aria-hidden="true" />
              <span>{property.location}</span>
            </p>
          </div>
          <SideTextReveal immediate direction="right" delay={0.1} className="lg:col-span-4 lg:text-right space-y-1">
            <p className="text-xs uppercase tracking-[0.14em] text-[#585A5E]">
              {property.listingType === 'rent' ? 'Monthly Lease' : 'Asking Price'}
            </p>
            <p className="font-display text-3xl sm:text-4xl tabular-nums text-[#141516]">
              {formatPropertyPrice(
                property.price,
                property.currency,
                property.listingType
              )}
            </p>
          </SideTextReveal>
        </div>

        {/* Architectural Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[50px] bg-[#ECEAE4]">
            <AnimatePresence mode="wait">
              <motion.div
                key={gallery[activeImageIdx]?.url}
                initial={{ opacity: 0.45, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.45 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 rounded-[50px] overflow-hidden"
              >
                <ArchitecturalImage
                  src={gallery[activeImageIdx]?.url ?? property.heroImage}
                  alt={gallery[activeImageIdx]?.altText ?? property.title}
                  priority
                  sizes="100vw"
                />
              </motion.div>
            </AnimatePresence>

            <div className="absolute top-5 left-5 z-10 px-4 py-1.5 rounded-[50px] bg-black/65 backdrop-blur-md text-white text-xs font-mono-tabular">
              0{activeImageIdx + 1} / 0{gallery.length}
            </div>

            <div className="absolute bottom-5 right-5 flex items-center gap-2 z-10">
              {gallery.length > 1 && (
                <>
                  <MotionActionButton
                    onClick={() =>
                      setActiveImageIdx(
                        (prev) => (prev - 1 + gallery.length) % gallery.length
                      )
                    }
                    aria-label="Previous property image"
                    className="w-10 h-10 rounded-[50px] bg-black/70 text-white hover:bg-[#A84A24] flex items-center justify-center transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </MotionActionButton>
                  <MotionActionButton
                    onClick={() =>
                      setActiveImageIdx((prev) => (prev + 1) % gallery.length)
                    }
                    aria-label="Next property image"
                    className="w-10 h-10 rounded-[50px] bg-black/70 text-white hover:bg-[#A84A24] flex items-center justify-center transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </MotionActionButton>
                </>
              )}
              <MotionActionButton
                onClick={() => setLightboxOpen(true)}
                aria-label="Open full-screen gallery"
                className="inline-flex items-center gap-2 h-10 px-5 rounded-[50px] bg-black/75 text-white hover:bg-[#A84A24] text-xs font-medium transition-colors"
              >
                <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Expand</span>
              </MotionActionButton>
            </div>
          </div>

          {gallery.length > 1 && (
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {gallery.map((img, idx) => (
                <MotionActionButton
                  key={`${img.url}-${idx}`}
                  onClick={() => setActiveImageIdx(idx)}
                  aria-label={`View image ${idx + 1}: ${img.caption}`}
                  className={`relative aspect-[4/3] overflow-hidden rounded-[50px] border-2 transition-all ${
                    idx === activeImageIdx
                      ? 'border-[#A84A24]'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <ArchitecturalImage
                    src={img.url}
                    alt={img.altText}
                    sizes="200px"
                  />
                </MotionActionButton>
              ))}
            </div>
          )}
        </div>

        {/* Key Specs Bar */}
        <div className="my-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 py-6 border-y border-black/10 bg-white px-6 rounded-[28px]">
          <div>
            <p className="text-xs text-[#585A5E]">Bedrooms</p>
            <p className="font-display text-2xl tabular-nums text-[#141516]">
              {property.bedrooms}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#585A5E]">Bathrooms</p>
            <p className="font-display text-2xl tabular-nums text-[#141516]">
              {property.bathrooms}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#585A5E]">Interior Area</p>
            <p className="font-display text-2xl tabular-nums text-[#141516]">
              {property.areaSqm} m²
            </p>
          </div>
          <div>
            <p className="text-xs text-[#585A5E]">Lot Area</p>
            <p className="font-display text-2xl tabular-nums text-[#141516]">
              {property.lotSqm ? `${property.lotSqm} m²` : 'Private Terrace'}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#585A5E]">Property Type</p>
            <p className="font-display text-2xl text-[#141516]">
              {property.propertyType}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#585A5E]">Year Built</p>
            <p className="font-display text-2xl tabular-nums text-[#141516]">
              {property.yearBuilt ?? 'Contemporary'}
            </p>
          </div>
        </div>

        {/* Main Content + Sticky Inquiry Column */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-12">
            {/* Architectural Narrative */}
            <BlurFocusReveal direction="left" className="space-y-4">
              <h2 className="font-display text-2xl sm:text-3xl text-[#141516]">
                Architectural Narrative
              </h2>
              <div className="space-y-4 text-base text-[#36383B] leading-relaxed whitespace-pre-line">
                {property.description}
              </div>
            </BlurFocusReveal>

            {/* Highlights & Amenities */}
            {property.highlights.length > 0 && (
              <StaggeredTextReveal direction="left" className="pt-8 border-t border-black/10 space-y-4">
                <h2 className="font-display text-2xl text-[#141516]">
                  Key Spatial Highlights
                </h2>
                <ul className="space-y-3">
                  {property.highlights.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-[#36383B]">
                      <Check
                        className="w-4 h-4 text-[#A84A24] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </StaggeredTextReveal>
            )}

            {property.amenities.length > 0 && (
              <StaggeredTextReveal direction="left" className="pt-8 border-t border-black/10 space-y-4">
                <h2 className="font-display text-2xl text-[#141516]">
                  Features &amp; Specifications
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {property.amenities.map((amenity, i) => (
                    <div
                      key={i}
                      className="bg-white border border-black/10 rounded-[20px] px-4 py-3 text-sm text-[#141516]"
                    >
                      {amenity}
                    </div>
                  ))}
                </div>
              </StaggeredTextReveal>
            )}

            {/* Floor Plans */}
            {property.floorPlans.length > 0 && (
              <section className="pt-8 border-t border-black/10 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h2 className="font-display text-2xl text-[#141516]">
                    Floor Plan Architecture
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {property.floorPlans.map((plan, idx) => (
                      <MotionActionButton
                        key={plan.level}
                        onClick={() => setActiveFloorIdx(idx)}
                        className={`px-4 py-2 rounded-[50px] text-xs font-medium border transition-colors ${
                          idx === activeFloorIdx
                            ? 'bg-[#141516] text-white border-[#141516]'
                            : 'bg-white text-[#585A5E] border-black/15 hover:text-[#141516]'
                        }`}
                      >
                        {plan.level}
                      </MotionActionButton>
                    ))}
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {currentFloor && (
                    <motion.div
                      key={currentFloor.level}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="bg-white border border-black/10 rounded-[36px] p-6 sm:p-8 space-y-5"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-black/10 pb-4">
                        <h3 className="font-display text-xl text-[#141516]">
                          {currentFloor.level}
                        </h3>
                        <span className="font-mono-tabular text-sm text-[#585A5E]">
                          {formatArea(currentFloor.areaSqm)}
                        </span>
                      </div>
                      <p className="text-sm text-[#585A5E] leading-relaxed">
                        {currentFloor.description}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        {currentFloor.rooms.map((room, idx) => (
                          <div
                            key={room}
                            className="border border-dashed border-black/20 bg-[#F7F6F3] rounded-[50px] px-5 py-3 flex items-center justify-between text-xs text-[#141516]"
                          >
                            <span>{room}</span>
                            <span className="font-mono-tabular text-[#76787D]">
                              Zone 0{idx + 1}
                            </span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>
            )}

            {/* Location Context */}
            <section className="pt-8 border-t border-black/10 space-y-4">
              <h2 className="font-display text-2xl text-[#141516]">
                Location &amp; Orientation
              </h2>
              <div className="bg-white border border-black/10 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="space-y-1.5">
                  <p className="font-display text-xl text-[#141516]">
                    {property.neighborhood} · {property.city}, {property.country}
                  </p>
                  <p className="text-sm text-[#585A5E]">
                    Exact parcel coordinates and private site dossier are shared
                    upon confirmed viewing registration.
                  </p>
                </div>
                <div className="shrink-0 bg-[#F7F6F3] border border-black/10 px-4 py-3 text-xs font-mono-tabular text-[#141516] flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#A84A24]" aria-hidden="true" />
                  <span>
                    {property.latitude.toFixed(4)}° N,{' '}
                    {property.longitude.toFixed(4)}° E
                  </span>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Schedule Private Viewing Form */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-white border border-black/15 rounded-[40px] p-6 sm:p-8 space-y-6 shadow-[0_12px_32px_rgba(20,21,22,0.05)]">
              <div className="space-y-2 border-b border-black/10 pb-5">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#A84A24]">
                  Private Appointment
                </p>
                <h2 className="font-display text-2xl sm:text-3xl text-[#141516]">
                  Schedule a Viewing
                </h2>
                <p className="text-sm text-[#585A5E]">
                  Request an in-person architectural tour or live video walkthrough
                  for {property.title}.
                </p>
              </div>

              {confirmationCode ? (
                <div className="bg-[#F7F6F3] border border-[#141516]/20 p-6 space-y-3">
                  <p className="text-xs uppercase tracking-[0.14em] text-[#A84A24] font-semibold">
                    Viewing Request Recorded
                  </p>
                  <h3 className="font-display text-2xl text-[#141516]">
                    Thank you. Reference {confirmationCode}
                  </h3>
                  <p className="text-sm text-[#585A5E] leading-relaxed">
                    Your appointment request has been saved to our advisory desk. An
                    advisor will confirm timing directly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setConfirmationCode(null)}
                    className="mt-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#141516] underline"
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleViewingSubmit} noValidate className="space-y-4">
                  {submitError && (
                    <div
                      role="alert"
                      className="flex items-center gap-2 rounded-[16px] bg-[#FEF3F2] border border-[#FECDCA] text-[#B42318] px-4 py-3 text-xs font-medium"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="viewing-name"
                      className="block text-xs font-semibold text-[#141516] mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="viewing-name"
                      type="text"
                      value={fullName}
                      aria-invalid={Boolean(fieldErrors.fullName)}
                      onBlur={() => handleViewingBlur('fullName')}
                      onChange={(e) => {
                        const next = e.target.value;
                        setFullName(next);
                        if (touched.fullName || fieldErrors.fullName) {
                          syncViewingField('fullName', { fullName: next });
                        }
                      }}
                      placeholder="Your full name"
                      className={viewingInputClass('fullName', fullName)}
                    />
                    <AnimatePresence>
                      {fieldErrors.fullName && (
                        <motion.p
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="viewing-email"
                        className="block text-xs font-semibold text-[#141516] mb-1.5"
                      >
                        Email Address *
                      </label>
                      <input
                        id="viewing-email"
                        type="email"
                        value={email}
                        aria-invalid={Boolean(fieldErrors.email)}
                        onBlur={() => handleViewingBlur('email')}
                        onChange={(e) => {
                          const next = e.target.value;
                          setEmail(next);
                          if (touched.email || fieldErrors.email) {
                            syncViewingField('email', { email: next });
                          }
                        }}
                        placeholder="name@domain.com"
                        className={viewingInputClass('email', email)}
                      />
                      <AnimatePresence>
                        {fieldErrors.email && (
                          <motion.p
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

                    <div>
                      <label
                        htmlFor="viewing-phone"
                        className="block text-xs font-semibold text-[#141516] mb-1.5"
                      >
                        Phone Number *
                      </label>
                      <input
                        id="viewing-phone"
                        type="tel"
                        value={phone}
                        aria-invalid={Boolean(fieldErrors.phone)}
                        onBlur={() => handleViewingBlur('phone')}
                        onChange={(e) => {
                          const next = e.target.value;
                          setPhone(next);
                          if (touched.phone || fieldErrors.phone) {
                            syncViewingField('phone', { phone: next });
                          }
                        }}
                        placeholder="+1 212 555 0140"
                        className={viewingInputClass('phone', phone)}
                      />
                      <AnimatePresence>
                        {fieldErrors.phone && (
                          <motion.p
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
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="viewing-date"
                        className="block text-xs font-semibold text-[#141516] mb-1.5"
                      >
                        Preferred Date *
                      </label>
                      <div className="relative">
                        <Calendar
                          className="w-4 h-4 text-[#8A8D93] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          id="viewing-date"
                          type="date"
                          value={preferredDate}
                          aria-invalid={Boolean(fieldErrors.preferredDate)}
                          onBlur={() => handleViewingBlur('preferredDate')}
                          onChange={(e) => {
                            const next = e.target.value;
                            setPreferredDate(next);
                            if (touched.preferredDate || fieldErrors.preferredDate) {
                              syncViewingField('preferredDate', { preferredDate: next });
                            }
                          }}
                          className={`${viewingInputClass('preferredDate', preferredDate)} pl-10`}
                        />
                      </div>
                      <AnimatePresence>
                        {fieldErrors.preferredDate && (
                          <motion.p
                            role="alert"
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B42318]"
                          >
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{fieldErrors.preferredDate}</span>
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>

                    <div>
                      <label
                        htmlFor="viewing-time"
                        className="block text-xs font-semibold text-[#141516] mb-1.5"
                      >
                        Preferred Time *
                      </label>
                      <CustomSelect
                        id="viewing-time"
                        ariaLabel="Preferred viewing time"
                        value={preferredTime}
                        onChange={setPreferredTime}
                        leadingIcon={<Clock className="w-4 h-4" />}
                        options={[
                          { value: '10:00 AM', label: '10:00 AM' },
                          { value: '12:00 PM', label: '12:00 PM' },
                          { value: '02:30 PM', label: '02:30 PM' },
                          { value: '04:30 PM', label: '04:30 PM' },
                        ]}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="viewing-type"
                      className="block text-xs font-semibold text-[#141516] mb-1.5"
                    >
                      Appointment Format
                    </label>
                    <CustomSelect
                      id="viewing-type"
                      ariaLabel="Appointment Format"
                      value={viewingType}
                      onChange={setViewingType}
                      options={[
                        {
                          value: 'Private In-Person',
                          label: 'Private In-Person',
                          hint: 'On-site accompanied tour',
                        },
                        {
                          value: 'Live Video Walkthrough',
                          label: 'Live Video Walkthrough',
                          hint: 'Remote architectural briefing',
                        },
                      ]}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="viewing-notes"
                      className="block text-xs font-semibold text-[#141516] mb-1.5"
                    >
                      Additional Notes
                    </label>
                    <textarea
                      id="viewing-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Specific questions, architectural dossier requests, or scheduling flexibility..."
                      className={viewingInputClass('notes', notes)}
                    />
                  </div>

                  <MotionActionButton
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-[#141516] hover:bg-[#A84A24] disabled:opacity-60 text-white py-3.5 rounded-[50px] text-xs font-semibold uppercase tracking-[0.12em] transition-colors shadow-[0_12px_26px_rgba(20,21,22,0.14)]"
                  >
                    {submitting ? 'Submitting Request...' : 'Request Private Viewing'}
                  </MotionActionButton>
                </form>
              )}

              <div className="pt-4 border-t border-black/10 flex items-center justify-between text-xs text-[#585A5E]">
                <span>Have a general inquiry?</span>
                <Link
                  href={`/contact?property=${property.slug}`}
                  className="inline-flex items-center gap-1 font-semibold text-[#141516] hover:text-[#A84A24]"
                >
                  <span>Full Advisory Form</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* Similar Properties */}
        {property.similar.length > 0 && (
          <section className="mt-24 pt-16 border-t border-black/10">
            <div className="flex items-end justify-between mb-10">
              <MaskHeadline direction="left">
                <h2 className="font-display text-3xl text-[#141516]">
                  Similar Residences
                </h2>
              </MaskHeadline>
              <Link
                href="/properties"
                className="text-xs font-semibold uppercase tracking-[0.1em] text-[#141516] hover:text-[#A84A24]"
              >
                View All
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {property.similar.map((item, idx) => {
                const cardDir = idx % 3 === 0 ? 'left' : idx % 3 === 2 ? 'right' : 'up';
                return (
                <ScrollCardReveal key={item.id} direction={cardDir} delay={idx * 0.08}>
                  <Link
                    href={`/properties/${item.slug}`}
                    className="group block bg-white border border-black/10 rounded-[50px] p-4"
                  >
                    <ScrollZoomImageFrame direction={cardDir} className="aspect-[4/3] bg-[#ECEAE4]">
                      <ArchitecturalImage
                        src={item.heroImage}
                        alt={item.title}
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    </ScrollZoomImageFrame>
                    <div className="p-4 space-y-2">
                      <p className="font-mono-tabular text-xs font-semibold text-[#141516]">
                        {formatPropertyPrice(item.price, item.currency, item.listingType)}
                      </p>
                      <h3 className="font-display text-xl text-[#141516] group-hover:text-[#A84A24] transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[#585A5E]">
                        {item.location} · {item.bedrooms} Bed · {item.areaSqm} m²
                      </p>
                    </div>
                  </Link>
                </ScrollCardReveal>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Property image gallery lightbox"
            className="fixed inset-0 z-50 bg-black/95 text-white flex flex-col justify-between p-6"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs tracking-[0.14em] uppercase text-white/75">
                {property.title} — {activeImageIdx + 1} / {gallery.length}
              </p>
              <MotionActionButton
                onClick={() => setLightboxOpen(false)}
                aria-label="Close lightbox"
                className="w-10 h-10 rounded-[50px] flex items-center justify-center border border-white/25 hover:bg-white hover:text-black transition-colors"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </MotionActionButton>
            </div>

            <div className="relative flex-1 my-6 rounded-[50px] overflow-hidden">
              <ArchitecturalImage
                src={gallery[activeImageIdx]?.url ?? property.heroImage}
                alt={gallery[activeImageIdx]?.altText ?? property.title}
                sizes="100vw"
                className="object-contain"
              />
            </div>

            <div className="flex items-center justify-between text-sm text-white/80">
              <span>{gallery[activeImageIdx]?.caption}</span>
              <div className="flex items-center gap-2">
                <MotionActionButton
                  onClick={() =>
                    setActiveImageIdx(
                      (prev) => (prev - 1 + gallery.length) % gallery.length
                    )
                  }
                  aria-label="Previous image"
                  className="px-5 py-2 rounded-[50px] border border-white/25 hover:bg-white hover:text-black transition-colors text-xs"
                >
                  Previous
                </MotionActionButton>
                <MotionActionButton
                  onClick={() =>
                    setActiveImageIdx((prev) => (prev + 1) % gallery.length)
                  }
                  aria-label="Next image"
                  className="px-5 py-2 rounded-[50px] border border-white/25 hover:bg-white hover:text-black transition-colors text-xs"
                >
                  Next
                </MotionActionButton>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
