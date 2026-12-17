'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowUpRight,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CustomSelect } from './CustomSelect';
import {
  AmbientArchitecturalOrbs,
  ArchitecturalImage,
  ArchitecturalPatternLayer,
  ArchitecturalRule,
  MaskHeadline,
  MotionActionButton,
  ScrollCardReveal,
  ScrollZoomImageFrame,
  SideTextReveal,
  StaggeredTextReveal,
} from './MotionPrimitives';
import {
  filterAndSortProperties,
  formatArea,
  formatPropertyPrice,
  type FilterableProperty,
} from '../src/lib/property-utils';

export interface BrowserProperty extends FilterableProperty {
  heroImage: string;
  categoryName: string;
  summary: string;
}

export interface BrowserCategory {
  id: number;
  slug: string;
  name: string;
}

interface PropertiesBrowserProps {
  initialProperties: BrowserProperty[];
  categories: BrowserCategory[];
  initialCategory?: string;
  initialListingType?: string;
}

const PAGE_SIZE = 6;

export function PropertiesBrowser({
  initialProperties,
  categories,
  initialCategory = 'all',
  initialListingType = 'all',
}: PropertiesBrowserProps) {
  const searchParams = useSearchParams();
  const paramCategory = searchParams.get('category') ?? initialCategory;
  const paramListingType = searchParams.get('listingType') ?? initialListingType;

  const [search, setSearch] = useState('');
  const [prevParamCat, setPrevParamCat] = useState(paramCategory);
  const [prevParamListing, setPrevParamListing] = useState(paramListingType);
  const [categorySlug, setCategorySlug] = useState(paramCategory);
  const [listingType, setListingType] = useState(paramListingType);

  if (prevParamCat !== paramCategory) {
    setPrevParamCat(paramCategory);
    setCategorySlug(paramCategory);
  }
  if (prevParamListing !== paramListingType) {
    setPrevParamListing(paramListingType);
    setListingType(paramListingType);
  }
  const [propertyType, setPropertyType] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [minBedrooms, setMinBedrooms] = useState<number>(0);
  const [minBathrooms, setMinBathrooms] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [sortBy, setSortBy] = useState<
    'featured' | 'price-asc' | 'price-desc' | 'area-desc' | 'newest'
  >('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filteredProperties = useMemo(() => {
    const parsedMax = maxPrice ? Number(maxPrice) : null;
    return filterAndSortProperties(initialProperties, {
      search,
      categorySlug,
      listingType,
      propertyType,
      status: statusFilter,
      minBedrooms: minBedrooms || null,
      minBathrooms: minBathrooms || null,
      maxPrice: parsedMax && !Number.isNaN(parsedMax) ? parsedMax : null,
      sortBy,
    });
  }, [
    initialProperties,
    search,
    categorySlug,
    listingType,
    propertyType,
    statusFilter,
    minBedrooms,
    minBathrooms,
    maxPrice,
    sortBy,
  ]);

  const displayedProperties = filteredProperties.slice(0, visibleCount);
  const hasMore = filteredProperties.length > visibleCount;

  const hasActiveFilters =
    search.trim() !== '' ||
    categorySlug !== 'all' ||
    listingType !== 'all' ||
    propertyType !== 'all' ||
    statusFilter !== 'all' ||
    minBedrooms > 0 ||
    minBathrooms > 0 ||
    maxPrice !== '';

  const resetFilters = () => {
    setSearch('');
    setCategorySlug('all');
    setListingType('all');
    setPropertyType('all');
    setStatusFilter('all');
    setMinBedrooms(0);
    setMinBathrooms(0);
    setMaxPrice('');
    setSortBy('featured');
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="relative overflow-hidden pt-28 pb-24 bg-[#F7F6F3] min-h-screen">
      <ArchitecturalPatternLayer variant="grid" className="opacity-[0.035]" />
      <AmbientArchitecturalOrbs variant="warm" />
      <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-8">
        {/* Header */}
        <div className="pb-10 border-b border-black/10 space-y-4">
          <SideTextReveal immediate direction="left">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A84A24]">
              Curated Portfolio · Representative Residences
            </p>
          </SideTextReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <MaskHeadline immediate direction="left">
              <h1 className="font-display text-[2rem] sm:text-5xl lg:text-6xl text-[#141516] tracking-[-0.02em]">
                Architectural Properties
              </h1>
            </MaskHeadline>
            <StaggeredTextReveal immediate direction="right" delay={0.12}>
              <p className="text-sm text-[#585A5E] max-w-md leading-relaxed">
                Browse available architectural villas, double-height penthouses, and
                private estates. Every entry is connected live to the DEMAHOP catalog.
              </p>
            </StaggeredTextReveal>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="py-7 border-b border-black/10 space-y-5">
          <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#585A5E] absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <label htmlFor="property-search" className="sr-only">
                Search properties by location, title, or city
              </label>
              <input
                id="property-search"
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder="Search by residence, city, or neighborhood..."
                className="w-full bg-white border border-black/15 rounded-[50px] pl-10 pr-4 py-2.5 text-sm text-[#141516] placeholder:text-[#76787D] focus:outline-none focus:border-[#141516] transition-colors"
              />
            </div>

            {/* Primary Listing Type & View Toggle */}
            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label="Filter by listing type"
                className="inline-flex bg-[#ECEAE4] p-1 rounded-[50px]"
              >
                {[
                  { value: 'all', label: 'All' },
                  { value: 'sale', label: 'For Sale' },
                  { value: 'rent', label: 'For Lease' },
                ].map((tab) => (
                  <MotionActionButton
                    key={tab.value}
                    onClick={() => {
                      setListingType(tab.value);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    className={`px-4 py-1.5 rounded-[50px] text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      listingType === tab.value
                        ? 'bg-[#141516] text-white'
                        : 'text-[#585A5E] hover:text-[#141516]'
                    }`}
                  >
                    {tab.label}
                  </MotionActionButton>
                ))}
              </div>

              <MotionActionButton
                onClick={() => setShowAdvanced((prev) => !prev)}
                aria-expanded={showAdvanced}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[50px] text-xs font-medium bg-white border border-black/15 text-[#141516] hover:border-[#141516] transition-colors whitespace-nowrap shrink-0"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{showAdvanced ? 'Hide Filters' : 'More Filters'}</span>
              </MotionActionButton>

              <div className="flex items-center gap-1 border border-black/15 bg-white p-1 rounded-[50px]">
                <MotionActionButton
                  onClick={() => setViewMode('grid')}
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  className={`p-2 rounded-[50px] transition-colors ${
                    viewMode === 'grid'
                      ? 'bg-[#141516] text-white'
                      : 'text-[#585A5E] hover:text-[#141516]'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" aria-hidden="true" />
                </MotionActionButton>
                <MotionActionButton
                  onClick={() => setViewMode('list')}
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                  className={`p-2 rounded-[50px] transition-colors ${
                    viewMode === 'list'
                      ? 'bg-[#141516] text-white'
                      : 'text-[#585A5E] hover:text-[#141516]'
                  }`}
                >
                  <List className="w-4 h-4" aria-hidden="true" />
                </MotionActionButton>
              </div>
            </div>
          </div>

          {/* Category Strip */}
          <div className="flex flex-wrap items-center gap-2">
            <MotionActionButton
              onClick={() => {
                setCategorySlug('all');
                setVisibleCount(PAGE_SIZE);
              }}
              className={`px-4 py-1.5 rounded-[50px] text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                categorySlug === 'all'
                  ? 'border-[#141516] bg-[#141516] text-white'
                  : 'border-black/15 bg-white text-[#585A5E] hover:text-[#141516]'
              }`}
            >
              All Typologies
            </MotionActionButton>
            {categories.map((cat) => (
              <MotionActionButton
                key={cat.id}
                onClick={() => {
                  setCategorySlug(cat.slug);
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`px-4 py-1.5 rounded-[50px] text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  categorySlug === cat.slug
                    ? 'border-[#141516] bg-[#141516] text-white'
                    : 'border-black/15 bg-white text-[#585A5E] hover:text-[#141516]'
                }`}
              >
                {cat.name}
              </MotionActionButton>
            ))}
          </div>

          {/* Animated Advanced Filters Panel */}
          <AnimatePresence initial={false}>
            {showAdvanced && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-20"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-4 border-t border-black/10">
                  <div>
                    <label
                      htmlFor="filter-type"
                      className="block text-xs font-medium text-[#585A5E] mb-1.5"
                    >
                      Property Type
                    </label>
                    <CustomSelect
                      id="filter-type"
                      ariaLabel="Filter by property type"
                      size="sm"
                      value={propertyType}
                      onChange={setPropertyType}
                      options={[
                        { value: 'all', label: 'Any Type' },
                        { value: 'Villa', label: 'Villa' },
                        { value: 'Penthouse', label: 'Penthouse' },
                        { value: 'Estate', label: 'Estate' },
                        { value: 'Residence', label: 'Residence' },
                      ]}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="filter-status"
                      className="block text-xs font-medium text-[#585A5E] mb-1.5"
                    >
                      Availability
                    </label>
                    <CustomSelect
                      id="filter-status"
                      ariaLabel="Filter by availability"
                      size="sm"
                      value={statusFilter}
                      onChange={setStatusFilter}
                      options={[
                        { value: 'all', label: 'Any Status' },
                        { value: 'Available', label: 'Available' },
                        { value: 'Reserved', label: 'Reserved' },
                      ]}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="filter-bedrooms"
                      className="block text-xs font-medium text-[#585A5E] mb-1.5"
                    >
                      Bedrooms
                    </label>
                    <CustomSelect
                      id="filter-bedrooms"
                      ariaLabel="Filter by minimum bedrooms"
                      size="sm"
                      value={String(minBedrooms)}
                      onChange={(val) => setMinBedrooms(Number(val))}
                      options={[
                        { value: '0', label: 'Any Bedrooms' },
                        { value: '3', label: '3+ Bedrooms' },
                        { value: '4', label: '4+ Bedrooms' },
                        { value: '5', label: '5+ Bedrooms' },
                      ]}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="filter-bathrooms"
                      className="block text-xs font-medium text-[#585A5E] mb-1.5"
                    >
                      Bathrooms
                    </label>
                    <CustomSelect
                      id="filter-bathrooms"
                      ariaLabel="Filter by minimum bathrooms"
                      size="sm"
                      value={String(minBathrooms)}
                      onChange={(val) => setMinBathrooms(Number(val))}
                      options={[
                        { value: '0', label: 'Any Bathrooms' },
                        { value: '3', label: '3+ Bathrooms' },
                        { value: '4', label: '4+ Bathrooms' },
                        { value: '5', label: '5+ Bathrooms' },
                      ]}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="filter-max-price"
                      className="block text-xs font-medium text-[#585A5E] mb-1.5"
                    >
                      Max Price (USD)
                    </label>
                    <CustomSelect
                      id="filter-max-price"
                      ariaLabel="Filter by maximum price"
                      size="sm"
                      menuAlign="right"
                      value={maxPrice}
                      onChange={setMaxPrice}
                      options={[
                        { value: '', label: 'No Maximum' },
                        { value: '50000', label: 'Up to $50,000 (Lease)' },
                        { value: '5500000', label: 'Up to $5,500,000' },
                        { value: '7500000', label: 'Up to $7,500,000' },
                        { value: '10000000', label: 'Up to $10,000,000' },
                      ]}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results Count & Sort */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1 text-xs text-[#585A5E]">
            <div className="flex items-center gap-3">
              <span className="font-mono-tabular">
                Showing {displayedProperties.length} of {filteredProperties.length}{' '}
                residences
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-[#A84A24] hover:text-[#141516] font-medium transition-colors"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset Filters</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2.5 min-w-[230px]">
              <label htmlFor="sort-properties" className="text-[#585A5E] shrink-0">
                Sort:
              </label>
              <CustomSelect
                id="sort-properties"
                ariaLabel="Sort properties"
                size="sm"
                menuAlign="right"
                value={sortBy}
                onChange={(val) =>
                  setSortBy(
                    val as
                      | 'featured'
                      | 'price-asc'
                      | 'price-desc'
                      | 'area-desc'
                      | 'newest'
                  )
                }
                options={[
                  { value: 'featured', label: 'Curated Order' },
                  { value: 'price-asc', label: 'Price: Low to High' },
                  { value: 'price-desc', label: 'Price: High to Low' },
                  { value: 'area-desc', label: 'Interior Area: Largest' },
                  { value: 'newest', label: 'Newest Added' },
                ]}
              />
            </div>
          </div>
        </div>

        {/* Results Grid / List / Empty State */}
        {displayedProperties.length === 0 ? (
          <div className="py-24 text-center max-w-md mx-auto space-y-4">
            <h2 className="font-display text-2xl text-[#141516]">
              No matching residences found
            </h2>
            <p className="text-sm text-[#585A5E]">
              Try widening your search criteria, clearing price thresholds, or
              exploring all architectural typologies.
            </p>
            <MotionActionButton
              onClick={resetFilters}
              className="inline-flex items-center gap-2 bg-[#141516] text-white px-6 py-3 rounded-[50px] text-xs font-semibold uppercase tracking-[0.1em] hover:bg-[#A84A24] transition-colors"
            >
              Reset All Filters
            </MotionActionButton>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="pt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {displayedProperties.map((property, idx) => {
              const cardDir = idx % 3 === 0 ? 'left' : idx % 3 === 2 ? 'right' : 'up';
              return (
              <ScrollCardReveal
                key={property.id}
                direction={cardDir}
                delay={Math.min((idx % 3) * 0.08, 0.24)}
              >
                <Link
                  href={`/properties/${property.slug}`}
                  className="group block bg-white border border-black/10 hover:border-[#A84A24]/40 rounded-[50px] p-4 transition-all duration-300 hover:shadow-[0_18px_40px_rgba(20,21,22,0.08)]"
                >
                  <div className="relative">
                    <ScrollZoomImageFrame direction={cardDir} className="aspect-[4/3] w-full bg-[#ECEAE4]">
                      <ArchitecturalImage
                        src={property.heroImage}
                        alt={property.title}
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                      />
                    </ScrollZoomImageFrame>
                    <span className="absolute top-3.5 left-3.5 px-4 py-1.5 rounded-[50px] bg-black/65 backdrop-blur-md text-white text-[11px] font-semibold uppercase tracking-[0.12em]">
                      {property.listingType === 'rent' ? 'For Lease' : 'For Sale'} ·{' '}
                      {property.status}
                    </span>
                  </div>
                  <div className="p-4 pt-5 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#585A5E]">
                      <span>{property.propertyType}</span>
                      <span className="font-mono-tabular font-semibold text-[#141516] text-sm">
                        {formatPropertyPrice(
                          property.price,
                          property.currency,
                          property.listingType
                        )}
                      </span>
                    </div>
                    <h2 className="font-display text-2xl text-[#141516] group-hover:text-[#A84A24] transition-colors">
                      {property.title}
                    </h2>
                    <p className="text-xs text-[#585A5E]">{property.location}</p>
                    <p className="text-sm text-[#585A5E] line-clamp-2 leading-relaxed">
                      {property.summary}
                    </p>
                    <ArchitecturalRule />
                    <div className="pt-1 flex items-center justify-between text-xs text-[#585A5E]">
                      <span className="font-mono-tabular">
                        {property.bedrooms} Beds · {property.bathrooms} Baths ·{' '}
                        {property.areaSqm} m²
                      </span>
                      <span className="w-8 h-8 rounded-[50px] bg-[#F7F6F3] group-hover:bg-[#141516] group-hover:text-white inline-flex items-center justify-center transition-colors">
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              </ScrollCardReveal>
              );
            })}
          </div>
        ) : (
          <div className="pt-10 space-y-6">
            {displayedProperties.map((property, idx) => {
              const rowDir = idx % 2 === 0 ? 'left' : 'right';
              return (
              <ScrollCardReveal
                key={property.id}
                direction={rowDir}
                delay={Math.min((idx % 3) * 0.07, 0.21)}
              >
                <Link
                  href={`/properties/${property.slug}`}
                  className="group grid grid-cols-1 md:grid-cols-12 bg-white border border-black/10 rounded-[50px] p-4 hover:border-black/25 transition-colors"
                >
                  <ScrollZoomImageFrame direction={rowDir} className="md:col-span-5 aspect-[4/3] md:aspect-auto md:min-h-[260px] bg-[#ECEAE4]">
                    <ArchitecturalImage
                      src={property.heroImage}
                      alt={property.title}
                      sizes="(max-width: 768px) 100vw, 42vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </ScrollZoomImageFrame>
                  <div className="md:col-span-7 p-4 sm:p-8 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#585A5E]">
                        <span>
                          {property.categoryName} ·{' '}
                          {property.listingType === 'rent' ? 'For Lease' : 'For Sale'} ·{' '}
                          {property.status}
                        </span>
                        <span className="font-mono-tabular text-base font-semibold text-[#141516]">
                          {formatPropertyPrice(
                            property.price,
                            property.currency,
                            property.listingType
                          )}
                        </span>
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl text-[#141516] group-hover:text-[#A84A24] transition-colors">
                        {property.title}
                      </h2>
                      <p className="text-xs text-[#585A5E]">{property.location}</p>
                      <p className="text-sm text-[#585A5E] leading-relaxed">
                        {property.summary}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-black/10 flex flex-wrap items-center justify-between gap-4 text-xs text-[#585A5E]">
                      <span className="font-mono-tabular">
                        {property.bedrooms} Bedrooms · {property.bathrooms} Bathrooms ·{' '}
                        {formatArea(property.areaSqm)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.08em] text-[#141516] group-hover:text-[#A84A24]">
                        <span>Inspect Residence</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              </ScrollCardReveal>
              );
            })}
          </div>
        )}

        {/* Load More Pagination */}
        {hasMore && (
          <div className="pt-14 text-center">
            <MotionActionButton
              onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              className="px-8 py-3.5 rounded-[50px] border border-[#141516] text-xs font-semibold uppercase tracking-[0.12em] text-[#141516] hover:bg-[#141516] hover:text-white transition-colors"
            >
              Load More Residences
            </MotionActionButton>
          </div>
        )}
      </div>
    </div>
  );
}
