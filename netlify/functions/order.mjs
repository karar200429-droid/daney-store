// Receives an order from the website and delivers it to:
//   1. the store's Telegram (instant notification from the store's own bot)
//   2. a Google Sheet (one row per order, to track status)
// Keys stay on the server. Set them in Netlify → Site configuration → Environment variables:
//   TELEGRAM_BOT_TOKEN  from @BotFather
//   TELEGRAM_CHAT_ID    the chat (or group) that receives orders
//   SHEET_WEBHOOK_URL   the Google Apps Script web app URL (see google-sheet/apps-script.gs)
//   SHEET_SECRET        the same secret word written in the Apps Script
// The order counts as received if at least one of the two succeeds.

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const str = (v, max = 300) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, max);
const num = v => (Number.isFinite(+v) ? Math.round(+v) : 0);
const iqd = n => n.toLocaleString('en-US') + ' د.ع';
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function readOrder(body) {
  const no = str(body.no, 20);
  if (!/^DS-[\d-]+$/.test(no)) return null;
  const c = body.customer || {};
  const customer = { name: str(c.name, 80), phone: str(c.phone, 15), gov: str(c.gov, 30), addr: str(c.addr, 300), note: str(c.note, 500) };
  if (!customer.name || !customer.addr || !/^07\d{9}$/.test(customer.phone)) return null;
  const items = (Array.isArray(body.items) ? body.items : []).slice(0, 50).map(i => ({
    name: str(i.name, 100), options: str(i.options, 150), size: str(i.size, 10), qty: Math.max(1, Math.min(99, num(i.qty))), total: num(i.total),
  })).filter(i => i.name);
  if (!items.length) return null;
  const t = body.totals || {};
  const payment = str(body.payment, 40) || 'كاش عند الاستلام';
  return { no, customer, items, payment, transfer: !!body.transfer,
           totals: { sub: num(t.sub), disc: num(t.disc), ship: num(t.ship), total: num(t.total) } };
}

export function telegramText(o) {
  const { customer: c, totals: t } = o, L = [];
  L.push(`🛒 <b>طلب جديد</b> · <code>${o.no}</code>`, '');
  o.items.forEach((i, k) => {
    L.push(`<b>${k + 1}) ${esc(i.name)}</b>`);
    if (i.options) L.push(`   ${esc(i.options)}`);
    L.push(`   ${i.size ? `المقاس ${esc(i.size)} × ` : 'العدد '}${i.qty} = ${iqd(i.total)}`);
  });
  L.push('', `المجموع: ${iqd(t.sub)}`);
  if (t.disc) L.push(`خصم البجامات: −${iqd(t.disc)}`);
  L.push(`التوصيل: ${t.ship ? iqd(t.ship) : 'مجاني 🎉'}`, `<b>الإجمالي: ${iqd(t.total)}</b>`, '');
  L.push(`👤 ${esc(c.name)}`, `📞 ${c.phone}`, `📍 ${esc(c.gov)} – ${esc(c.addr)}`);
  if (c.note) L.push(`📝 ${esc(c.note)}`);
  L.push(`💵 الدفع: <b>${esc(o.payment)}</b>`);
  if (o.transfer) L.push('⚠️ تواصل مع الزبون وارسله رقم التحويل');
  L.push('', `<a href="https://wa.me/964${c.phone.slice(1)}">راسل الزبون على واتساب</a>`);
  return L.join('\n');
}

async function toTelegram(o, env) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return 'not configured';
  const r = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(10000),
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: telegramText(o), parse_mode: 'HTML', disable_web_page_preview: true }),
  });
  const d = await r.json().catch(() => ({}));
  return d.ok ? 'ok' : `telegram ${r.status} ${d.description || ''}`;
}

async function toSheet(o, env) {
  if (!env.SHEET_WEBHOOK_URL || !env.SHEET_SECRET) return 'not configured';
  const r = await fetch(env.SHEET_WEBHOOK_URL, {
    method: 'POST', headers: { 'content-type': 'text/plain' }, signal: AbortSignal.timeout(15000),
    body: JSON.stringify({ secret: env.SHEET_SECRET, ...o }),
  });
  const d = await r.json().catch(() => ({}));
  return d.ok ? 'ok' : `sheet ${r.status} ${d.error || ''}`;
}

export default async (req) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
  let body;
  try { body = await req.json(); } catch { return json({ ok: false, error: 'bad request' }, 400); }
  if (body.website) return json({ ok: true });              // honeypot: bots fill it, customers never see it
  const o = readOrder(body);
  if (!o) return json({ ok: false, error: 'bad order' }, 400);

  const env = process.env;
  const [tg, sh] = await Promise.all([toTelegram(o, env), toSheet(o, env)].map(p => p.catch(e => 'error ' + e.message)));
  if (tg !== 'ok') console.error('Telegram:', tg);
  if (sh !== 'ok') console.error('Sheet:', sh);
  const ok = tg === 'ok' || sh === 'ok';
  return json({ ok, telegram: tg === 'ok', sheet: sh === 'ok' }, ok ? 200 : 502);
};

export const config = { path: '/api/order' };
