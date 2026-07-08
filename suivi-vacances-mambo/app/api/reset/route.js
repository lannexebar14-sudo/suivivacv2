import { kv } from '@vercel/kv';
const KEY = 'mambo:vacances:entries';
export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  if (body.code !== '1803') return Response.json({ ok: false, error: 'Code invalide' }, { status: 401 });
  await kv.set(KEY, []);
  return Response.json({ ok: true });
}
