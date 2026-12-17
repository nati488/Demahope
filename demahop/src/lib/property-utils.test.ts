import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterAndSortProperties,
  formatArea,
  formatPropertyPrice,
  slugifyText,
  validateInquiryPayload,
  validateViewingPayload,
  type FilterableProperty,
} from './property-utils';

const sampleProperties: FilterableProperty[] = [
  {
    id: 1,
    slug: 'cliffside-cantilever-villa',
    title: 'Cliffside Cantilever Villa',
    subtitle: 'Architectural coastal residence',
    categorySlug: 'architectural-villas',
    listingType: 'sale',
    propertyType: 'Villa',
    status: 'Available',
    price: 6850000,
    currency: 'USD',
    location: 'Coastal Ridge, Carmel Highlands',
    neighborhood: 'Carmel Highlands',
    city: 'Carmel',
    country: 'United States',
    bedrooms: 5,
    bathrooms: 6,
    areaSqm: 680,
    featured: true,
    createdAt: '2026-09-10T00:00:00Z',
  },
  {
    id: 2,
    slug: 'skyline-travertine-penthouse',
    title: 'Skyline Travertine Penthouse',
    subtitle: 'Double-height urban sanctuary',
    categorySlug: 'penthouses',
    listingType: 'rent',
    propertyType: 'Penthouse',
    status: 'Available',
    price: 28000,
    currency: 'USD',
    location: 'Tribeca North, New York',
    neighborhood: 'Tribeca',
    city: 'New York',
    country: 'United States',
    bedrooms: 3,
    bathrooms: 4,
    areaSqm: 410,
    featured: false,
    createdAt: '2026-10-05T00:00:00Z',
  },
  {
    id: 3,
    slug: 'olive-grove-limestone-estate',
    title: 'Olive Grove Limestone Estate',
    subtitle: 'Minimalist pavilion estate',
    categorySlug: 'private-estates',
    listingType: 'sale',
    propertyType: 'Estate',
    status: 'Sold',
    price: 9200000,
    currency: 'USD',
    location: 'Val dOrcia Hills, Tuscany',
    neighborhood: 'Val dOrcia',
    city: 'Siena',
    country: 'Italy',
    bedrooms: 6,
    bathrooms: 7,
    areaSqm: 840,
    featured: true,
    createdAt: '2026-08-01T00:00:00Z',
  },
];

test('formatPropertyPrice formats sale and rent prices cleanly', () => {
  assert.equal(formatPropertyPrice(6850000, 'USD', 'sale'), '$6,850,000');
  assert.equal(formatPropertyPrice(28000, 'USD', 'rent'), '$28,000 / mo');
});

test('formatArea converts square meters and square feet accurately', () => {
  assert.equal(formatArea(500), '500 m² (5,382 sq ft)');
});

test('slugifyText normalizes arbitrary titles to clean URL slugs', () => {
  assert.equal(
    slugifyText('  The Pavilion & Courtyard Residence! '),
    'the-pavilion-courtyard-residence'
  );
});

test('filterAndSortProperties filters by search, listingType, bedrooms, and status', () => {
  const forSale = filterAndSortProperties(sampleProperties, {
    listingType: 'sale',
    status: 'Available',
  });
  assert.equal(forSale.length, 1);
  assert.equal(forSale[0].slug, 'cliffside-cantilever-villa');

  const searchTuscany = filterAndSortProperties(sampleProperties, {
    search: 'tuscany',
  });
  assert.equal(searchTuscany.length, 1);
  assert.equal(searchTuscany[0].slug, 'olive-grove-limestone-estate');

  const sortedByArea = filterAndSortProperties(sampleProperties, {
    sortBy: 'area-desc',
  });
  assert.deepEqual(
    sortedByArea.map((p) => p.id),
    [3, 1, 2]
  );
});

test('validateInquiryPayload catches missing consent, bad email, and short message', () => {
  const invalidErrors = validateInquiryPayload({
    fullName: 'A',
    email: 'not-an-email',
    phone: '12',
    inquiryType: '',
    preferredContact: 'Email',
    message: 'Too short',
    privacyConsent: false,
  });

  assert.ok(invalidErrors.fullName);
  assert.ok(invalidErrors.email);
  assert.ok(invalidErrors.phone);
  assert.ok(invalidErrors.inquiryType);
  assert.ok(invalidErrors.message);
  assert.ok(invalidErrors.privacyConsent);

  const validErrors = validateInquiryPayload({
    fullName: 'Elena Rostova',
    email: 'elena@example.com',
    phone: '+1 212 555 0198',
    inquiryType: 'Property Inquiry',
    preferredContact: 'Email',
    message: 'Interested in architectural drawings and private viewing availability.',
    privacyConsent: true,
  });
  assert.deepEqual(validErrors, {});
});

test('validateViewingPayload validates required date, time, and contact info', () => {
  const invalidErrors = validateViewingPayload({
    propertySlug: 'cliffside-cantilever-villa',
    propertyTitle: 'Cliffside Cantilever Villa',
    fullName: '',
    email: 'invalid',
    phone: '',
    preferredDate: '',
    preferredTime: '',
    viewingType: 'Private In-Person',
  });

  assert.ok(invalidErrors.fullName);
  assert.ok(invalidErrors.email);
  assert.ok(invalidErrors.phone);
  assert.ok(invalidErrors.preferredDate);
  assert.ok(invalidErrors.preferredTime);

  const validErrors = validateViewingPayload({
    propertySlug: 'cliffside-cantilever-villa',
    propertyTitle: 'Cliffside Cantilever Villa',
    fullName: 'Marcus Vance',
    email: 'marcus@example.com',
    phone: '+44 20 7946 0921',
    preferredDate: '2026-12-12',
    preferredTime: '11:00 AM',
    viewingType: 'Private In-Person',
  });
  assert.deepEqual(validErrors, {});
});
