/* ==========================================================
   DANEY STORE — store settings and product catalog
   Edit this file to change prices, products, prints and photos.
   Product photos: images/p/ (one shared studio background)
   Model photos:   images/l/
   ========================================================== */

window.STORE = {
  // Store WhatsApp (footer, chat button, backup ordering): 964 + the number without the leading 0
  whatsapp: '9647782313885',
  whatsappDisplay: '0778 231 3885',
  instagram: 'https://www.instagram.com/daney._.store/',

  // Delivery fee (IQD). From the store's stories: 5,000 to every governorate, within 48 hours.
  delivery: { default: 5000 },

  // Free delivery when the products total (after discounts) reaches this amount
  freeDelivery: 50000,

  // Pants deal: every 2 single-print pants get this much off (15,000 each -> 2 for 25,000)
  pantsDeal: { products: ['pants'], perPair: 5000 },

  // Payment methods the customer picks from. The choice is sent with the order;
  // for transfers you contact the customer and send them your number.
  payments: [
    { id: 'cash',     label: 'كاش عند الاستلام' },
    { id: 'zaincash', label: 'زين كاش',   note: 'نتواصل وياك ونرسلك رقم التحويل' },
    { id: 'superqi',  label: 'سوبر كي (SuperQi)', note: 'نتواصل وياك ونرسلك رقم التحويل' },
  ],

  // Orders are sent here automatically (Netlify function → Telegram bot + Google Sheet).
  // If it fails, the customer gets a WhatsApp button instead, so no order is lost.
  orderEndpoint: '/api/order',

  // Show the "demo version" strip at the top of the page
  demoBanner: false,
};

window.GOVERNORATES = ['بغداد','البصرة','نينوى','أربيل','النجف','كربلاء','بابل','ذي قار','الأنبار','ديالى','كركوك','صلاح الدين','واسط','ميسان','القادسية','المثنى','دهوك','السليمانية'];

window.CATEGORIES = [
  ['all', 'الكل'],
  ['tee', 'تيشيرتات'],
  ['hoodie', 'هوديات'],
  ['pants', 'بجامات'],
  ['set', 'أطقم'],
  ['acc', 'إكسسوارات'],
];

/* ----------------------------------------------------------
   HOW A PRODUCT WORKS
   - options:  the choices shown to the customer, in order
       style: 'segment' (pill buttons), 'swatch' (photo tiles) or 'color' (color dots)
       a value can carry its own price / old / img
   - variants: which combinations exist, with their photos (first photo = main one).
       Leave variants out to allow every combination (photos then come from each value's img).
       soldOut: ['XL'] greys out sizes for that variant.
   - sizes: leave out for S–XXL, or [] for items without a size (accessories)
   - imgs: photos for a product without options
   PRICES MARKED "confirm" ARE GUESSES — please check them.
   ---------------------------------------------------------- */

const p = f => 'p/' + f + '.jpg';   // product photo (studio background)
const l = f => 'l/' + f + '.jpg';   // model / lifestyle photo

window.PRODUCTS = [
  {
    id: 'compression',
    cat: 'tee',
    name: 'تيشيرت كومبريشن',
    desc: 'قماش مطاطي ضاغط يبرز العضلات ويثبت بالتمرين. مريح للجم والاستخدام اليومي، والطبعة ما تروح بالغسيل.',
    badge: 'خصم',
    price: 18000,
    options: [
      { key: 'sleeve', label: 'النوع', style: 'segment', values: [
        { id: 'short', label: 'نص ردن',   price: 18000, old: 22000 },
        { id: 'long',  label: 'ردن طويل', price: 19000, old: 25000 },
      ]},
      { key: 'print', label: 'الطبعة', style: 'swatch', values: [
        { id: 'arachne',      label: 'Arachne' },
        { id: 'blood-script', label: 'Blood Script' },
        { id: 'divinity',     label: 'Divinity' },
        { id: 'divinity-red', label: 'Divinity Red' },
        { id: 'gothic',       label: 'Gothic' },
        { id: 'nocturne',     label: 'Nocturne' },
        { id: 'red-arachne',  label: 'Red Arachne' },
        { id: 'crawler',      label: 'Crawler' },
        { id: 'sigil',        label: 'Sigil' },
        { id: 'rune',         label: 'Rune' },
        { id: 'wraith',       label: 'Wraith' },
        { id: 'claw',         label: 'Claw' },
        { id: 'azure',        label: 'Azure' },
        { id: 'plain',        label: 'سادة' },
      ]},
    ],
    variants: [
      { sleeve: 'short', print: 'arachne',      imgs: [p('tee-s-arachne'), l('post-8')] },
      { sleeve: 'short', print: 'blood-script', imgs: [p('tee-s-blood-script')] },
      { sleeve: 'short', print: 'divinity',     imgs: [p('tee-s-divinity'), l('set-38')] },
      { sleeve: 'short', print: 'divinity-red', imgs: [p('tee-s-divinity-red'), l('set-39')] },
      { sleeve: 'short', print: 'gothic',       imgs: [p('tee-s-gothic'), l('post-14'), l('set-38')] },
      { sleeve: 'short', print: 'nocturne',     imgs: [p('tee-s-nocturne'), l('set-40')] },
      { sleeve: 'short', print: 'red-arachne',  imgs: [p('tee-s-red-arachne')] },
      { sleeve: 'short', print: 'crawler',      imgs: [p('tee-s-crawler')] },
      { sleeve: 'short', print: 'sigil',        imgs: [p('tee-s-sigil')] },
      { sleeve: 'short', print: 'rune',         imgs: [p('tee-s-rune')] },
      { sleeve: 'short', print: 'wraith',       imgs: [p('tee-s-wraith'), l('set-42')] },
      { sleeve: 'short', print: 'claw',         imgs: [p('tee-s-claw')] },
      { sleeve: 'short', print: 'azure',        imgs: [p('tee-s-azure'), l('set-40')] },
      { sleeve: 'short', print: 'plain',        imgs: [p('tee-s-plain')] },
      { sleeve: 'long',  print: 'arachne',      imgs: [p('tee-l-arachne')] },
      { sleeve: 'long',  print: 'blood-script', imgs: [p('tee-l-blood-script'), p('tee-l-blood-script-model'), l('post-3')] },
      { sleeve: 'long',  print: 'divinity',     imgs: [p('tee-l-divinity'), l('post-13'), l('post-15')] },
      { sleeve: 'long',  print: 'divinity-red', imgs: [p('tee-l-divinity-red'), l('post-15')] },
      { sleeve: 'long',  print: 'nocturne',     imgs: [p('tee-l-nocturne'), l('post-17')] },
      { sleeve: 'long',  print: 'crawler',      imgs: [p('tee-l-crawler')] },
      { sleeve: 'long',  print: 'sigil',        imgs: [p('tee-l-sigil')] },
      { sleeve: 'long',  print: 'rune',         imgs: [p('tee-l-rune')] },
    ],
  },

  {
    id: 'hoodie',
    cat: 'hoodie',
    name: 'هودي أوفرسايز',
    desc: 'هودي قطن ثقيل بقصة أوفرسايز، بطبعات خلفية وأمامية. دافي ومريح للشتاء.',
    badge: '11 تصميم',
    price: 25000,
    options: [
      { key: 'print', label: 'التصميم', style: 'swatch', values: [
        { id: 'hunter',      label: 'عيون صيادة' },
        { id: 'who',         label: 'هي عارفة' },
        { id: 'lyrics-gold', label: 'كلمات – ذهبي' },
        { id: 'lyrics-blue', label: 'كلمات – أزرق' },
        { id: 'keys',        label: 'The Keys' },
        { id: '101',         label: '101' },
        { id: 'wings',       label: 'Crimson Wings' },
        { id: 'sigil',       label: 'Sigil' },
        { id: 'sakura',      label: 'Sakura' },
        { id: 'thorn',       label: 'Pink Thorn' },
        { id: 'devil',       label: 'Lil Devil' },
      ]},
    ],
    variants: [
      { print: 'hunter',      imgs: [p('hood-hunter-back'), p('hood-hunter-front'), l('post-1')] },
      { print: 'who',         imgs: [p('hood-who-back'), p('hood-who-front'), l('post-2')] },
      { print: 'lyrics-gold', imgs: [p('hood-lyrics-gold-back'), p('hood-lyrics-gold-front'), l('post-11')] },
      { print: 'lyrics-blue', imgs: [p('hood-lyrics-blue-back'), p('hood-lyrics-blue-front'), l('post-12')] },
      { print: 'keys',        imgs: [p('hood-keys-back'), p('hood-keys-front'), l('post-9')] },
      { print: '101',         imgs: [p('hood-101'), l('post-10')] },
      { print: 'wings',       imgs: [p('hood-wings-back'), p('hood-wings-front'), l('post-20')] },
      { print: 'sigil',       imgs: [p('hood-sigil-back'), p('hood-sigil-front'), l('post-6')] },
      { print: 'sakura',      imgs: [p('hood-sakura-back'), l('post-7')] },
      { print: 'thorn',       imgs: [p('hood-thorn-front'), l('post-4')] },
      { print: 'devil',       imgs: [p('hood-devil-back'), p('hood-devil-front'), l('post-21')] },
    ],
  },

  {
    id: 'pants',
    cat: 'pants',
    name: 'بجامة – طبعة وحدة',
    desc: 'بجامة قطن مريحة بقصة واسعة من فوق وضيقة من الأسفل، بخصر مطاط وأربطة، وطبعة وحدة. عرض: قطعتين بـ 25 ألف.',
    badge: 'عرض 2 بـ 25 ألف',
    price: 15000,
    options: [
      { key: 'print', label: 'الطبعة', style: 'swatch', values: [
        { id: 'reaper',       label: 'Reaper' },
        { id: 'arachne',      label: 'Arachne' },
        { id: 'sigil',        label: 'Sigil' },
        { id: 'yin-skull',    label: 'Yin Skull' },
        { id: 'red-dragon',   label: 'Red Dragon' },
        { id: 'nocturne',     label: 'Nocturne' },
        { id: 'azure',        label: 'Azure' },
        { id: 'plain',        label: 'سادة' },
      ]},
    ],
    variants: [
      { print: 'reaper',       imgs: [p('pants-reaper'), l('post-13'), l('set-38')] },
      { print: 'arachne',      imgs: [p('pants-arachne'), l('post-8'), l('set-39')] },
      { print: 'sigil',        imgs: [p('pants-sigil'), l('post-3'), l('set-39')] },
      { print: 'yin-skull',    imgs: [p('pants-yin-skull'), l('set-40')] },
      { print: 'red-dragon',   imgs: [p('pants-red-dragon'), l('post-15')] },
      { print: 'nocturne',     imgs: [p('pants-nocturne'), l('post-17')] },
      { print: 'azure',        imgs: [p('pants-azure'), l('set-40')] },
      { print: 'plain',        imgs: [p('pants-plain')] },
    ],
  },

  {
    id: 'pants-double',
    cat: 'pants',
    name: 'بجامة – طبعتين',
    desc: 'بجامة قطن مريحة بقصة واسعة من فوق وضيقة من الأسفل، بخصر مطاط وأربطة، وطبعتين على الرجلين.',
    badge: 'طبعتين',
    price: 20000,
    options: [
      { key: 'print', label: 'الطبعة', style: 'swatch', values: [
        { id: 'fallen-angel', label: 'Fallen Angel' },
        { id: 'thunder',      label: 'Thunder' },
        { id: 'eternal',      label: 'Eternal' },
      ]},
    ],
    variants: [
      { print: 'fallen-angel', imgs: [p('pants-fallen-angel'), l('post-14'), l('set-38')] },
      { print: 'thunder',      imgs: [p('pants-thunder'), l('pants-thunder-real'), l('set-42')] },
      { print: 'eternal',      imgs: [p('pants-eternal'), l('post-15')] },
    ],
  },

  {
    id: 'set',
    cat: 'set',
    name: 'طقم تيشيرت + بجامة – كوّن طقمك',
    desc: 'اختار طبعة التيشيرت (نص ردن) وطبعة البجامة اللي تعجبك، وخذهم طقم بسعر أقل من القطع بالمفرد.',
    badge: 'وفّر',
    price: 32000,   // confirm
    old: 37000,
    cover: p('set-cover'),
    extraImgs: [l('set-39'), l('set-38'), l('set-40'), l('set-42')],
    options: [
      { key: 'tee', label: 'التيشيرت', style: 'swatch', values: [
        { id: 'arachne',      label: 'Arachne',      img: p('tee-s-arachne') },
        { id: 'blood-script', label: 'Blood Script', img: p('tee-s-blood-script') },
        { id: 'divinity',     label: 'Divinity',     img: p('tee-s-divinity') },
        { id: 'divinity-red', label: 'Divinity Red', img: p('tee-s-divinity-red') },
        { id: 'gothic',       label: 'Gothic',       img: p('tee-s-gothic') },
        { id: 'nocturne',     label: 'Nocturne',     img: p('tee-s-nocturne') },
        { id: 'red-arachne',  label: 'Red Arachne',  img: p('tee-s-red-arachne') },
        { id: 'sigil',        label: 'Sigil',        img: p('tee-s-sigil') },
        { id: 'wraith',       label: 'Wraith',       img: p('tee-s-wraith') },
        { id: 'plain',        label: 'سادة',         img: p('tee-s-plain') },
      ]},
      { key: 'pants', label: 'البجامة', style: 'swatch', values: [
        { id: 'sigil',        label: 'Sigil',        img: p('pants-sigil') },
        { id: 'arachne',      label: 'Arachne',      img: p('pants-arachne') },
        { id: 'reaper',       label: 'Reaper',       img: p('pants-reaper') },
        { id: 'yin-skull',    label: 'Yin Skull',    img: p('pants-yin-skull') },
        { id: 'nocturne',     label: 'Nocturne',     img: p('pants-nocturne') },
        { id: 'plain',        label: 'سادة',         img: p('pants-plain') },
      ]},
    ],
  },

  {
    id: 'violet-storm',
    cat: 'tee',
    name: 'تيشيرت كومبريشن – Violet Storm',
    desc: 'إصدار خاص: تيشيرت كومبريشن نص ردن بطبعة برق بنفسجية على الصدر والأكتاف. قماش مطاطي ضاغط ومريح للجم.',
    badge: 'إصدار خاص',
    price: 35000,
    imgs: [p('tee-s-violet')],
  },

  {
    id: 'women-compression',
    cat: 'tee',
    name: 'كومبريشن نسائي – ردن طويل',
    desc: 'تيشيرت كومبريشن نسائي بردن طويل وطبعة بنفسجية على الصدر. يلبس ضيق ومريح للجم واليوم العادي.',
    badge: 'نسائي',
    price: 19000,
    old: 25000,
    imgs: [p('women-lilac'), l('post-16')],
  },

  {
    id: 'necklace-sigil',
    cat: 'acc',
    name: 'قلادة Sigil',
    desc: 'قلادة معدن بسلسلة فضية ورمز Sigil. متوفرة بالأسود والأحمر.',
    price: 8000,
    sizes: [],
    options: [
      { key: 'color', label: 'اللون', style: 'color', values: [
        { id: 'black', label: 'أسود', hex: '#141414' },
        { id: 'red',   label: 'أحمر', hex: '#b3121c' },
      ]},
    ],
    variants: [
      { color: 'black', imgs: [p('acc-sigil-black')] },
      { color: 'red',   imgs: [p('acc-sigil-red')] },
    ],
  },
  {
    id: 'necklace-sword',
    cat: 'acc',
    name: 'قلادة السيف',
    desc: 'قلادة سيف معدنية بسلسلة سوداء عريضة.',
    price: 8000,
    sizes: [],
    imgs: [p('acc-sword')],
  },
  {
    id: 'necklace-wings',
    cat: 'acc',
    name: 'قلادة الأجنحة',
    desc: 'سلسلة فضية بقطعة أجنحة قوطية بالنص.',
    price: 8000,
    sizes: [],
    imgs: [p('acc-wings')],
  },
  {
    id: 'bracelet-dumbbell',
    cat: 'acc',
    name: 'سوار الدمبل',
    desc: 'سوار خرز حجر طبيعي أسود وأبيض بقطع دمبل معدنية. هدية حلوة لأي واحد يحب الجم.',
    price: 10000,
    sizes: [],
    imgs: [p('acc-bracelet')],
  },
];
