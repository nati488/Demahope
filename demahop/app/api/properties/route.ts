import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '../../../src/db/index.ts';
import {
  getAllCategories,
  getAllPropertiesWithDetails,
  invalidateCatalogCache,
} from '../../../src/db/queries.ts';
import { properties, propertyImages } from '../../../src/db/schema.ts';
import { verifyAdminRequest } from '../../../src/lib/auth-server.ts';
import { filterAndSortProperties, slugifyText } from '../../../src/lib/property-utils.ts';

const createPropertySchema = z.object({
  title: z.string().trim().min(3).max(160),
  subtitle: z.string().trim().min(3).max(200),
  categoryId: z.number().int().positive().nullable().optional(),
  listingType: z.enum(['sale', 'rent']).default('sale'),
  propertyType: z.string().trim().min(2).max(60),
  status: z.enum(['Available', 'Reserved', 'Sold', 'Rented']).default('Available'),
  price: z.number().int().positive(),
  currency: z.string().trim().min(3).max(6).default('USD'),
  location: z.string().trim().min(2).max(160),
  neighborhood: z.string().trim().min(2).max(100),
  city: z.string().trim().min(2).max(100),
  country: z.string().trim().min(2).max(100),
  latitude: z.number().default(36.5067),
  longitude: z.number().default(-121.9369),
  bedrooms: z.number().int().min(0).max(50),
  bathrooms: z.number().int().min(1).max(50),
  areaSqm: z.number().int().positive(),
  lotSqm: z.number().int().positive().nullable().optional(),
  yearBuilt: z.number().int().min(1800).max(2035).nullable().optional(),
  architect: z.string().trim().max(120).nullable().optional(),
  featured: z.boolean().default(false),
  summary: z.string().trim().min(10).max(600),
  description: z.string().trim().min(20).max(6000),
  amenities: z.array(z.string().trim()).default([]),
  highlights: z.array(z.string().trim()).default([]),
  heroImage: z
    .string()
    .trim()
    .default('/images/hero_cantilever_residence_1795982612211.jpg'),
});

export async function GET(req: NextRequest) {
  try {
    const [items, categories] = await Promise.all([
      getAllPropertiesWithDetails(),
      getAllCategories(),
    ]);

    const params = req.nextUrl.searchParams;
    const filtered = filterAndSortProperties(items, {
      search: params.get('search') ?? undefined,
      categorySlug: params.get('category') ?? undefined,
      listingType: params.get('listingType') ?? undefined,
      propertyType: params.get('propertyType') ?? undefined,
      status: params.get('status') ?? undefined,
      minPrice: params.get('minPrice') ? Number(params.get('minPrice')) : undefined,
      maxPrice: params.get('maxPrice') ? Number(params.get('maxPrice')) : undefined,
      minBedrooms: params.get('bedrooms') ? Number(params.get('bedrooms')) : undefined,
      minBathrooms: params.get('bathrooms') ? Number(params.get('bathrooms')) : undefined,
      sortBy:
        (params.get('sort') as
          | 'featured'
          | 'price-asc'
          | 'price-desc'
          | 'area-desc'
          | 'newest') ?? 'featured',
    });

    return NextResponse.json({ properties: filtered, categories });
  } catch (error) {
    console.error('Failed to fetch properties:', error);
    return NextResponse.json(
      { error: 'Unable to load properties.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = createPropertySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid property fields.', issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const baseSlug = slugifyText(parsed.data.title);
    const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

    const [created] = await db
      .insert(properties)
      .values({
        ...parsed.data,
        slug,
        floorPlans: [
          {
            level: 'Primary Floor',
            areaSqm: parsed.data.areaSqm,
            rooms: ['Main Living Gallery', 'Kitchen & Dining', 'Primary Suite'],
            description: 'Architectural floorplan overview available upon inquiry.',
          },
        ],
      })
      .returning();

    await db.insert(propertyImages).values({
      propertyId: created.id,
      url: parsed.data.heroImage,
      caption: parsed.data.title,
      altText: parsed.data.subtitle,
      sortOrder: 1,
    });

    invalidateCatalogCache();
    return NextResponse.json({ property: created }, { status: 201 });
  } catch (error) {
    console.error('Failed to create property:', error);
    return NextResponse.json(
      { error: 'Failed to create property.' },
      { status: 500 }
    );
  }
}
