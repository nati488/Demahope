import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getAllCategories, getAllPropertiesWithDetails } from '../../src/db/queries.ts';
import { PropertiesBrowser } from '../../components/PropertiesBrowser';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Architectural Properties',
  description:
    'Search and filter luxury architectural villas, urban penthouses, and private estates curated by DEMAHOP.',
  alternates: {
    canonical: '/properties',
  },
};

export default async function PropertiesPage() {
  const [allProperties, categories] = await Promise.all([
    getAllPropertiesWithDetails(),
    getAllCategories(),
  ]);

  const properties = allProperties.filter(
    (p) => p.status !== 'Sold' && p.status !== 'Rented'
  );

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F6F3]" />}>
      <PropertiesBrowser initialProperties={properties} categories={categories} />
    </Suspense>
  );
}
