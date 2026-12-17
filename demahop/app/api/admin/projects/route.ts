import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '../../../../src/db/index.ts';
import { invalidateCatalogCache } from '../../../../src/db/queries.ts';
import { projects } from '../../../../src/db/schema.ts';
import { verifyAdminRequest } from '../../../../src/lib/auth-server.ts';
import { slugifyText } from '../../../../src/lib/property-utils.ts';

const projectSchema = z.object({
  title: z.string().trim().min(3).max(160),
  location: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(100),
  completionStatus: z.enum(['Completed', 'In Development', 'Upcoming']),
  completionYear: z.string().trim().min(4).max(20),
  totalUnits: z.number().int().positive(),
  architect: z.string().trim().min(2).max(120),
  heroImage: z
    .string()
    .trim()
    .default('/images/architectural_development_aerial_1795982612727.jpg'),
  summary: z.string().trim().min(10).max(500),
  description: z.string().trim().min(10).max(5000),
  featured: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = projectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid project payload.' }, { status: 400 });
    }

    const slug = `${slugifyText(parsed.data.title)}-${Date.now().toString(36).slice(-4)}`;
    const [created] = await db
      .insert(projects)
      .values({
        ...parsed.data,
        slug,
        galleryImages: [parsed.data.heroImage],
        details: {
          Architect: parsed.data.architect,
          Completion: parsed.data.completionYear,
          Residences: String(parsed.data.totalUnits),
        },
      })
      .returning();

    invalidateCatalogCache();
    return NextResponse.json({ project: created }, { status: 201 });
  } catch (error) {
    console.error('Failed to create project:', error);
    return NextResponse.json({ error: 'Failed to create project.' }, { status: 500 });
  }
}
