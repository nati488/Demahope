import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '../../../src/db/index.ts';
import { contactInquiries } from '../../../src/db/schema.ts';
import { verifyAdminRequest } from '../../../src/lib/auth-server.ts';
import { validateInquiryPayload } from '../../../src/lib/property-utils.ts';
import { desc } from 'drizzle-orm';

const inquirySchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(7).max(40),
  inquiryType: z.string().trim().min(2).max(80),
  propertySlug: z.string().trim().max(160).optional().nullable(),
  propertyTitle: z.string().trim().max(200).optional().nullable(),
  preferredContact: z.enum(['Email', 'Phone', 'WhatsApp']).default('Email'),
  message: z.string().trim().min(12).max(4000),
  privacyConsent: z.boolean().refine((val) => val === true, {
    message: 'Privacy consent is required.',
  }),
  website: z.string().optional(), // honeypot
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (body.website && String(body.website).trim().length > 0) {
      return NextResponse.json({ error: 'Invalid submission.' }, { status: 400 });
    }

    const fieldErrors = validateInquiryPayload({
      fullName: String(body.fullName ?? ''),
      email: String(body.email ?? ''),
      phone: String(body.phone ?? ''),
      inquiryType: String(body.inquiryType ?? ''),
      propertySlug: body.propertySlug ? String(body.propertySlug) : undefined,
      propertyTitle: body.propertyTitle ? String(body.propertyTitle) : undefined,
      preferredContact: String(body.preferredContact ?? 'Email'),
      message: String(body.message ?? ''),
      privacyConsent: Boolean(body.privacyConsent),
    });

    if (Object.keys(fieldErrors).length > 0) {
      return NextResponse.json(
        { error: 'Please verify your form entries.', fieldErrors },
        { status: 400 }
      );
    }

    const parsed = inquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid inquiry details submitted.' },
        { status: 400 }
      );
    }

    const referenceCode = `DMH-${Date.now().toString(36).toUpperCase().slice(-5)}-${Math.random()
      .toString(36)
      .substring(2, 5)
      .toUpperCase()}`;

    const [created] = await db
      .insert(contactInquiries)
      .values({
        referenceCode,
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone,
        inquiryType: parsed.data.inquiryType,
        propertySlug: parsed.data.propertySlug || null,
        propertyTitle: parsed.data.propertyTitle || null,
        preferredContact: parsed.data.preferredContact,
        message: parsed.data.message,
        privacyConsent: true,
        status: 'New',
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
    console.error('Failed to persist inquiry:', error);
    return NextResponse.json(
      { error: 'Unable to submit your inquiry right now. Please try again.' },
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
      .from(contactInquiries)
      .orderBy(desc(contactInquiries.createdAt));
    return NextResponse.json({ inquiries: rows });
  } catch (error) {
    console.error('Failed to fetch inquiries:', error);
    return NextResponse.json(
      { error: 'Failed to load inquiries.' },
      { status: 500 }
    );
  }
}
