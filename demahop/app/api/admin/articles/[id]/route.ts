import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '../../../../../src/db/index.ts';
import { invalidateCatalogCache } from '../../../../../src/db/queries.ts';
import { articles } from '../../../../../src/db/schema.ts';
import { verifyAdminRequest } from '../../../../../src/lib/auth-server.ts';

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  const articleId = Number(id);
  if (!Number.isInteger(articleId) || articleId <= 0) {
    return NextResponse.json({ error: 'Invalid article ID.' }, { status: 400 });
  }

  try {
    await db.delete(articles).where(eq(articles.id, articleId));
    invalidateCatalogCache();
    return NextResponse.json({ deletedId: articleId });
  } catch (error) {
    console.error('Failed to delete article:', error);
    return NextResponse.json({ error: 'Failed to delete article.' }, { status: 500 });
  }
}
