export interface PropertyFilterCriteria {
  search?: string;
  categorySlug?: string;
  listingType?: string;
  propertyType?: string;
  status?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  minBedrooms?: number | null;
  minBathrooms?: number | null;
  sortBy?: 'featured' | 'price-asc' | 'price-desc' | 'area-desc' | 'newest';
}

export interface FilterableProperty {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  categorySlug?: string | null;
  listingType: string;
  propertyType: string;
  status: string;
  price: number;
  currency: string;
  location: string;
  neighborhood: string;
  city: string;
  country: string;
  bedrooms: number;
  bathrooms: number;
  areaSqm: number;
  featured: boolean;
  createdAt: Date | string;
}

export function formatPropertyPrice(
  amount: number,
  currency: string = 'USD',
  listingType: string = 'sale'
): string {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    maximumFractionDigits: 0,
  });
  const formatted = formatter.format(amount);
  return listingType === 'rent' ? `${formatted} / mo` : formatted;
}

export function sqmToSqft(sqm: number): number {
  return Math.round(sqm * 10.7639);
}

export function formatArea(sqm: number): string {
  const formattedSqm = new Intl.NumberFormat('en-US').format(sqm);
  const formattedSqft = new Intl.NumberFormat('en-US').format(sqmToSqft(sqm));
  return `${formattedSqm} m² (${formattedSqft} sq ft)`;
}

export function slugifyText(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function filterAndSortProperties<T extends FilterableProperty>(
  items: T[],
  criteria: PropertyFilterCriteria
): T[] {
  const searchTerm = criteria.search?.trim().toLowerCase() ?? '';

  const filtered = items.filter((item) => {
    if (searchTerm) {
      const haystack = [
        item.title,
        item.subtitle,
        item.location,
        item.neighborhood,
        item.city,
        item.country,
        item.propertyType,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(searchTerm)) {
        return false;
      }
    }

    if (criteria.categorySlug && criteria.categorySlug !== 'all') {
      if (item.categorySlug !== criteria.categorySlug) return false;
    }

    if (criteria.listingType && criteria.listingType !== 'all') {
      if (item.listingType !== criteria.listingType) return false;
    }

    if (criteria.propertyType && criteria.propertyType !== 'all') {
      if (item.propertyType.toLowerCase() !== criteria.propertyType.toLowerCase()) {
        return false;
      }
    }

    if (criteria.status && criteria.status !== 'all') {
      if (item.status.toLowerCase() !== criteria.status.toLowerCase()) {
        return false;
      }
    }

    if (typeof criteria.minPrice === 'number' && criteria.minPrice > 0) {
      if (item.price < criteria.minPrice) return false;
    }

    if (typeof criteria.maxPrice === 'number' && criteria.maxPrice > 0) {
      if (item.price > criteria.maxPrice) return false;
    }

    if (typeof criteria.minBedrooms === 'number' && criteria.minBedrooms > 0) {
      if (item.bedrooms < criteria.minBedrooms) return false;
    }

    if (typeof criteria.minBathrooms === 'number' && criteria.minBathrooms > 0) {
      if (item.bathrooms < criteria.minBathrooms) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  const sortBy = criteria.sortBy ?? 'featured';

  sorted.sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'area-desc') return b.areaSqm - a.areaSqm;
    if (sortBy === 'newest') {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return b.price - a.price;
  });

  return sorted;
}

export interface InquiryFormPayload {
  fullName: string;
  email: string;
  phone: string;
  inquiryType: string;
  propertySlug?: string;
  propertyTitle?: string;
  preferredContact: string;
  message: string;
  privacyConsent: boolean;
}

export interface ViewingFormPayload {
  propertySlug: string;
  propertyTitle: string;
  fullName: string;
  email: string;
  phone: string;
  preferredDate: string;
  preferredTime: string;
  viewingType: string;
  notes?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+\d\s().-]{7,24}$/;

export function validateInquiryPayload(
  payload: InquiryFormPayload
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!payload.fullName || payload.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!payload.email || !EMAIL_PATTERN.test(payload.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!payload.phone || !PHONE_PATTERN.test(payload.phone.trim())) {
    errors.phone = 'Please enter a valid phone number.';
  }
  if (!payload.inquiryType || payload.inquiryType.trim().length < 2) {
    errors.inquiryType = 'Please select an inquiry category.';
  }
  if (!payload.message || payload.message.trim().length < 12) {
    errors.message = 'Please share a brief message (at least 12 characters).';
  }
  if (!payload.privacyConsent) {
    errors.privacyConsent = 'Consent is required to process your inquiry.';
  }

  return errors;
}

export function validateViewingPayload(
  payload: ViewingFormPayload
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!payload.fullName || payload.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!payload.email || !EMAIL_PATTERN.test(payload.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!payload.phone || !PHONE_PATTERN.test(payload.phone.trim())) {
    errors.phone = 'Please enter a valid phone number.';
  }
  if (!payload.preferredDate || payload.preferredDate.trim().length < 8) {
    errors.preferredDate = 'Please select a preferred date.';
  }
  if (!payload.preferredTime || payload.preferredTime.trim().length < 2) {
    errors.preferredTime = 'Please select a preferred time window.';
  }

  return errors;
}
