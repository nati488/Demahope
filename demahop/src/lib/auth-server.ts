import { NextRequest } from 'next/server';
import { count, eq } from 'drizzle-orm';
import { adminAuth } from './firebase-admin.ts';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

export interface AuthenticatedAdmin {
  uid: string;
  email: string;
  displayName: string | null;
  role: string;
}

const INITIAL_ADMIN_EMAIL = 'natnaelaklilu525@gmail.com';

export async function getOrCreateUserRecord(
  uid: string,
  email: string,
  displayName?: string | null
) {
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.uid, uid))
    .limit(1);

  if (existing.length > 0) {
    const updated = await db
      .update(users)
      .set({
        email,
        displayName: displayName ?? existing[0].displayName,
      })
      .where(eq(users.uid, uid))
      .returning();
    return updated[0];
  }

  const [{ totalUsers }] = await db.select({ totalUsers: count() }).from(users);
  const isInitialAdmin =
    email.toLowerCase() === INITIAL_ADMIN_EMAIL || Number(totalUsers) === 0;

  const inserted = await db
    .insert(users)
    .values({
      uid,
      email,
      displayName: displayName ?? null,
      role: isInitialAdmin ? 'admin' : 'viewer',
    })
    .onConflictDoUpdate({
      target: users.uid,
      set: {
        email,
        displayName: displayName ?? null,
      },
    })
    .returning();

  return inserted[0];
}

export async function verifyAdminRequest(
  req: NextRequest
): Promise<AuthenticatedAdmin | null> {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) return null;

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const email = decoded.email ?? '';
    if (!email) return null;

    const record = await getOrCreateUserRecord(
      decoded.uid,
      email,
      decoded.name ?? null
    );

    if (record.role !== 'admin' && record.role !== 'editor') {
      return null;
    }

    return {
      uid: record.uid,
      email: record.email,
      displayName: record.displayName,
      role: record.role,
    };
  } catch (err) {
    console.error('Firebase token verification error:', err);
    return null;
  }
}
