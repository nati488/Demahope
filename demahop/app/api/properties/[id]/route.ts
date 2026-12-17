import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../../../src/db/index.ts';
import { invalidateCatalogCache } from '../../../../src/db/queries.ts';
import { properties } from '../../../../src/db/schema.ts';
import { verifyAdminRequest } from '../../../../src/lib/auth-server.ts';

const updatePropertySchema = z.object({
  title: z.string().trim().min(3).max(160).optional(),
  subtitle: z.string().trim().min(3).max(200).optional(),
  listingType: z.enum(['sale', 'rent']).optional(),
  propertyType: z.string().trim().min(2).max(60).optional(),
  status: z.enum(['Available', 'Reserved', 'Sold', 'Rented']).optional(),
  price: z.number().int().positive().optional(),
  location: z.string().trim().min(2).max(160).optional(),
  bedrooms: z.number().int().min(0).max(50).optional(),
  bathrooms: z.number().int().min(1).max(50).optional(),
  areaSqm: z.number().int().positive().optional(),
  featured: z.boolean().optional(),
  summary: z.string().trim().min(10).max(600).optional(),
  description: z.string().trim().min(10).max(6000).optional(),
  heroImage: z.string().trim().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const propertyId = Number(id);
  if (!Number.isInteger(propertyId) || propertyId <= 0) {
    return NextResponse.json({ error: 'Invalid property ID.' }, { status: 400 });
  }

  try {
    const body = await req.json();
    const parsed = updatePropertySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid update payload.' },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(properties)
      .set({
        ...parsed.data,
        updatedAt: new Date(),
      })
      .where(eq(properties.id, propertyId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: 'Property not found.' }, { status: 404 });
    }

    invalidateCatalogCache();
    return NextResponse.json({ property: updated });
  } catch (error) {
    console.error('Failed to update property:', error);
    return NextResponse.json(
      { error: 'Failed to update property.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const propertyId = Number(id);
  if (!Number.isInteger(propertyId) || propertyId <= 0) {
    return NextResponse.json({ error: 'Invalid property ID.' }, { status: 400 });
  }

  try {
    const deleted = await db
      .delete(properties)
      .where(eq(properties.id, propertyId))
      .returning();

    if (deleted.length === 0) {
      return NextResponse.json({ error: 'Property not found.' }, { status: 404 });
    }

    invalidateCatalogCache();
    return NextResponse.json({ deletedId: propertyId });
  } catch (error) {
    console.error('Failed to delete property:', error);
    return NextResponse.json(
      { error: 'Failed to delete property.' },
      { status: 500 }
    );
  }
}
