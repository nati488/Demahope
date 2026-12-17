import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '../../../src/db/index.ts';
import { properties, viewingRequests } from '../../../src/db/schema.ts';
import { verifyAdminRequest } from '../../../src/lib/auth-server.ts';
import { validateViewingPayload } from '../../../src/lib/property-utils.ts';
import { desc, eq } from 'drizzle-orm';

const viewingSchema = z.object({
  propertySlug: z.string().trim().min(1).max(160),
  propertyTitle: z.string().trim().min(1).max(200),
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(7).max(40),
  preferredDate: z.string().trim().min(8).max(40),
  preferredTime: z.string().trim().min(2).max(40),
  viewingType: z
    .enum(['Private In-Person', 'Live Video Walkthrough'])
    .default('Private In-Person'),
  notes: z.string().trim().max(2000).optional().nullable(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const fieldErrors = validateViewingPayload({
      propertySlug: String(body.propertySlug ?? ''),
      propertyTitle: String(body.propertyTitle ?? ''),
      fullName: String(body.fullName ?? ''),
      email: String(body.email ?? ''),
      phone: String(body.phone ?? ''),
      preferredDate: String(body.preferredDate ?? ''),
      preferredTime: String(body.preferredTime ?? ''),
      viewingType: String(body.viewingType ?? 'Private In-Person'),
      notes: body.notes ? String(body.notes) : undefined,
    });

    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json(
        { error: 'Please complete all required viewing fields.', fieldErrors },
        { status: 400 }
      );
    }

    const parsed = viewingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid viewing request data.' },
        { status: 400 }
      );
    }

    const matchedProp = await db
      .select({ id: properties.id, title: properties.title })
      .from(properties)
      .where(eq(properties.slug, parsed.data.propertySlug))
      .limit(1);

    const referenceCode = `VW-${Date.now().toString(36).toUpperCase().slice(-5)}-${Math.random()
      .toString(36)
      .substring(2, 5)
      .toUpperCase()}`;

    const [created] = await db
      .insert(viewingRequests)
      .values({
        referenceCode,
        propertyId: matchedProp[0]?.id ?? null,
        propertySlug: parsed.data.propertySlug,
        propertyTitle: matchedProp[0]?.title ?? parsed.data.propertyTitle,
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone,
        preferredDate: parsed.data.preferredDate,
        preferredTime: parsed.data.preferredTime,
        viewingType: parsed.data.viewingType,
        notes: parsed.data.notes || null,
        status: 'Pending',
      })
      .returning();

    return NextResponse.json(
      {
        id: created.id,
        referenceCode: created.referenceCode,
        status: created.status,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to persist viewing request:', error);
    return NextResponse.json(
      { error: 'Unable to schedule viewing right now. Please try again.' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const rows = await db
      .select()
      .from(viewingRequests)
      .orderBy(desc(viewingRequests.createdAt));
    return NextResponse.json({ viewings: rows });
  } catch (error) {
    console.error('Failed to load viewing requests:', error);
    return NextResponse.json(
      { error: 'Failed to load viewing requests.' },
      { status: 500 }
    );
  }
}
