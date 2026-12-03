/* ==========================================================
   DANEY STORE — store settings and product catalog
   Edit this file to change prices, products, prints and photos.
   Photos live in the images/ folder.
   ========================================================== */

window.STORE = {
  // WhatsApp number that receives orders: country code 964 + the number without the leading 0
  // 07813783701  ->  9647813783701
  whatsapp: '9647813783701',
  whatsappDisplay: '0781 378 3701',
  instagram: 'https://www.instagram.com/daney._.store/',

  // Delivery fee per governorate (IQD). Any governorate not listed uses "default".
  delivery: { 'بغداد': 5000, default: 6000 },

  // Pants deal: every 2 pants get this much off (15,000 each -> 2 for 25,000)
  pantsDeal: { category: 'pants', perPair: 5000 },

  // Show the "demo version" strip at the top of the page
  demoBanner: true,
};

window.GOVERNORATES = ['بغداد','البصرة','نينوى','أربيل','النجف','كربلاء','بابل','ذي قار','الأنبار','ديالى','كركوك','صلاح الدين','واسط','ميسان','القادسية','المثنى','دهوك','السليمانية'];

window.CATEGORIES = [
  ['all', 'الكل'],
  ['tee', 'تيشيرتات'],
  ['pants', 'بجامات'],
  ['set', 'أطقم'],
];

/* ----------------------------------------------------------
   HOW A PRODUCT WORKS
   - options:  the choices shown to the customer, in order (type, print, color...)
       style: 'segment' (pill buttons), 'swatch' (photo tiles) or 'color' (color dots)
       each value can carry its own price / old price / img
   - variants: which combinations actually exist, with their photos.
       Leave variants out to allow every combination (photos then come from each value's img).
       soldOut: ['XL'] greys out sizes for that variant.
   - price / old: the base price and the crossed-out price.
   ---------------------------------------------------------- */

window.PRODUCTS = [
  {
    id: 'compression',
    cat: 'tee',
    name: 'تيشيرت كومبريشن مطبوع',
    desc: 'قماش مطاطي ضاغط يبرز العضلات ويثبت بالتمرين. مريح للجم والاستخدام اليومي، والطبعة ما تروح بالغسيل.',
    badge: 'ردن طويل + نص ردن',
    price: 20000,
    options: [
      { key: 'sleeve', label: 'النوع', style: 'segment', values: [
        { id: 'long',  label: 'ردن طويل', price: 20000 },
        { id: 'short', label: 'نص ردن',   price: 18000 },
      ]},
      { key: 'print', label: 'الطبعة', style: 'swatch', values: [
        { id: 'blood-script', label: 'Blood Script' },
        { id: 'arachne',      label: 'Arachne' },
        { id: 'sigil',        label: 'Sigil' },
        { id: 'gothic',       label: 'Gothic' },
        { id: 'divinity',     label: 'Divinity' },
      ]},
    ],
    variants: [
      { sleeve: 'long',  print: 'blood-script', imgs: ['long-blood-script.jpg'] },
      { sleeve: 'long',  print: 'arachne',      imgs: ['long-arachne.jpg'] },
      { sleeve: 'long',  print: 'sigil',        imgs: ['long-sigil.jpg'] },
      { sleeve: 'short', print: 'blood-script', imgs: ['short-blood-script.jpg', 'set-arachne.jpg'] },
      { sleeve: 'short', print: 'arachne',      imgs: ['short-arachne.jpg', 'set-arachne.jpg'] },
      { sleeve: 'short', print: 'gothic',       imgs: ['short-gothic.jpg', 'set-gothic.jpg'] },
      { sleeve: 'short', print: 'divinity',     imgs: ['short-divinity.jpg', 'set-gothic.jpg'] },
    ],
  },

  {
    id: 'gym-tee',
    cat: 'tee',
    name: 'تيشيرت جم كومبريشن – سادة',
    desc: 'تيشيرت جم نص ردن بقصة رياضية ضاغطة وخطوط جانبية. خفيف ويسحب العرق.',
    badge: 'لونين',
    price: 18000,
    options: [
      { key: 'color', label: 'اللون', style: 'color', values: [
        { id: 'burgundy', label: 'نبيذي', hex: '#6b1a22' },
        { id: 'green',    label: 'أخضر',  hex: '#1f4a37' },
      ]},
    ],
    variants: [
      { color: 'burgundy', imgs: ['gym-tee-burgundy.jpg', 'gym-tee-duo.jpg', 'hero.jpg'] },
      { color: 'green',    imgs: ['gym-tee-green.jpg', 'gym-tee-duo.jpg'] },
    ],
  },

  {
    id: 'pants',
    cat: 'pants',
    name: 'بجامة بطبعة خاصة',
    desc: 'بجامة قطن مريحة بقصة واسعة من فوق وضيقة من الأسفل، بخصر مطاط وأربطة. عرض: قطعتين بـ 25 ألف.',
    badge: 'عرض 2 بـ 25 ألف',
    price: 15000,
    options: [
      { key: 'print', label: 'الطبعة', style: 'swatch', values: [
        { id: 'fallen-angel', label: 'Fallen Angel' },
        { id: 'nocturne',     label: 'Nocturne' },
        { id: 'arachne',      label: 'Arachne' },
        { id: 'sigil',        label: 'Sigil' },
        { id: 'reaper',       label: 'Reaper' },
      ]},
    ],
    variants: [
      { print: 'fallen-angel', imgs: ['pants-fallen-angel.jpg', 'pants-fallen-angel-2.jpg'] },
      { print: 'nocturne',     imgs: ['pants-nocturne.jpg'] },
      { print: 'arachne',      imgs: ['pants-arachne.jpg', 'set-arachne.jpg'] },
      { print: 'sigil',        imgs: ['pants-sigil.jpg', 'set-arachne.jpg'] },
      { print: 'reaper',       imgs: ['pants-reaper.jpg', 'set-gothic.jpg'] },
    ],
  },

  {
    id: 'set',
    cat: 'set',
    name: 'طقم تيشيرت + بجامة – كوّن طقمك',
    desc: 'اختار طبعة التيشيرت (نص ردن) وطبعة البجامة اللي تعجبك، وخذهم طقم بسعر أقل.',
    badge: 'وفّر',
    price: 32000,
    old: 35000,
    cover: 'set-arachne.jpg',
    extraImgs: ['set-arachne.jpg', 'set-gothic.jpg'],
    options: [
      { key: 'tee', label: 'التيشيرت', style: 'swatch', values: [
        { id: 'arachne',      label: 'Arachne',      img: 'short-arachne.jpg' },
        { id: 'blood-script', label: 'Blood Script', img: 'short-blood-script.jpg' },
        { id: 'gothic',       label: 'Gothic',       img: 'short-gothic.jpg' },
        { id: 'divinity',     label: 'Divinity',     img: 'short-divinity.jpg' },
      ]},
      { key: 'pants', label: 'البجامة', style: 'swatch', values: [
        { id: 'arachne',      label: 'Arachne',      img: 'pants-arachne.jpg' },
        { id: 'sigil',        label: 'Sigil',        img: 'pants-sigil.jpg' },
        { id: 'fallen-angel', label: 'Fallen Angel', img: 'pants-fallen-angel.jpg' },
        { id: 'reaper',       label: 'Reaper',       img: 'pants-reaper.jpg' },
        { id: 'nocturne',     label: 'Nocturne',     img: 'pants-nocturne.jpg' },
      ]},
    ],
  },
];
