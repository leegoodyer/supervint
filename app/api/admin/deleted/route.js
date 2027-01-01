import { NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';
import { isAdminAuthed } from '@/lib/admin-auth';
import { normalizePlan } from '@/lib/plans';

export const runtime = 'nodejs';

const kv = Redis.fromEnv();

export async function GET() {
  if (!(await isAdminAuthed())) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  // 2027-01-01: kv.keys() is disabled by Upstash (total keys too large) —
  // this route has been 500ing. Use SCAN instead, same pattern as admin/users.
  const keys = [];
  let cursor = '0';
  do {
    const [nextCursor, batch] = await kv.scan(cursor, { match: 'sv:deleted:*', count: 100 });
    cursor = nextCursor;
    keys.push(...batch);
  } while (String(cursor) !== '0');

  if (keys.length === 0) {
    return NextResponse.json({ deleted: [] });
  }

  const records = await kv.mget(...keys);

  const deleted = keys
    .map((key, i) => {
      const record = records[i];
      if (!record) return null;
      const clientId = key.replace('sv:deleted:', '');
      return {
        clientId,
        plan:       normalizePlan(record.plan),
        email:      record.email      ?? null,
        customerId: record.customerId ?? null,
        mergedInto: record.mergedInto ?? null,
        deletedAt:  record.deletedAt  ?? null,
      };
    })
    .filter(Boolean)
    .sort((a, b) => (b.deletedAt ?? 0) - (a.deletedAt ?? 0));

  return NextResponse.json({ deleted });
}
