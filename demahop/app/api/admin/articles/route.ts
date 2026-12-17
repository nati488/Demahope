import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '../../../../src/db/index.ts';
import { invalidateCatalogCache } from '../../../../src/db/queries.ts';
import { articles } from '../../../../src/db/schema.ts';
import { verifyAdminRequest } from '../../../../src/lib/auth-server.ts';
import { slugifyText } from '../../../../src/lib/property-utils.ts';

const articleSchema = z.object({
  title: z.string().trim().min(4).max(180),
  category: z.string().trim().min(2).max(80),
  excerpt: z.string().trim().min(10).max(400),
  content: z.string().trim().min(20).max(10000),
  coverImage: z
    .string()
    .trim()
    .default('/images/penthouse_living_interior_1795982612860.jpg'),
  authorName: z.string().trim().min(2).max(100).default('DEMAHOP Editorial Desk'),
  authorRole: z.string().trim().min(2).max(100).default('Editorial'),
  readTimeMinutes: z.number().int().min(1).max(60).default(5),
  publishedAt: z.string().trim().default('November 2026'),
});

export async function POST(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = articleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid article payload.' }, { status: 400 });
    }

    const slug = `${slugifyText(parsed.data.title)}-${Date.now().toString(36).slice(-4)}`;
    const [created] = await db
      .insert(articles)
      .values({
        ...parsed.data,
        slug,
        featured: false,
      })
      .returning();

    invalidateCatalogCache();
    return NextResponse.json({ article: created }, { status: 201 });
  } catch (error) {
    console.error('Failed to publish article:', error);
    return NextResponse.json({ error: 'Failed to publish article.' }, { status: 500 });
  }
}
