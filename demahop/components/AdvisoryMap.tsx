'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  Map as GoogleMap,
  Pin,
  useMap,
} from '@vis.gl/react-google-maps';
import { ArrowUpRight, Compass, MapPin, Navigation } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export interface MapLocationPin {
  slug: string;
  title: string;
  location: string;
  neighborhood: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
}

interface AdvisoryMapProps {
  apiKey: string;
  locations: MapLocationPin[];
  selectedSlug?: string;
  onSelectLocation?: (slug: string) => void;
}

function MapCameraController({
  center,
}: {
  center: { lat: number; lng: number };
}) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    map.panTo(center);
  }, [map, center]);

  return null;
}

export function AdvisoryMap({
  apiKey,
  locations,
  selectedSlug,
  onSelectLocation,
}: AdvisoryMapProps) {
  const shouldReduceMotion = useReducedMotion();
  const [internalSlug, setInternalSlug] = useState(
    selectedSlug || locations[0]?.slug || ''
  );
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [recenterTick, setRecenterTick] = useState(0);

  const activeSlug = selectedSlug || internalSlug;

  const activeLocation = useMemo(() => {
    return (
      locations.find((loc) => loc.slug === activeSlug) ??
      locations[0] ?? {
        slug: 'carmel-highlands',
        title: 'DEMAHOP Curated Residence',
        location: 'Carmel Highlands',
        neighborhood: 'Carmel Highlands',
        city: 'Carmel',
        country: 'United States',
        latitude: 36.5067,
        longitude: -121.9369,
      }
    );
  }, [activeSlug, locations]);

  const mapCenter = useMemo(
    () => ({
      lat: activeLocation.latitude,
      lng: activeLocation.longitude,
    }),
    // recenterTick deliberately retriggers panTo when user clicks Recenter
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeLocation.latitude, activeLocation.longitude, recenterTick]
  );

  // Two-tier Google Maps Demo Key quota detection
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const win = window as Window & { gm_authFailure?: () => void };
    const previousAuthFailure = win.gm_authFailure;
    win.gm_authFailure = () => {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      if (typeof previousAuthFailure === 'function') {
        previousAuthFailure();
      }
    };

    const origError = console.error;
    console.error = (...args: unknown[]) => {
      origError.apply(console, args);
      const msg = args.map((a) => String(a)).join(' ');
      if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
    };

    const onQuotaEvent = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaEvent);

    return () => {
      window.removeEventListener('gmp-quota-exceeded', onQuotaEvent);
      console.error = origError;
      win.gm_authFailure = previousAuthFailure;
    };
  }, []);

  const handleSelectPin = (slug: string) => {
    setInternalSlug(slug);
    onSelectLocation?.(slug);
  };

  const directionsHref = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${activeLocation.latitude},${activeLocation.longitude}`
  )}`;

  return (
    <div className="space-y-4">
      {quotaExceeded && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 px-4 py-2.5 rounded-[24px] text-xs md:text-sm text-center shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Location Selector Pills */}
      {locations.length > 1 && (
        <div
          aria-label="Representative portfolio map locations"
          className="flex flex-wrap items-center gap-2"
        >
          {locations.map((loc) => {
            const isSelected = loc.slug === activeLocation.slug;
            return (
              <button
                key={loc.slug}
                type="button"
                onClick={() => handleSelectPin(loc.slug)}
                className={`px-3.5 py-1.5 rounded-[50px] text-[11px] font-medium whitespace-nowrap border transition-all ${
                  isSelected
                    ? 'bg-[#141516] text-white border-[#141516] shadow-xs'
                    : 'bg-white text-[#585A5E] border-black/12 hover:border-black/30 hover:text-[#141516]'
                }`}
              >
                {loc.city} · {loc.neighborhood}
              </button>
            );
          })}
        </div>
      )}

      {/* Unified Map Canvas + Architectural Location Detail Panel */}
      <div className="rounded-[36px] bg-white border border-black/10 p-3 shadow-[0_18px_46px_rgba(20,21,22,0.07)] space-y-3">
        <div className="relative h-[320px] sm:h-[360px] w-full rounded-[26px] overflow-hidden border border-black/10 bg-[#ECEAE4]">
          {apiKey ? (
            <APIProvider apiKey={apiKey} language="en" region="US">
              <GoogleMap
                mapId="DEMO_MAP_ID"
                defaultCenter={mapCenter}
                defaultZoom={11}
                gestureHandling="greedy"
                disableDefaultUI={false}
                zoomControl={true}
                streetViewControl={false}
                mapTypeControl={false}
                fullscreenControl={false}
                internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                style={{ width: '100%', height: '100%' }}
              >
                <MapCameraController center={mapCenter} />
                {locations.map((loc) => {
                  const isSelected = loc.slug === activeLocation.slug;
                  return (
                    <AdvancedMarker
                      key={loc.slug}
                      position={{ lat: loc.latitude, lng: loc.longitude }}
                      title={loc.title}
                      onClick={() => handleSelectPin(loc.slug)}
                    >
                      <Pin
                        background={isSelected ? '#A84A24' : '#141516'}
                        borderColor={isSelected ? '#FFFFFF' : '#ECEAE4'}
                        glyphColor="#FFFFFF"
                        scale={isSelected ? 1.2 : 0.95}
                      />
                    </AdvancedMarker>
                  );
                })}
              </GoogleMap>
            </APIProvider>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#ECEAE4] to-[#DFDDD5] text-[#141516]">
              <MapPin className="w-7 h-7 text-[#A84A24] mb-3" aria-hidden="true" />
              <p className="font-display text-xl">{activeLocation.title}</p>
              <p className="text-xs text-[#585A5E] mt-1">
                {activeLocation.city}, {activeLocation.country}
              </p>
            </div>
          )}

          {/* Top Floating Map Controls */}
          <div className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-10">
            <div className="pointer-events-auto inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[50px] bg-white/95 backdrop-blur-md border border-black/10 shadow-sm text-[11px] font-semibold uppercase tracking-[0.14em] text-[#141516]">
              <span className="w-2 h-2 rounded-full bg-[#A84A24]" />
              <span>Private Viewing Pin</span>
            </div>

            <button
              type="button"
              onClick={() => setRecenterTick((t) => t + 1)}
              aria-label="Recenter map on selected location"
              className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[50px] bg-[#141516]/90 backdrop-blur-md text-white hover:bg-[#A84A24] text-[11px] font-semibold uppercase tracking-[0.12em] shadow-sm transition-colors"
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Recenter</span>
            </button>
          </div>
        </div>

        {/* Unobstructed Architectural Location Card Below Map */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLocation.slug}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-[24px] bg-[#FAF9F6] border border-black/8 p-4 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A84A24]">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {activeLocation.neighborhood} · {activeLocation.city},{' '}
                  {activeLocation.country}
                </span>
              </div>
              <h3 className="font-display text-lg sm:text-xl text-[#141516] leading-snug">
                {activeLocation.title}
              </h3>
              <p className="font-mono-tabular text-[11px] text-[#585A5E]">
                {activeLocation.latitude.toFixed(4)}° N,{' '}
                {activeLocation.longitude.toFixed(4)}° E · Viewing by appointment
              </p>
            </div>

            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#141516] hover:bg-[#A84A24] text-white px-5 py-3 rounded-[50px] text-xs font-semibold uppercase tracking-[0.1em] whitespace-nowrap shrink-0 transition-colors"
            >
              <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Get Directions</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
