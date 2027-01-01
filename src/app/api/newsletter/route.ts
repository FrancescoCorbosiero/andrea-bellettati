import { NextResponse } from 'next/server';
import { newsletterSchema } from '@/lib/forms';
import { askNewsletter } from '@/lib/gestionale';
import { clientIp, rateLimit } from '@/lib/rateLimit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MIN_ELAPSED_MS = 1500;

/** Il modulo newsletter: stesse trappole per i bot dei questionari. */
export async function POST(req: Request) {
  if (!rateLimit(`newsletter:${clientIp(req)}`).ok) return NextResponse.json({ ok: false, error: 'rate-limited' }, { status: 429 });
  const data = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const parsed = newsletterSchema.safeParse(data);
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'invalid-payload' }, { status: 422 });
  if (parsed.data.company !== '' || parsed.data.elapsedMs < MIN_ELAPSED_MS) {
    console.warn('[newsletter] rifiutata: bot');
    return NextResponse.json({ ok: true });
  }
  const ok = await askNewsletter(parsed.data.email, '');
  return NextResponse.json({ ok }, { status: ok ? 200 : 503 });
}
