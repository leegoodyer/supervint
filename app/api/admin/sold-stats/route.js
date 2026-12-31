import { NextResponse } from 'next/server';
import { Redis } from '@upstash/redis';
import { isAdminAuthed } from '@/lib/admin-auth';

const kv = Redis.fromEnv();

// Admin-only sold-DB audit. Counts distinct sold items WITHOUT a full key scan:
// `sv:sold:recent` is a zset (soldAt -> itemId) maintained on every sale, so
// ZCARD gives the total instantly. The old `kv.keys('sv:sold:item:*')` scan
// broke once the DB grew past Upstash's "too many keys" limit — do NOT go back
// to a key scan. Probe detection (test/junk records) samples a bounded slice of
// the titles zset instead.
//
// ?recent=N also returns a breakdown of the most-recent N sold records by
// firstReportedBy (clientId) — used to see which accounts are feeding the DB.
export async function GET(request) {
  const ok = await isAdminAuthed();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // Distinct sold item count = cardinality of the recency zset.
  const total = await kv.zcard('sv:sold:recent');

  // ?growth=1 → how many items entered the DB in each recent window (zset score
  // is soldAt in ms). Cheap ZCOUNTs, no scans.
  let growth = null;
  const { searchParams: sp } = new URL(request.url);
  if (sp.get('growth') === '1') {
    try {
      const now = Date.now();
      const buckets = { h1: 1, h3: 3, h6: 6, h12: 12, h24: 24, h48: 48, d7: 168, d14: 336, d30: 720, d60: 1440 };
      growth = {};
      for (const [k, hrs] of Object.entries(buckets)) {
        growth[k] = await kv.zcount('sv:sold:recent', now - hrs * 3600 * 1000, now);
      }
      // When did the DB cross N items? ?growth=1&cross=20000 → soldAt of the
      // item at rank (total - N) in the ascending-by-soldAt zset.
      const crossN = parseInt(sp.get('cross') || '0', 10);
      if (crossN > 0 && total >= crossN) {
        // 0-based index of the crossN-th item in ascending soldAt order — the
        // item that brought the DB to crossN. (Was total-crossN: that ranked
        // from the wrong end and returned the crossN-th NEWEST.)
        const rank = crossN - 1;
        const hit = await kv.zrange('sv:sold:recent', rank, rank, { withScores: true });
        // upstash returns a flat pair: ["member", score]
        let score = null;
        if (Array.isArray(hit) && hit.length >= 2 && (typeof hit[0] === 'string' || typeof hit[0] === 'number')) {
          score = Number(hit[1]);
        } else if (Array.isArray(hit) && hit[0] && typeof hit[0] === 'object' && hit[0].score != null) {
          score = Number(hit[0].score);
        }
        growth.crossedAt = score ? new Date(score).toISOString() : null;
      }
    } catch (e) { growth = { error: String(e?.message || e).slice(0, 120) }; }
  }

  // Probe/junk scan: sample titles from the lexicographic titles zset.
  const probes = [];
  try {
    const sample = await kv.zrange('sv:sold:titles', 0, 199);
    for (const member of sample) {
      const [title, itemId] = String(member).split('||');
      if (/^(probe|z|q|probe[0-9x]?)$/i.test(title || '')) {
        probes.push({ itemId, title });
      }
    }
  } catch { /* best effort */ }

  // Optional reporter breakdown of the most-recent N sold records.
  let topReporters = null;
  const { searchParams } = new URL(request.url);
  const recentN = parseInt(searchParams.get('recent') || '0', 10);
  if (recentN > 0) {
    try {
      // Most-recent members by soldAt (zset ascending) = tail of the range.
      const size = await kv.zcard('sv:sold:recent');
      const start = Math.max(0, size - Math.min(recentN, 500));
      const itemIds = await kv.zrange('sv:sold:recent', start, size - 1);
      const tally = {};
      // Fetch records in chunks (Upstash mget is fine for a few hundred).
      for (let i = 0; i < itemIds.length; i += 100) {
        const chunk = itemIds.slice(i, i + 100);
        const keys = chunk.map((id) => `sv:sold:item:${id}`);
        const recs = await kv.mget(...keys);
        for (const r of recs) {
          if (!r) continue;
          const who = String(r.firstReportedBy || '(none)');
          tally[who] = (tally[who] || 0) + 1;
        }
      }
      topReporters = Object.entries(tally)
        .map(([clientId, count]) => ({ clientId, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 20);
    } catch (e) {
      topReporters = { error: String(e?.message || e).slice(0, 120) };
    }
  }

  return NextResponse.json({ ok: true, total, probeCount: probes.length, probes: probes.slice(0, 20), ...(growth ? { growth } : {}), ...(topReporters ? { topReporters } : {}) });
}
