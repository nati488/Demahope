import { NextRequest, NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../../../src/db/index.ts';
import { viewingRequests } from '../../../../src/db/schema.ts';
import { verifyAdminRequest } from '../../../../src/lib/auth-server.ts';

const patchSchema = z.object({
  status: z.enum(['Pending', 'Confirmed', 'Completed', 'Cancelled']).optional(),
  internalNotes: z.string().max(2000).nullable().optional(),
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
  const viewingId = Number(id);
  if (!Number.isInteger(viewingId) || viewingId <= 0) {
    return NextResponse.json({ error: 'Invalid viewing ID.' }, { status: 400 });
  }

  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid fields.' }, { status: 400 });
    }

    const [updated] = await db
      .update(viewingRequests)
      .set(parsed.data)
      .where(eq(viewingRequests.id, viewingId))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: 'Viewing request not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({ viewing: updated });
  } catch (error) {
    console.error('Failed to update viewing request:', error);
    return NextResponse.json(
      { error: 'Failed to update viewing request.' },
      { status: 500 }
    );
  }
}
