import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getAllPropertiesWithDetails } from '../../src/db/queries.ts';
import { ContactClient } from '../../components/ContactClient';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Contact DEMAHOP Advisory',
  description:
    'Arrange a private viewing, submit a property inquiry, or connect with DEMAHOP real estate advisors.',
  alternates: { canonical: '/contact' },
};

export default async function ContactPage() {
  const allProperties = await getAllPropertiesWithDetails();
  const properties = allProperties.filter(
    (p) => p.status !== 'Sold' && p.status !== 'Rented'
  );
  const mapsApiKey =
    process.env.VITE_GOOGLE_MAPS_API_KEY ||
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
    '';

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F6F3]" />}>
      <ContactClient
        mapsApiKey={mapsApiKey}
        properties={properties.map((p) => ({
          slug: p.slug,
          title: p.title,
          location: p.location,
          neighborhood: p.neighborhood,
          city: p.city,
          country: p.country,
          latitude: p.latitude,
          longitude: p.longitude,
        }))}
      />
    </Suspense>
  );
}
