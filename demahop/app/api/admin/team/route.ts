import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '../../../../src/db/index.ts';
import { invalidateCatalogCache } from '../../../../src/db/queries.ts';
import { teamMembers } from '../../../../src/db/schema.ts';
import { verifyAdminRequest } from '../../../../src/lib/auth-server.ts';
import { slugifyText } from '../../../../src/lib/property-utils.ts';

const teamSchema = z.object({
  name: z.string().trim().min(2).max(120),
  role: z.string().trim().min(2).max(120),
  department: z.string().trim().min(2).max(100),
  bio: z.string().trim().min(10).max(1500),
  email: z.string().trim().email().optional().nullable(),
  isPlaceholder: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = teamSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid team member fields.' }, { status: 400 });
    }

    const slug = `${slugifyText(parsed.data.name)}-${Date.now().toString(36).slice(-4)}`;
    const [created] = await db
      .insert(teamMembers)
      .values({
        ...parsed.data,
        slug,
        portraitUrl: null,
        sortOrder: 10,
      })
      .returning();

    invalidateCatalogCache();
    return NextResponse.json({ member: created }, { status: 201 });
  } catch (error) {
    console.error('Failed to add team member:', error);
    return NextResponse.json({ error: 'Failed to add team member.' }, { status: 500 });
  }
}
