(() => {
'use strict';
const S = window.STORE, PRODUCTS = window.PRODUCTS, GOV = window.GOVERNORATES, CATS = window.CATEGORIES;
const DEFAULT_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
PRODUCTS.forEach(p => { p.options = p.options || []; });
const CART_KEY = 'daney_cart_v2', CUST_KEY = 'daney_customer_v1';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const img = f => 'images/' + f;
const iqd = n => n.toLocaleString('en-US') + ' د.ع';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byId = id => PRODUCTS.find(p => p.id === id);
const waLink = text => `https://wa.me/${S.whatsapp}` + (text ? `?text=${encodeURIComponent(text)}` : '');
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

/* ---------------- variant logic ---------------- */
const sizesOf = p => p.sizes || DEFAULT_SIZES;
const valueOf = (p, key, id) => p.options.find(o => o.key === key)?.values.find(v => v.id === id);
const variantOf = (p, sel) => p.variants?.find(v => p.options.every(o => v[o.key] === sel[o.key]));

// values of an option that exist together with the options chosen before it
function availableValues(p, idx, sel) {
  const o = p.options[idx];
  if (!p.variants) return o.values;
  const prior = p.options.slice(0, idx);
  return o.values.filter(val => p.variants.some(v => v[o.key] === val.id && prior.every(po => v[po.key] === sel[po.key])));
}
// make a selection valid; keys given in `partial` win where possible
function resolve(p, partial = {}) {
  let seed = { ...partial };
  if (p.variants) {
    const v = p.variants.find(v => Object.entries(partial).every(([k, val]) => v[k] === val));
    if (v) p.options.forEach(o => { seed[o.key] = v[o.key]; });
  }
  const out = {};
  p.options.forEach((o, i) => {
    const av = availableValues(p, i, out);
    out[o.key] = av.some(a => a.id === seed[o.key]) ? seed[o.key] : av[0]?.id;
  });
  return out;
}
function priceOf(p, sel) {
  const v = variantOf(p, sel);
  if (v?.price) return { p: v.price, old: v.old };
  for (const o of p.options) { const val = valueOf(p, o.key, sel[o.key]); if (val?.price) return { p: val.price, old: val.old }; }
  return { p: p.price, old: p.old };
}
function imagesOf(p, sel) {
  const v = variantOf(p, sel);
  const list = v?.imgs || (p.options.length ? p.options.map(o => valueOf(p, o.key, sel[o.key])?.img).filter(Boolean) : p.imgs || []);
  return [...new Set([...list, ...(v?.imgs ? [] : p.extraImgs || [])])];
}
const soldOutOf = (p, sel) => variantOf(p, sel)?.soldOut || p.soldOut || [];
// thumbnail for an option value, given the rest of the current selection
function thumbOf(p, key, valId, sel = {}) {
  const val = valueOf(p, key, valId);
  if (val?.img) return val.img;
  const vs = p.variants || [];
  const best = vs.find(v => v[key] === valId && p.options.every(o => o.key === key || v[o.key] === sel[o.key]))
            || vs.find(v => v[key] === valId);
  return best?.imgs?.[0];
}
function priceRange(p) {
  const combos = p.variants ? p.variants.map(v => resolve(p, Object.fromEntries(p.options.map(o => [o.key, v[o.key]])))) : [resolve(p)];
  const ps = combos.map(c => priceOf(p, c)), min = Math.min(...ps.map(x => x.p));
  return { min, max: Math.max(...ps.map(x => x.p)), old: ps.find(x => x.p === min).old || p.old };
}
const coverOf = p => p.cover || imagesOf(p, resolve(p))[0];
const mainOption = p => [...p.options].reverse().find(o => o.style === 'swatch' || o.style === 'color');
const selLabel = (p, sel) => p.options.map(o => valueOf(p, o.key, sel[o.key])?.label).filter(Boolean);

/* ---------------- state ---------------- */
let cat = 'all';
let cust = store.get(CUST_KEY, {});
let gov = GOV.includes(cust.gov) ? cust.gov : GOV[0];
let cart = store.get(CART_KEY, []).filter(i => {
  const p = byId(i.pid);
  if (!p || !i.sel || !(sizesOf(p).length ? sizesOf(p).includes(i.size) : i.size === '') || !(i.q > 0)) return false;
  const r = resolve(p, i.sel);
  return p.options.every(o => r[o.key] === i.sel[o.key]);
});
const saveCart = () => store.set(CART_KEY, cart);
const lineKey = (pid, sel, size) => pid + '|' + JSON.stringify(sel) + '|' + size;

const pantsQty = () => cart.reduce((a, i) => a + (S.pantsDeal.products.includes(i.pid) ? i.q : 0), 0);
const pantsDisc = () => Math.floor(pantsQty() / 2) * S.pantsDeal.perPair;
const lineUnit = i => priceOf(byId(i.pid), i.sel).p;
const subtotal = () => cart.reduce((a, i) => a + lineUnit(i) * i.q, 0);
const totals = () => {
  const sub = subtotal(), d = pantsDisc(), goods = sub - d;
  const free = cart.length > 0 && S.freeDelivery && goods >= S.freeDelivery;
  const sh = !cart.length || free ? 0 : (S.delivery[gov] ?? S.delivery.default);
  return { sub, d, sh, free, toFree: S.freeDelivery ? Math.max(0, S.freeDelivery - goods) : 0, total: goods + sh };
};
const shipText = t => t.free ? 'مجاني' : iqd(t.sh);
const PAY = S.payments || [{ id: 'cash', label: 'كاش عند الاستلام' }];

/* ---------------- grid ---------------- */
function renderChips() {
  $('#chips').innerHTML = CATS.map(([k, v]) => `<button class="chip${k === cat ? ' on' : ''}" data-cat="${k}">${v}</button>`).join('');
}
function renderGrid() {
  $('#grid').innerHTML = PRODUCTS.filter(p => cat === 'all' || p.cat === cat).map(p => {
    const r = priceRange(p), o = mainOption(p);
    let minis = '';
    if (o) {
      const vals = o.values.slice(0, 4);
      minis = `<div class="minis">${vals.map(v => o.style === 'color'
        ? `<button class="mini dot" style="--c:${v.hex}" data-view="${p.id}" data-k="${o.key}" data-v="${v.id}" aria-label="${esc(v.label)}"></button>`
        : `<button class="mini" data-view="${p.id}" data-k="${o.key}" data-v="${v.id}" data-img="${img(thumbOf(p, o.key, v.id))}" aria-label="${esc(v.label)}"><img src="${img(thumbOf(p, o.key, v.id))}" alt="" loading="lazy"></button>`).join('')}
        ${o.values.length > 4 ? `<span class="more" dir="ltr">+${o.values.length - 4}</span>` : ''}</div>`;
    }
    const sized = sizesOf(p).length > 0;
    const cta = p.cat === 'set' ? 'كوّن طقمك' : o && o.values.length > 1 ? `اختر ${o.label}${sized ? ' والمقاس' : ''}` : sized ? 'اختر المقاس' : 'التفاصيل والطلب';
    return `<article class="card">
      <button class="ph" data-view="${p.id}" aria-label="عرض ${esc(p.name)}"><img src="${img(coverOf(p))}" alt="${esc(p.name)}" loading="lazy">${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}</button>
      <div class="info"><h3>${esc(p.name)}</h3>${minis}
        <div class="price">${r.min !== r.max ? '<small>يبدأ من</small>' : ''}${iqd(r.min)}${r.old ? `<s>${iqd(r.old)}</s>` : ''}</div>
        <button class="add" data-view="${p.id}">${cta}</button></div></article>`;
  }).join('');
}
// desktop: hovering a mini swatch previews it on the card
$('#grid').addEventListener('mouseover', e => {
  const m = e.target.closest('.mini[data-img]'); if (!m) return;
  const card = m.closest('.card'); $('.ph img', card).src = m.dataset.img;
  $$('.mini', card).forEach(x => x.classList.toggle('on', x === m));
});

/* ---------------- product popup ---------------- */
let cur = null; // {p, sel, size, qty, imgKey}
function openProduct(id, partial = {}) {
  const p = byId(id); if (!p) return;
  cur = { p, sel: resolve(p, partial), size: '', qty: 1, imgKey: '' };
  $('#pbox').innerHTML = `<button class="x" data-close aria-label="إغلاق">×</button>
    <div class="pd"><div class="gal"><div class="gm" id="gm"></div><div class="dots" id="dots"></div></div><div class="pin" id="pin"></div></div>`;
  $('#gm').addEventListener('scroll', syncDots, { passive: true });
  renderPD();
  open('#pmodal');
  $('#pbox').scrollTop = 0;
}
function renderGallery() {
  const { p, sel } = cur, list = imagesOf(p, sel), key = list.join();
  if (key === cur.imgKey) return;
  cur.imgKey = key;
  const alt = `${p.name} – ${selLabel(p, sel).join(' – ')}`;
  $('#gm').innerHTML = list.map((f, i) => `<img src="${img(f)}" alt="${esc(alt)}${i ? ' – صورة ' + (i + 1) : ''}"${i ? ' loading="lazy"' : ''}>`).join('');
  $('#gm').scrollLeft = 0;
  $('#dots').innerHTML = list.length > 1 ? list.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('') : '';
}
function syncDots() {
  const gm = $('#gm'), i = Math.round(Math.abs(gm.scrollLeft) / gm.clientWidth);
  $$('#dots i').forEach((d, k) => d.classList.toggle('on', k === i));
}
function renderPD() {
  const { p, sel, size, qty } = cur, pr = priceOf(p, sel), out = soldOutOf(p, sel);
  if (out.includes(size)) cur.size = '';
  renderGallery();
  const groups = p.options.map((o, idx) => {
    const av = availableValues(p, idx, sel), chosen = valueOf(p, o.key, sel[o.key]);
    const latin = /^[\x00-\x7F]+$/.test(chosen?.label || '');
    let body;
    if (o.style === 'segment') {
      body = `<div class="seg" role="radiogroup">${av.map(v => {
        const cnt = p.options[idx + 1] ? availableValues(p, idx + 1, { ...sel, [o.key]: v.id }).length : 0;
        const vp = priceOf(p, resolve(p, { ...sel, [o.key]: v.id }));
        return `<button role="radio" aria-checked="${v.id === sel[o.key]}" class="${v.id === sel[o.key] ? 'on' : ''}" data-opt="${o.key}" data-val="${v.id}"><b>${esc(v.label)}</b><small>${vp.old ? `<s>${iqd(vp.old)}</s> ` : ''}${iqd(vp.p)}${cnt > 1 ? ` · ${cnt} طبعات` : ''}</small></button>`;
      }).join('')}</div>`;
    } else if (o.style === 'color') {
      body = `<div class="cl" role="radiogroup">${av.map(v => `<button role="radio" aria-checked="${v.id === sel[o.key]}" class="${v.id === sel[o.key] ? 'on' : ''}" data-opt="${o.key}" data-val="${v.id}"><i style="--c:${v.hex}"></i>${esc(v.label)}</button>`).join('')}</div>`;
    } else {
      body = `<div class="sw" role="radiogroup">${av.map(v => `<button role="radio" aria-checked="${v.id === sel[o.key]}" class="${v.id === sel[o.key] ? 'on' : ''}" data-opt="${o.key}" data-val="${v.id}" aria-label="${esc(v.label)}"><span class="t"><img src="${img(thumbOf(p, o.key, v.id, sel))}" alt=""></span><span class="l">${esc(v.label)}</span></button>`).join('')}</div>`;
    }
    return `<div class="opt"><div class="oh">${esc(o.label)}: <span class="val${latin ? ' latin' : ''}">${esc(chosen?.label || '')}</span>${o.style === 'swatch' && av.length > 1 ? `<span class="aside">${av.length} خيارات</span>` : ''}</div>${body}</div>`;
  }).join('');
  $('#pin').innerHTML = `
    <div><h3>${esc(p.name)}</h3><div class="price">${iqd(pr.p)}${pr.old ? `<s>${iqd(pr.old)}</s>` : ''}</div></div>
    ${groups}
    ${sizesOf(p).length ? `<div class="opt" id="szGroup"><div class="oh">المقاس: <span class="val">${esc(cur.size)}</span></div>
      <div class="sizes" role="radiogroup">${sizesOf(p).map(s => `<button role="radio" aria-checked="${s === cur.size}" class="${s === cur.size ? 'on' : ''}" data-size="${s}"${out.includes(s) ? ' disabled title="نفذ"' : ''}>${s}</button>`).join('')}</div></div>` : ''}
    <div class="err" id="szErr" aria-live="polite"></div>
    <p class="desc">${esc(p.desc)}</p>
    <button class="share" id="shareBtn">مشاركة هذا المنتج</button>
    <div class="buy"><div class="qty"><button data-pq="1" aria-label="زيادة">+</button><span>${qty}</span><button data-pq="-1" aria-label="إنقاص">−</button></div>
      <button class="full" id="addBtn">أضف إلى السلة · ${iqd(pr.p * qty)}</button></div>`;
  setHash();
}
$('#pbox').addEventListener('click', e => {
  if (!cur) return;
  const o = e.target.closest('[data-opt]');
  if (o) { cur.sel = resolve(cur.p, { ...cur.sel, [o.dataset.opt]: o.dataset.val }); renderPD(); return; }
  const s = e.target.closest('[data-size]');
  if (s && !s.disabled) { cur.size = s.dataset.size; renderPD(); return; }
  const q = e.target.closest('[data-pq]');
  if (q) { cur.qty = Math.max(1, Math.min(20, cur.qty + +q.dataset.pq)); renderPD(); return; }
  if (e.target.closest('#addBtn')) return addToCart();
  if (e.target.closest('#shareBtn')) return share();
});
function addToCart() {
  const { p, sel, size, qty } = cur;
  if (!size && sizesOf(p).length) {
    $('#szErr').textContent = 'اختر المقاس أولاً';
    const g = $('#szGroup'); g.classList.remove('shake'); void g.offsetWidth; g.classList.add('shake');
    g.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return;
  }
  const key = lineKey(p.id, sel, size), f = cart.find(i => lineKey(i.pid, i.sel, i.size) === key);
  f ? f.q += qty : cart.push({ pid: p.id, sel: { ...sel }, size, q: qty });
  saveCart(); renderCart(); closeAll();
  const b = $('#openCart'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  toast('تمت الإضافة إلى السلة');
}
function setHash() {
  if (!cur) return;
  const q = new URLSearchParams({ p: cur.p.id, ...cur.sel });
  try { history.replaceState(null, '', '#' + q.toString()); } catch {}
}
async function share() {
  const url = location.href, title = `${cur.p.name} – Daney Store`;
  if (navigator.share) { try { await navigator.share({ title, url }); } catch {} return; }
  try { await navigator.clipboard.writeText(url); toast('تم نسخ الرابط'); } catch { toast('ما گدرنا ننسخ الرابط'); }
}

/* ---------------- cart ---------------- */
function renderCart() {
  const count = cart.reduce((a, i) => a + i.q, 0);
  $('#count').textContent = count;
  $('#items').innerHTML = cart.length ? cart.map((i, k) => {
    const p = byId(i.pid), u = lineUnit(i);
    return `<div class="it"><img src="${img(imagesOf(p, i.sel)[0])}" alt=""><div><h4>${esc(p.name)}</h4>
      <small>${[...selLabel(p, i.sel).map(esc), i.size ? `المقاس <b dir="ltr">${i.size}</b>` : ''].filter(Boolean).join(' · ')}</small>
      <small class="pr">${iqd(u * i.q)}</small></div>
      <div class="qty"><button data-inc="${k}" aria-label="زيادة">+</button><span>${i.q}</span><button data-dec="${k}" aria-label="إنقاص">−</button></div></div>`;
  }).join('') : `<div class="empty">السلة فارغة<br><a class="cta" href="#shop" data-close>تسوّق الآن</a></div>`;
  const t = totals(), pq = pantsQty();
  $('#df').hidden = !cart.length;
  $('#sub').textContent = iqd(t.sub);
  $('#disc').textContent = '− ' + iqd(t.d); $('#discRow').style.display = t.d ? 'flex' : 'none';
  const hints = [];
  if (pq % 2 === 1) hints.push('ضيف بجامة طبعة وحدة ثانية وتوفّر ' + iqd(S.pantsDeal.perPair) + ' (قطعتين بـ 25 ألف)');
  if (cart.length && !t.free && t.toFree > 0) hints.push('باقي ' + iqd(t.toFree) + ' وتحصل على توصيل مجاني 🚚');
  if (t.free) hints.push('🎉 طلبك ' + iqd(S.freeDelivery) + ' أو أكثر، التوصيل مجاني');
  const hint = $('#dealHint'); hint.hidden = !hints.length; hint.innerHTML = hints.map(esc).join('<br>');
  $('#ship').textContent = shipText(t); $('#shipGov').textContent = t.free ? '' : `(${gov})`;
  $('#total').textContent = iqd(t.total);
  $('#checkout').disabled = !cart.length;
}
$('#items').addEventListener('click', e => {
  const i = e.target.closest('[data-inc]'), d = e.target.closest('[data-dec]');
  if (i) { cart[+i.dataset.inc].q++; }
  else if (d) { const k = +d.dataset.dec; if (--cart[k].q < 1) cart.splice(k, 1); }
  else return;
  saveCart(); renderCart();
});
window.addEventListener('storage', e => { if (e.key === CART_KEY) { cart = store.get(CART_KEY, []); renderCart(); } });

/* ---------------- checkout → WhatsApp ---------------- */
function orderNo() {
  const d = new Date(), pad = n => String(n).padStart(2, '0');
  return `DS-${pad(d.getMonth() + 1)}${pad(d.getDate())}-${Math.floor(100 + Math.random() * 900)}`;
}
function buildMessage(no, c) {
  const t = totals(), L = [];
  L.push(`🛒 *طلب جديد – Daney Store*`, `رقم الطلب: ${no}`, '');
  cart.forEach((i, k) => {
    const p = byId(i.pid), u = lineUnit(i);
    const opts = selLabel(p, i.sel).join(' – ');
    L.push(`${k + 1}) ${p.name}`);
    if (opts) L.push(`   ${opts}`);
    L.push(`   ${i.size ? `المقاس: ${i.size} × ` : 'العدد: '}${i.q} = ${iqd(u * i.q)}`);
  });
  L.push('', `المجموع: ${iqd(t.sub)}`);
  if (t.d) L.push(`خصم عرض البجامات: −${iqd(t.d)}`);
  L.push(`التوصيل (${c.gov}): ${shipText(t)}`, `*الإجمالي: ${iqd(t.total)}*`, '');
  L.push(`👤 الاسم: ${c.name}`, `📞 الهاتف: ${c.phone}`, `📍 المحافظة: ${c.gov}`, `🏠 العنوان: ${c.addr}`);
  if (c.note) L.push(`📝 ملاحظات: ${c.note}`);
  L.push(`💵 الدفع: ${c.pay}`);
  return L.join('\n');
}
const WA_ICON = $('.wa-float svg').outerHTML;
async function sendOrder(payload) {
  if (!S.orderEndpoint) return false;
  try {
    const r = await fetch(S.orderEndpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload), signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined,
    });
    return r.ok && (await r.json()).ok === true;
  } catch { return false; }
}
function checkout() {
  $('#cbox').innerHTML = `<button class="x" data-close aria-label="إغلاق">×</button><form class="form" id="of" novalidate>
    <h3>معلومات التوصيل</h3>
    <label>الاسم الكامل<input id="fn" autocomplete="name" required></label>
    <label>رقم الهاتف<input id="fp" type="tel" inputmode="tel" autocomplete="tel" placeholder="07XXXXXXXXX" dir="ltr" style="text-align:right" required></label>
    <label>المحافظة<select id="fg">${GOV.map(g => `<option${g === gov ? ' selected' : ''}>${g}</option>`).join('')}</select></label>
    <label>العنوان (المنطقة، أقرب نقطة دالة)<input id="fa" autocomplete="street-address" required></label>
    <label>ملاحظات (اختياري)<textarea id="fnote" rows="2"></textarea></label>
    <div class="pay" role="radiogroup" aria-label="طريقة الدفع"><b>طريقة الدفع</b>
      ${PAY.map((m, k) => `<label><input type="radio" name="pm" value="${m.id}"${(cust.pay || PAY[0].id) === m.id ? ' checked' : ''}> ${esc(m.label)}${m.note ? `<small>${esc(m.note)}</small>` : ''}</label>`).join('')}</div>
    <div class="sum"><div class="row"><span>المنتجات (${cart.reduce((a, i) => a + i.q, 0)})</span><span id="fs"></span></div>
      <div class="row save" id="fdr"><span>خصم البجامات</span><span id="fd"></span></div>
      <div class="row"><span>التوصيل</span><span id="fsh"></span></div>
      <div class="hint" id="fhint" hidden></div>
      <div class="row t"><span>الإجمالي</span><span id="ft"></span></div></div>
    <input id="fhp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">
    <div class="err" id="fErr" aria-live="polite"></div>
    <button class="full" type="submit" id="fsub">تأكيد الطلب</button>
    <p class="note" style="margin:0;text-align:center">يوصلنا طلبك مباشرة، وراح نتصل بيك حتى نأكده قبل الشحن.</p></form>`;
  $('#fn').value = cust.name || ''; $('#fp').value = cust.phone || ''; $('#fa').value = cust.addr || '';
  const upd = () => {
    gov = $('#fg').value; renderCart(); const t = totals();
    $('#fs').textContent = iqd(t.sub); $('#fd').textContent = '− ' + iqd(t.d); $('#fdr').style.display = t.d ? 'flex' : 'none';
    $('#fsh').textContent = shipText(t); $('#ft').textContent = iqd(t.total);
    $('#fhint').hidden = t.free || !t.toFree; $('#fhint').textContent = 'باقي ' + iqd(t.toFree) + ' وتحصل على توصيل مجاني 🚚';
  };
  upd(); $('#fg').onchange = upd;
  $('#of').onsubmit = async e => {
    e.preventDefault();
    const c = { name: $('#fn').value.trim(), phone: $('#fp').value.replace(/[\s-]/g, '').replace(/^\+?964/, '0'), gov, addr: $('#fa').value.trim(), note: $('#fnote').value.trim() };
    const pm = PAY.find(m => m.id === $('input[name=pm]:checked')?.value) || PAY[0]; c.pay = pm.label;
    if (!c.name || !c.addr) { $('#fErr').textContent = 'يرجى ملء الاسم والعنوان'; return; }
    if (!/^07\d{9}$/.test(c.phone)) { $('#fErr').textContent = 'رقم الهاتف يجب أن يبدأ بـ 07 ويتكون من 11 رقماً'; return; }
    cust = { name: c.name, phone: c.phone, gov: c.gov, addr: c.addr, pay: pm.id }; store.set(CUST_KEY, cust);
    const btn = $('#fsub'); btn.disabled = true; btn.textContent = 'جاري إرسال الطلب…'; $('#fErr').textContent = '';
    const no = orderNo(), total = totals().total, msg = buildMessage(no, c);
    const t = totals();
    const sent = await sendOrder({
      no, website: $('#fhp').value, customer: c, payment: pm.label, transfer: pm.id !== 'cash',
      totals: { sub: t.sub, disc: t.d, ship: t.sh, total: t.total },
      items: cart.map(i => { const p = byId(i.pid); return { name: p.name, options: selLabel(p, i.sel).join(' – '), size: i.size, qty: i.q, total: lineUnit(i) * i.q }; }),
    });
    const box = document.createElement('div'); box.className = 'ok';
    if (sent) {
      box.innerHTML = `<div class="big">✓</div><h3>تم استلام طلبك</h3>
        <p>رقم الطلب: <b class="no"></b> · الإجمالي: <b class="tt"></b></p>
        <p>راح نتصل بيك على <b class="ph" dir="ltr"></b> حتى نأكد الطلب${pm.id !== 'cash' ? ` ونرسلك رقم التحويل (${esc(pm.label)})` : ''}، وبعدها يوصلك خلال 48 ساعة.</p>
        <button class="full" data-close>متابعة التسوق</button>
        <a class="full ghost" target="_blank" rel="noopener">عندك سؤال؟ راسلنا على واتساب</a>`;
      $('a', box).href = waLink(`مرحبا، بخصوص طلبي رقم ${no}`);
    } else {
      // automatic sending unavailable: fall back to sending it from the customer's WhatsApp
      box.innerHTML = `<div class="big">✓</div><h3>خطوة أخيرة</h3>
        <p>رقم الطلب: <b class="no"></b> · الإجمالي: <b class="tt"></b></p>
        <p>اضغط الزر وبعدها <b>إرسال</b> في واتساب حتى يوصلنا الطلب.<br>راح نتواصل وياك على <b class="ph" dir="ltr"></b> لتأكيده.</p>
        <a class="full wa" target="_blank" rel="noopener">${WA_ICON} أرسل الطلب على واتساب</a>
        <button class="full ghost" data-close>متابعة التسوق</button>`;
      $('a', box).href = waLink(msg);
    }
    $('.no', box).textContent = no; $('.tt', box).textContent = iqd(total); $('.ph', box).textContent = c.phone;
    $('#cbox').replaceChildren(box);
    cart = []; saveCart(); renderCart();
  };
  closeAll(false); open('#cmodal');
}

/* ---------------- overlays ---------------- */
let lastFocus = null;
function open(s) {
  lastFocus = document.activeElement;
  const el = $(s); el.classList.add('show'); el.removeAttribute('aria-hidden');
  $('#shade').classList.add('show'); document.documentElement.classList.add('lock');
  setTimeout(() => $('[data-close]', el)?.focus({ preventScroll: true }), 50);
}
function closeAll(restore = true) {
  $$('.modal.show,.drawer.show').forEach(m => m.classList.remove('show'));
  $('#drawer').setAttribute('aria-hidden', 'true');
  $('#shade').classList.remove('show'); document.documentElement.classList.remove('lock');
  if (cur) { cur = null; try { history.replaceState(null, '', location.pathname + location.search); } catch {} }
  if (restore) lastFocus?.focus?.({ preventScroll: true });
}
let tt; function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('show'), 1800); }

document.addEventListener('click', e => {
  const t = e.target;
  if (t.closest('[data-close]') || t.id === 'shade' || t.classList.contains('modal')) { closeAll(); return; }
  const c = t.closest('[data-cat]'); if (c) { cat = c.dataset.cat; renderChips(); renderGrid(); return; }
  const v = t.closest('#grid [data-view]');
  if (v) { openProduct(v.dataset.view, v.dataset.k ? { [v.dataset.k]: v.dataset.v } : {}); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
$('#openCart').onclick = () => { renderCart(); open('#drawer'); };
$('#checkout').onclick = checkout;

/* ---------------- init ---------------- */
$('#proto').hidden = !S.demoBanner;
$('#yr').textContent = new Date().getFullYear();
$('#waFoot').textContent = S.whatsappDisplay; $('#waFoot').href = waLink();
$('#waFloat').href = waLink('مرحبا Daney Store، عندي استفسار:');
renderChips(); renderGrid(); renderCart();
// open a shared product link: #p=compression&sleeve=short&print=arachne
const h = new URLSearchParams(location.hash.slice(1));
if (h.get('p') && byId(h.get('p'))) { const { p, ...rest } = Object.fromEntries(h); openProduct(p, rest); }
})();
