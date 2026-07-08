import { kv } from '@vercel/kv';

const KEY = 'mambo:vacances:entries';

function toNumber(value) {
  const n = Number(String(value || '0').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

function totals(entries) {
  const cashIn = entries.filter(e => e.type === 'service').reduce((s, e) => s + toNumber(e.cash), 0);
  const card = entries.filter(e => e.type === 'service').reduce((s, e) => s + toNumber(e.card), 0);
  const transfers = entries.filter(e => e.type === 'cash_transfer').reduce((s, e) => s + toNumber(e.amount), 0);
  return {
    cashIn,
    card,
    transfers,
    cashAvailable: cashIn - transfers,
    totalRevenue: cashIn + card
  };
}

export async function GET() {
  const entries = (await kv.get(KEY)) || [];
  entries.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return Response.json({ entries, totals: totals(entries) });
}

export async function POST(request) {
  const body = await request.json();
  const entries = (await kv.get(KEY)) || [];
  const entry = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    type: body.type === 'cash_transfer' ? 'cash_transfer' : 'service',
    employee: 'Franck',
    date: body.date || new Date().toISOString().slice(0, 10),
    products: String(body.products || '').trim(),
    note: String(body.note || '').trim(),
    cash: toNumber(body.cash),
    card: toNumber(body.card),
    amount: toNumber(body.amount)
  };
  entries.push(entry);
  await kv.set(KEY, entries);
  return Response.json({ ok: true, entry, totals: totals(entries) });
}
