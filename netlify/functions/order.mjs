// Receives an order from the website and sends it to the store's WhatsApp through CallMeBot.
// The key never reaches the browser: set these in Netlify → Site configuration → Environment variables
//   CALLMEBOT_PHONE   = 9647813783701   (the number that receives orders, with 964)
//   CALLMEBOT_APIKEY  = the key CallMeBot sends you
const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

export default async (req) => {
  if (req.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
  let body;
  try { body = await req.json(); } catch { return json({ ok: false, error: 'bad request' }, 400); }

  // honeypot field that real customers never fill: pretend success, send nothing
  if (body.website) return json({ ok: true });

  const text = String(body.text || '').slice(0, 3500);
  const no = String(body.no || '').slice(0, 20);
  if (!text.includes('طلب جديد') || !/^DS-[\d-]+$/.test(no)) return json({ ok: false, error: 'bad order' }, 400);

  const phone = process.env.CALLMEBOT_PHONE, key = process.env.CALLMEBOT_APIKEY;
  if (!phone || !key) return json({ ok: false, error: 'not configured' }, 500);

  const url = 'https://api.callmebot.com/whatsapp.php?phone=' + encodeURIComponent(phone)
    + '&text=' + encodeURIComponent(text) + '&apikey=' + encodeURIComponent(key);
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(12000) });
    const reply = await r.text();
    const ok = r.ok && !/invalid|error|not allowed|blocked|wrong/i.test(reply);
    if (!ok) console.error('CallMeBot refused', r.status, reply.slice(0, 300));
    return json({ ok }, ok ? 200 : 502);
  } catch (e) {
    console.error('CallMeBot unreachable', e.message);
    return json({ ok: false, error: 'unreachable' }, 502);
  }
};

export const config = { path: '/api/order' };
