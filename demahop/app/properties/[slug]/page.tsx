import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPropertyBySlug } from '../../../src/db/queries.ts';
import { PropertyDetailClient } from '../../../components/PropertyDetailClient';
import { formatPropertyPrice } from '../../../src/lib/property-utils.ts';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) {
    return { title: 'Property Not Found' };
  }

  return {
    title: property.title,
    description: property.summary,
    openGraph: {
      title: `${property.title} — ${formatPropertyPrice(
        property.price,
        property.currency,
        property.listingType
      )}`,
      description: property.summary,
      images: [property.heroImage],
    },
    alternates: {
      canonical: `/properties/${property.slug}`,
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);

  if (!property) {
    notFound();
  }

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'SingleFamilyResidence',
    name: property.title,
    description: property.summary,
    numberOfRooms: property.bedrooms,
    floorSize: {
      '@type': 'QuantitativeValue',
      value: property.areaSqm,
      unitCode: 'MTK',
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: property.city,
      addressCountry: property.country,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <PropertyDetailClient property={property} />
    </>
  );
}
