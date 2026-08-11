// Purple Cards — catalog data (bilingual EN / AR)

const YALLA_LUDO_CURRENCIES = [
  {
    id:'diamonds', flag:'💎', label:'ماسات', labelEn:'Diamonds',
    amts:[2,5,10,25,50,100,300,500], price:2, cur:'$',
    amtLabels:{ 2:'830', 5:'2,320', 10:'5,150', 25:'13,580', 50:'27,640', 100:'55,800', 300:'168,860', 500:'283,460' },
  },
  {
    id:'gold', flag:'🟡', label:'ذهب', labelEn:'Gold',
    flagSvg:`<svg viewBox="0 0 32 32" width="30" height="30" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="pcgold" cx="38%" cy="30%" r="70%"><stop offset="0%" stop-color="#FFF176"/><stop offset="45%" stop-color="#FFB300"/><stop offset="100%" stop-color="#A86000"/></radialGradient></defs><circle cx="16" cy="16" r="14.5" fill="url(#pcgold)" stroke="#8A5000" stroke-width="1.2"/><circle cx="16" cy="16" r="10.5" fill="none" stroke="#8A5000" stroke-width="1" opacity=".4"/><text x="16" y="21" text-anchor="middle" font-size="13" fill="#6B3A00" font-weight="900" font-family="Georgia,serif">$</text></svg>`,
    amts:[2,5,10,25,50,100,300,500], price:2, cur:'$',
    amtLabels:{ 2:'68,500', 5:'223,700', 10:'1,463,320', 25:'3,666,470', 50:'9,973,990', 100:'25,236,460', 300:'76,000,860', 500:'126,910,990' },
  },
];

// ============================================================
// Chat Coins — flexible top-up plan (2 ways to buy, one product)
// Coins are purchased from the supplier and resold. Prices in SAR.
//   1) Packages (الباقات الجاهزة) — ~10 curated best-value packs
//   2) Your pick (على كيفك)      — type OR slide to ANY amount (500 – 10,000,000)
// ============================================================

// The store prices everything in a USD base and multiplies ×3.75 for the
// SAR (﷼) display. Coin prices below are authored in real SAR, then converted
// to that base with _sar() so the ﷼ figure the shopper sees is exactly right.
const _sar = v => v / 3.75;

// Tiered per-coin rate (SAR/coin); bigger amounts get a better rate.
// `premium` adds a small flexibility markup for the "على كيفك" (type/slide) mode.
function pcCoinPrice(coins, premium = 1) {
  let rate;
  if (coins < 5000)          rate = 0.0110;
  else if (coins < 20000)    rate = 0.0102;
  else if (coins < 50000)    rate = 0.0096;
  else if (coins < 250000)   rate = 0.0090;
  else if (coins < 1000000)  rate = 0.0085;
  else                       rate = 0.0080;
  const sar = Math.round(coins * rate * premium * 2) / 2; // nearest 0.5 SAR
  return _sar(sar);
}

// Curated "most wanted" packages — the sharpest prices (SAR authored).
const PC_COIN_PACKAGES = [
  { coins:500,    price:_sar(5)    },
  { coins:1000,   price:_sar(10)   },
  { coins:2500,   price:_sar(24)   },
  { coins:5000,   price:_sar(47)   },
  { coins:10000,  price:_sar(92)   },
  { coins:20000,  price:_sar(180)  },
  { coins:35000,  price:_sar(312)  },
  { coins:50000,  price:_sar(435)  },
  { coins:100000, price:_sar(850)  },
  { coins:200000, price:_sar(1650) },
];

// "على كيفك" — type or slide to any amount. One rate, small flexibility markup.
const PC_COIN_CUSTOM = { min:500, max:10000000, step:100, premium:1.05 };
// Fast-tap presets spanning the whole range.
const PC_COIN_QUICKS = [1000, 5000, 30000, 100000, 1000000];

Object.assign(window, { _sar, pcCoinPrice, PC_COIN_PACKAGES, PC_COIN_CUSTOM, PC_COIN_QUICKS });

const ITUNES_REGIONS = [
  { id:'sa', flag:'🇸🇦', label:'المتجر السعودي',   labelEn:'Saudi Store',    amts:[15,25,50,100],   price:15, cur:'SAR' },
  { id:'us', flag:'🇺🇸', label:'المتجر الأمريكي',  labelEn:'US Store',       amts:[10,15,25,50],    price:10, cur:'$'   },
  { id:'ae', flag:'🇦🇪', label:'المتجر الإماراتي', labelEn:'UAE Store',       amts:[25,50,100,200],  price:25, cur:'AED' },
  { id:'tr', flag:'🇹🇷', label:'المتجر التركي',    labelEn:'Turkish Store',  amts:[50,100,200,500], price:50, cur:'₺'   },
  { id:'it', flag:'🇮🇹', label:'المتجر الإيطالي',  labelEn:'Italian Store',  amts:[5,10,15,20,25,30,40,50,60,70,75,80,90,100,120,150,200,1000,25000,1000000], popular:[15,25,50,100], price:15, cur:'€'   },
  { id:'ca', flag:'🇨🇦', label:'المتجر الكندي',    labelEn:'Canadian Store', amts:[15,25,50,100],   price:15, cur:'CA$' },
];

const PC_CATEGORIES = [
  { id:'games-voucher',   name:'Games Voucher',       name_ar:'قسائم الألعاب',        emoji:'🎮', icon:'gamepad-2',   grad:'linear-gradient(135deg,#A738F9,#6C12DC)', color:'var(--violet-600)' },
  { id:'games-console',   name:'Games Console',       name_ar:'وحدات الألعاب',        emoji:'🕹️', icon:'joystick',    grad:'linear-gradient(135deg,#2D7FF9,#103E92)', color:'var(--accent-blue)' },
  { id:'mobile-data',     name:'Mobile & Data',       name_ar:'هاتف والبيانات',       emoji:'📱', icon:'smartphone',  grad:'linear-gradient(135deg,#16C79A,#0A6F55)', color:'var(--accent-mint)' },
  { id:'entertainment',   name:'Entertainment',       name_ar:'الترفيه',              emoji:'🎬', icon:'tv-2',        grad:'linear-gradient(135deg,#F2469D,#9C175F)', color:'var(--accent-pink)' },
  { id:'shopping',        name:'Shopping Vouchers',   name_ar:'قسائم التسوق',         emoji:'🛍️', icon:'tag',         grad:'linear-gradient(135deg,#F5A524,#A86A00)', color:'var(--accent-gold)' },
  { id:'app-stores',      name:'App Stores',          name_ar:'متاجر التطبيقات',      emoji:'📲', icon:'app-window', grad:'linear-gradient(135deg,#16C5D9,#0B6E7C)', color:'var(--accent-cyan)' },
  { id:'e-services',      name:'E-Services',          name_ar:'الخدمات الإلكترونية', emoji:'🌐', icon:'globe',       grad:'linear-gradient(135deg,#7518D6,#410B7A)', color:'var(--violet-700)' },
  { id:'delivery',        name:'Delivery Vouchers',   name_ar:'قسائم التوصيل',        emoji:'🚚', icon:'package',     grad:'linear-gradient(135deg,#F5A524,#E8820E)', color:'#E8820E' },
  { id:'voicechat-apps',  name:'Voice Chat Apps',     name_ar:'تطبيقات الدردشة',      emoji:'🎤', icon:'mic',         grad:'linear-gradient(135deg,#F5455C,#9E1226)', color:'var(--accent-coral)' },
  { id:'voicechat-games', name:'Voice Chat Games',    name_ar:'ألعاب الدردشة الصوتية',emoji:'🎧', icon:'headphones',  grad:'linear-gradient(135deg,#9529F4,#6C12DC)', color:'var(--brand-core)' },
];

const PC_PRODUCTS = [
  { id:1, name:'Sila chat',  name_ar:'سيلا شات',  brandId:'chatcoins', cat:'voicechat-games', catName:'Voice Chat Games', catName_ar:'ألعاب الدردشة', grad:'var(--grad-brand)', letter:'C', price:_sar(10), cur:'SAR', badge:'Best seller', amts:[10,25,50,100], stock:'in', coins:true },
  { id:2, name:'PUBG 660 UC',      name_ar:'ببجي ٦٦٠ UC',        brandId:'pubg',      cat:'games-voucher',   catName:'Games Voucher',    catName_ar:'قسائم الألعاب', grad:'linear-gradient(150deg,#F5A524,#E8820E)', letter:'P', price:9,  originalPrice:10.5, cur:'$', badge:'-15%', amts:[5,9,19,49], stock:'in' },
  { id:3, name:'Roblox 800 Robux', name_ar:'روبلوكس ٨٠٠ Robux', brandId:'roblox',    cat:'games-voucher',   catName:'Games Voucher',    catName_ar:'قسائم الألعاب', grad:'linear-gradient(150deg,#5B6470,#2B313A)', letter:'R', price:10, cur:'$', badge:null, amts:[5,10,25,50], stock:'low' },
  { id:4, name:'iTunes $15',       name_ar:'آيتيونز ١٥$',        brandId:'itunes',    cat:'app-stores',      catName:'App Stores',       catName_ar:'متاجر التطبيقات',grad:'linear-gradient(150deg,#F2469D,#C8267A)', letter:'i', price:13.5, originalPrice:15, cur:'$', badge:'-10%', amts:[10,15,25,50], stock:'in', regions:ITUNES_REGIONS },
  { id:5, name:'PSN Wallet $25',   name_ar:'محفظة PSN ٢٥$',      brandId:'psn',       cat:'games-console',   catName:'Games Console',    catName_ar:'وحدات الألعاب', grad:'linear-gradient(150deg,#2D7FF9,#1456C8)', letter:'P', price:22.5, originalPrice:25, cur:'$', badge:'−10%', amts:[10,25,50,100], stock:'in' },
  { id:6, name:'Razer Gold $10',   name_ar:'رايزر جولد ١٠$',     brandId:'razer',     cat:'games-voucher',   catName:'Games Voucher',    catName_ar:'قسائم الألعاب', grad:'linear-gradient(150deg,#16C79A,#0E9E78)', letter:'R', price:10, cur:'$', badge:'Gold', amts:[5,10,20,50], stock:'in' },
  { id:7, name:'Valorant 1000 VP', name_ar:'فالورانت ١٠٠٠ VP',   brandId:'valorant',  cat:'games-voucher',   catName:'Games Voucher',    catName_ar:'قسائم الألعاب', grad:'linear-gradient(150deg,#F5455C,#C81E36)', letter:'V', price:10, cur:'$', badge:null, amts:[5,10,35,70], stock:'in' },
  { id:8, name:'Free Fire 530💎',  name_ar:'فري فاير ٥٣٠💎',     brandId:'freefire',  cat:'games-voucher',   catName:'Games Voucher',    catName_ar:'قسائم الألعاب', grad:'linear-gradient(150deg,#16C5D9,#0E96A8)', letter:'F', price:4, originalPrice:5, cur:'$', badge:'-20%', amts:[2,5,10,20], stock:'in' },
];

const PC_FEATURED = [
  {
    id:'chatcoins', letter:'C', tag:'Best seller', tag_ar:'الأكثر مبيعاً', disc:null, hideWatermark:true, flipLTR:true,
    grad:'#3a0f66 url(uploads/New%20Project-7.png) center/cover no-repeat', glow:'#A738F9',
    headline:'The room is live — don\'t enter without coins.',
    subline:'Top up Sila coins and stay in the vibe, your way.',
    cta1:'View Packages', cta2:'Top Up Coins',
    ar:{ headline:'الروم مولّع لا تدخل بدون كوينز', subline:'اشحن كوينز سيلا وخلك حاضر بالجو على كيفك', cta1:'شوف الباقات', cta2:'اشحن كوينز' },
  },
  {
    id:'pubg', letter:'P', tag:'Trending', tag_ar:'رائج', disc:'-15%', hideWatermark:true, flipLTR:true,
    grad:'#8a5a2e url(uploads/Pubg-5.png) left center/cover no-repeat', glow:'#F5A524',
    headline:'Your squad is waiting and your UC is short.',
    subline:'Top up PUBG UC and get your skins ready before the next game.',
    cta1:'View Packages', cta2:'Top Up UC',
    ar:{ headline:'سكوادك ينتظر وشداتك ناقصة', subline:'اشحن شدات ببجي وجهّز السكنات قبل القيم الجاي', cta1:'شوف الباقات', cta2:'اشحن شداتك' },
  },
  {
    id:'freefire', letter:'F', tag:'Popular', tag_ar:'شائع', disc:'-20%', hideWatermark:true, flipLTR:true,
    grad:'#1a2a38 url(uploads/New%20Project-7-2.png) left center/cover no-repeat', glow:'#16C5D9',
    headline:'Diamonds on us, the Booyah on you.',
    subline:'Top up Free Fire Diamonds and get what you need before the game.',
    cta1:'View Packages', cta2:'Top Up Diamonds',
    ar:{ headline:'الماسات عندك والبوياه عليك', subline:'اشحن ماسات فري فاير وجهّز اللي ناقصك قبل القيم', cta1:'شوف الباقات', cta2:'اشحن الماسات' },
  },
  {
    id:'valorant', letter:'V', tag:'Hot', tag_ar:'حار', disc:'-10%', hideWatermark:true, flipLTR:true,
    grad:'#1a0f3a url(uploads/New%20Project-7-3.png) left center/cover no-repeat', glow:'#F5455C',
    headline:'Points on us, the clutch on you.',
    subline:'Top up Valorant Points and get your account ready for the next game.',
    cta1:'View Packages', cta2:'Top Up Points',
    ar:{ headline:'النقاط علينا والكلتش عليك', subline:'اشحن نقاط فالورانت وجهّز حسابك للقيم الجاي', cta1:'شوف الباقات', cta2:'اشحن نقاطك' },
  },
  {
    id:'itunes', letter:'i', tag:'Trending', tag_ar:'رائج', disc:'-10%', hideWatermark:true, flipLTR:true,
    grad:'#0d4fd6 url(uploads/New%20Project-8-srgb.png) left center/cover no-repeat', glow:'#4D9BFF',
    headline:'Short on App Store credit?',
    subline:'Top up your card and get the apps, games, and subscriptions you want.',
    cta1:'View Cards', cta2:'Get Your Card',
    ar:{ headline:'ناقصك رصيد آب ستور', subline:'اشحن بطاقتك وخذ اللي بخاطرك من تطبيقات وألعاب واشتراكات', cta1:'شوف البطاقات', cta2:'خذ بطاقتك' },
  },
];

const PC_BRANDS = [
  { id:'pubg',     name:'PUBG',          name_ar:'ببجي',          grad:'linear-gradient(150deg,#FFB02E,#E8820E)', letter:'P' },
  { id:'freefire', name:'Free Fire',     name_ar:'فري فاير',      grad:'linear-gradient(150deg,#27E0F2,#0A6671)', letter:'F' },
  { id:'roblox',   name:'Roblox',        name_ar:'روبلوكس',       grad:'linear-gradient(150deg,#828C99,#1E2328)', letter:'R' },
  { id:'itunes',   name:'iTunes',        name_ar:'آيتيونز',       grad:'linear-gradient(150deg,#FF74BC,#9C175F)', letter:'i' },
  { id:'psn',      name:'PlayStation',   name_ar:'بلايستيشن',     grad:'linear-gradient(150deg,#4D9BFF,#0B2F7A)', letter:'P' },
  { id:'razer',    name:'Razer Gold',    name_ar:'رايزر جولد',    grad:'linear-gradient(150deg,#2BE6B4,#074A35)', letter:'R' },
  { id:'valorant', name:'Valorant',      name_ar:'فالورانت',      grad:'linear-gradient(150deg,#FF6B82,#7A0E1E)', letter:'V' },
  { id:'steam',    name:'Steam',         name_ar:'ستيم',          grad:'linear-gradient(150deg,#4A8DB7,#1B2838)', letter:'S' },
  { id:'xbox',     name:'Xbox',          name_ar:'إكس بوكس',      grad:'linear-gradient(150deg,#52B043,#1E4D1A)', letter:'X' },
  { id:'netflix',  name:'Netflix',       name_ar:'نتفليكس',       grad:'linear-gradient(150deg,#FF4B4B,#831010)', letter:'N' },
  { id:'chatcoins',name:'Sila chat',     name_ar:'سيلا شات',      grad:'linear-gradient(150deg,#BD66FF,#5B1078)', letter:'S' },
  { id:'amazon',   name:'Amazon',        name_ar:'أمازون',        grad:'linear-gradient(150deg,#FF9900,#7A4A00)', letter:'A' },
];

// Brands organised by category — powers the Browse / Categories page.
// Each is product-shaped so it works directly with ProductModal + cart.
const _b = (o) => ({
  catName:    PC_CATEGORIES.find(c => c.id === o.cat)?.name    || '',
  catName_ar: PC_CATEGORIES.find(c => c.id === o.cat)?.name_ar || '',
  stock: 'in', cur: '$', ...o,
  badge: o.disc || (o.tag === 'popular' ? null : null),
});

const PC_CAT_BRANDS = [
  // 🎮 Games Voucher
  _b({ id:'pubg',      cat:'games-voucher', name:'PUBG Mobile',   name_ar:'ببجي موبايل',   letter:'P', grad:'linear-gradient(150deg,#FFB02E,#E8820E)', price:5,  amts:[5,9,19,49],   tag:'popular', disc:'-15%' }),
  _b({ id:'freefire',  cat:'games-voucher', name:'Free Fire',     name_ar:'فري فاير',      letter:'F', grad:'linear-gradient(150deg,#27E0F2,#0A6671)', price:2,  amts:[2,5,10,20],   tag:'popular', disc:'-20%' }),
  _b({ id:'valorant',  cat:'games-voucher', name:'Valorant',      name_ar:'فالورانت',      letter:'V', grad:'linear-gradient(150deg,#FF6B82,#7A0E1E)', price:5,  amts:[5,10,35,70],  disc:'-10%' }),
  _b({ id:'roblox',    cat:'games-voucher', name:'Roblox',        name_ar:'روبلوكس',       letter:'R', grad:'linear-gradient(150deg,#828C99,#1E2328)', price:5,  amts:[5,10,25,50],  tag:'popular' }),
  _b({ id:'razer',     cat:'games-voucher', name:'Razer Gold',    name_ar:'رايزر قولد',    letter:'R', grad:'linear-gradient(150deg,#2BE6B4,#074A35)', price:5,  amts:[5,10,20,50],  disc:'-12%' }),
  _b({ id:'genshin',   cat:'games-voucher', name:'Genshin Impact',name_ar:'جنشن إمباكت',   letter:'G', grad:'linear-gradient(150deg,#5AC8FA,#2A5E8C)', price:5,  amts:[5,15,30,99],
    amtLabels:{ 5:'Blessing of the Welkin Moon', 15:'باقة أحجار البدايات ×1,090', 30:'Wanderer\'s Troupe — Limited Skin Bundle', 99:'Genesis Crystals ×6,480 + Bonus' },
    amtLabels_ar:{ 5:'بركة قمر الويلكِن الشهرية', 15:'باقة أحجار البدايات ×1,090', 30:'حزمة سكِن فرقة الرحّالة المحدودة', 99:'بلورات الأصل ×6,480 + مكافأة' },
    tag:'new' }),
  _b({ id:'codm',      cat:'games-voucher', name:'Call of Duty Mobile',name_ar:'كول أوف ديوتي',letter:'C', grad:'linear-gradient(150deg,#8A9099,#20242B)', price:5,  amts:[5,10,25,50] }),
  _b({ id:'mlbb',      cat:'games-voucher', name:'Mobile Legends',name_ar:'موبايل ليجيندز', letter:'M', grad:'linear-gradient(150deg,#FFC83D,#8A5A00)', price:5,  amts:[5,10,20,50],  tag:'popular' }),
  _b({ id:'fortnite',  cat:'games-voucher', name:'Fortnite',      name_ar:'فورتنايت',      letter:'F', grad:'linear-gradient(150deg,#8B5CF6,#3B1E7A)', price:10, amts:[10,25,50,100] }),
  _b({ id:'coc',       cat:'games-voucher', name:'Clash of Clans',name_ar:'كلاش أوف كلانز',letter:'C', grad:'linear-gradient(150deg,#FFB02E,#7A4A00)', price:5,  amts:[5,10,20,50] }),

  // 🕹️ Games Console
  _b({ id:'psn',       cat:'games-console', name:'PlayStation',   name_ar:'بلايستيشن',     letter:'P', grad:'linear-gradient(150deg,#4D9BFF,#0B2F7A)', price:10, amts:[10,25,50,100], tag:'popular', disc:'-10%' }),
  _b({ id:'xbox',      cat:'games-console', name:'Xbox',          name_ar:'إكس بوكس',      letter:'X', grad:'linear-gradient(150deg,#52B043,#1E4D1A)', price:10, amts:[10,25,50,100] }),
  _b({ id:'steam',     cat:'games-console', name:'Steam',         name_ar:'ستيم',          letter:'S', grad:'linear-gradient(150deg,#4A8DB7,#1B2838)', price:10, amts:[5,10,20,50],   tag:'popular' }),
  _b({ id:'nintendo',  cat:'games-console', name:'Nintendo eShop',name_ar:'نينتندو',       letter:'N', grad:'linear-gradient(150deg,#FF4B4B,#9E0A0A)', price:10, amts:[10,20,35,50] }),
  _b({ id:'gamepass',  cat:'games-console', name:'Xbox Game Pass',name_ar:'اكس بوكس قيم باس',letter:'X', grad:'linear-gradient(150deg,#52B043,#0E3A0C)', price:15, amts:[15,30,60,100], tag:'popular' }),
  _b({ id:'psplus',    cat:'games-console', name:'PS Plus',       name_ar:'بلايستيشن بلس', letter:'P', grad:'linear-gradient(150deg,#4D9BFF,#0B2F7A)', price:15, amts:[15,40,75,120] }),
  _b({ id:'eaplay',    cat:'games-console', name:'EA Play',       name_ar:'اي ايه بلاي',   letter:'E', grad:'linear-gradient(150deg,#FF6B82,#7A0E1E)', price:10, amts:[10,20,40,80] }),
  _b({ id:'ubisoft',   cat:'games-console', name:'Ubisoft',       name_ar:'يوبيسوفت',      letter:'U', grad:'linear-gradient(150deg,#3DA8FF,#0A3E7A)', price:10, amts:[10,25,50,100], tag:'new' }),

  // 📱 Mobile & Data
  _b({ id:'stc',       cat:'mobile-data',   name:'STC',           name_ar:'إس تي سي',      letter:'S', grad:'linear-gradient(150deg,#7A4DF5,#3A1C9E)', price:10, amts:[10,30,60,100], cur:'SAR', tag:'popular' }),
  _b({ id:'mobily',    cat:'mobile-data',   name:'Mobily',        name_ar:'موبايلي',       letter:'M', grad:'linear-gradient(150deg,#16C79A,#0A6F55)', price:10, amts:[10,30,50,100], cur:'SAR' }),
  _b({ id:'zain',      cat:'mobile-data',   name:'Zain',          name_ar:'زين',           letter:'Z', grad:'linear-gradient(150deg,#7CD43E,#2E6A0E)', price:10, amts:[10,30,60,100], cur:'SAR' }),
  _b({ id:'lebara',    cat:'mobile-data',   name:'Lebara',        name_ar:'ليبارا',        letter:'L', grad:'linear-gradient(150deg,#FF8A3D,#A8430A)', price:15, amts:[15,30,55,90],  cur:'SAR', tag:'new' }),
  _b({ id:'virgin',    cat:'mobile-data',   name:'Virgin Mobile', name_ar:'فيرجن موبايل',  letter:'V', grad:'linear-gradient(150deg,#E23B6B,#7A0E33)', price:10, amts:[10,30,50,100], cur:'SAR' }),
  _b({ id:'salam',     cat:'mobile-data',   name:'Salam',         name_ar:'سلام',          letter:'S', grad:'linear-gradient(150deg,#16C79A,#0A4A38)', price:10, amts:[10,30,60,100], cur:'SAR' }),
  _b({ id:'friendi',   cat:'mobile-data',   name:'Friendi Mobile',name_ar:'فريندي',        letter:'F', grad:'linear-gradient(150deg,#7CD43E,#2E6A0E)', price:10, amts:[10,25,50,90],  cur:'SAR', tag:'new' }),

  // 🎬 Entertainment
  _b({ id:'netflix',   cat:'entertainment', name:'Netflix',       name_ar:'نتفلكس',        letter:'N', grad:'linear-gradient(150deg,#FF4B4B,#831010)', price:15, amts:[15,30,55,100], cur:'SAR', tag:'popular' }),
  _b({ id:'shahid',    cat:'entertainment', name:'Shahid VIP',    name_ar:'شاهد VIP',      letter:'S', grad:'linear-gradient(150deg,#22C3A6,#0A5C4E)', price:25, amts:[25,50,100,170],cur:'SAR', tag:'popular' }),
  _b({ id:'osn',       cat:'entertainment', name:'OSN+',          name_ar:'OSN+',          letter:'O', grad:'linear-gradient(150deg,#C03BE5,#5B1078)', price:30, amts:[30,60,120,200],cur:'SAR' }),
  _b({ id:'spotify',   cat:'entertainment', name:'Spotify',       name_ar:'سبوتيفاي',      letter:'S', grad:'linear-gradient(150deg,#1DB954,#0A4A21)', price:20, amts:[20,40,80,120], cur:'SAR', disc:'-10%' }),
  _b({ id:'disneyplus',cat:'entertainment', name:'Disney+',       name_ar:'ديزني بلس',     letter:'D', grad:'linear-gradient(150deg,#3B82F6,#0A1E5C)', price:25, amts:[25,50,90,150], cur:'SAR', tag:'popular' }),
  _b({ id:'anghami',   cat:'entertainment', name:'Anghami',       name_ar:'انغامي',        letter:'A', grad:'linear-gradient(150deg,#7A3BE5,#2E0A6E)', price:15, amts:[15,30,60,100], cur:'SAR' }),
  _b({ id:'ytpremium', cat:'entertainment', name:'YouTube Premium',name_ar:'يوتيوب بريميوم',letter:'Y', grad:'linear-gradient(150deg,#FF4B4B,#7A0E0E)', price:20, amts:[20,40,80,130], cur:'SAR' }),
  _b({ id:'appletv',   cat:'entertainment', name:'Apple TV+',     name_ar:'أبل تي في',    letter:'A', grad:'linear-gradient(150deg,#5B6470,#1E2328)', price:20, amts:[20,40,70,120], cur:'SAR', tag:'new' }),

  // 🛍️ Shopping Vouchers
  _b({ id:'amazon',    cat:'shopping',      name:'Amazon',        name_ar:'أمازون',        letter:'A', grad:'linear-gradient(150deg,#FF9900,#7A4A00)', price:25, amts:[25,50,100,250],cur:'SAR', tag:'popular' }),
  _b({ id:'noon',      cat:'shopping',      name:'Noon',          name_ar:'نون',           letter:'N', grad:'linear-gradient(150deg,#FFE000,#C7A400)', price:25, amts:[25,50,100,200],cur:'SAR', tag:'popular' }),
  _b({ id:'jarir',     cat:'shopping',      name:'Jarir',         name_ar:'جرير',          letter:'J', grad:'linear-gradient(150deg,#E23B3B,#7A0E0E)', price:50, amts:[50,100,200,500],cur:'SAR' }),
  _b({ id:'ikea',      cat:'shopping',      name:'IKEA',          name_ar:'ايكيا',         letter:'I', grad:'linear-gradient(150deg,#1E63C7,#0A2E66)', price:50, amts:[50,100,250,500],cur:'SAR' }),
  _b({ id:'namshi',    cat:'shopping',      name:'Namshi',        name_ar:'نمشي',          letter:'N', grad:'linear-gradient(150deg,#1E2328,#000000)', price:25, amts:[25,50,100,200],cur:'SAR', tag:'popular' }),
  _b({ id:'shein',     cat:'shopping',      name:'SHEIN',         name_ar:'شي إن',         letter:'S', grad:'linear-gradient(150deg,#1E2328,#3A3F47)', price:25, amts:[25,50,100,200],cur:'SAR' }),
  _b({ id:'extra',     cat:'shopping',      name:'eXtra',         name_ar:'إكسترا',        letter:'X', grad:'linear-gradient(150deg,#E23B3B,#7A0E0E)', price:50, amts:[50,100,200,500],cur:'SAR' }),
  _b({ id:'sss',       cat:'shopping',      name:'Sun & Sand Sports',name_ar:'سن آند ساند سبورتس',letter:'S', grad:'linear-gradient(150deg,#16C79A,#0A5C46)', price:50, amts:[50,100,200,400],cur:'SAR', tag:'new' }),

  // 📲 App Stores
  _b({ id:'itunes',    cat:'app-stores',    name:'iTunes',        name_ar:'آيتيونز',       letter:'i', grad:'linear-gradient(150deg,#FF74BC,#9C175F)', price:10, amts:[10,15,25,50],  tag:'popular', regions:ITUNES_REGIONS }),
  _b({ id:'googleplay',cat:'app-stores',    name:'Google Play',   name_ar:'قوقل بلاي',     letter:'G', grad:'linear-gradient(150deg,#34A853,#0F5C2A)', price:10, amts:[10,25,50,100], tag:'popular' }),
  _b({ id:'appstore',  cat:'app-stores',    name:'App Store',     name_ar:'آب ستور',       letter:'A', grad:'linear-gradient(150deg,#5B6470,#1E2328)', price:10, amts:[10,25,50,100] }),
  _b({ id:'huawei',    cat:'app-stores',    name:'AppGallery',    name_ar:'آب قاليري',     letter:'H', grad:'linear-gradient(150deg,#FF4B4B,#7A0E0E)', price:10, amts:[10,20,40,80],  tag:'new' }),
  _b({ id:'xboxstore', cat:'app-stores',    name:'Xbox Store',    name_ar:'متجر إكس بوكس', letter:'X', grad:'linear-gradient(150deg,#52B043,#1E4D1A)', price:10, amts:[10,25,50,100] }),
  _b({ id:'epicgames', cat:'app-stores',    name:'Epic Games Store',name_ar:'متجر إيبك جيمز',letter:'E', grad:'linear-gradient(150deg,#5B6470,#1E2328)', price:10, amts:[10,25,50,100], tag:'popular' }),
  _b({ id:'galaxystore',cat:'app-stores',   name:'Samsung Galaxy Store',name_ar:'قالاكسي ستور',letter:'S', grad:'linear-gradient(150deg,#3DA8FF,#0A3E7A)', price:10, amts:[10,20,40,80] }),

  // 🌐 E-Services
  _b({ id:'careem',    cat:'e-services',    name:'Careem',        name_ar:'كريم',          letter:'C', grad:'linear-gradient(150deg,#3DDC84,#0C6E3E)', price:20, amts:[20,50,100,200],cur:'SAR', tag:'popular' }),
  _b({ id:'tamara',    cat:'e-services',    name:'Tamara',        name_ar:'تمارا',         letter:'T', grad:'linear-gradient(150deg,#FF6FB0,#A11860)', price:50, amts:[50,100,200,400],cur:'SAR' }),
  _b({ id:'tabby',     cat:'e-services',    name:'Tabby',         name_ar:'تابي',          letter:'T', grad:'linear-gradient(150deg,#3DF5C0,#0A7A5C)', price:50, amts:[50,100,200,400],cur:'SAR', tag:'new' }),
  _b({ id:'absher',    cat:'e-services',    name:'Absher Wallet', name_ar:'محفظة أبشر',    letter:'A', grad:'linear-gradient(150deg,#1E9E6A,#0A4A2E)', price:25, amts:[25,50,100,200],cur:'SAR' }),
  _b({ id:'uber',      cat:'e-services',    name:'Uber',          name_ar:'أوبر',          letter:'U', grad:'linear-gradient(150deg,#1E2328,#000000)', price:25, amts:[25,50,100,200],cur:'SAR', tag:'popular' }),
  _b({ id:'stcpay',    cat:'e-services',    name:'STC Pay',       name_ar:'إس تي سي باي', letter:'S', grad:'linear-gradient(150deg,#7A4DF5,#3A1C9E)', price:25, amts:[25,50,100,200],cur:'SAR' }),
  _b({ id:'deem',      cat:'e-services',    name:'Deem',          name_ar:'ديم',           letter:'D', grad:'linear-gradient(150deg,#22C3A6,#0A5C4E)', price:25, amts:[25,50,100,200],cur:'SAR', tag:'new' }),

  // 🚚 Delivery Vouchers
  _b({ id:'hungerstation',cat:'delivery',  name:'HungerStation', name_ar:'هنقرستيشن',     letter:'H', grad:'linear-gradient(150deg,#FFB02E,#C76A00)', price:20, amts:[20,50,100,150],cur:'SAR', tag:'popular', disc:'-15%' }),
  _b({ id:'jahez',     cat:'delivery',      name:'Jahez',         name_ar:'جاهز',          letter:'J', grad:'linear-gradient(150deg,#E23B6B,#7A0E33)', price:20, amts:[20,50,100,150],cur:'SAR', tag:'popular' }),
  _b({ id:'toyou',     cat:'delivery',      name:'ToYou',         name_ar:'تو يو',         letter:'T', grad:'linear-gradient(150deg,#6F4DF5,#2E1C9E)', price:20, amts:[20,40,80,120], cur:'SAR' }),
  _b({ id:'mrsool',    cat:'delivery',      name:'Mrsool',        name_ar:'مرسول',         letter:'M', grad:'linear-gradient(150deg,#16B8C7,#0A5C66)', price:25, amts:[25,50,100,200],cur:'SAR', tag:'new' }),
  _b({ id:'talabat',   cat:'delivery',      name:'Talabat',       name_ar:'طلبات',         letter:'T', grad:'linear-gradient(150deg,#FF6A00,#7A3400)', price:20, amts:[20,50,100,150],cur:'SAR', tag:'popular' }),
  _b({ id:'noonfood',  cat:'delivery',      name:'Noon Food',     name_ar:'نون فود',       letter:'N', grad:'linear-gradient(150deg,#FFE000,#8A7400)', price:20, amts:[20,50,100,150],cur:'SAR' }),
  _b({ id:'keeta',     cat:'delivery',      name:'Keeta',         name_ar:'كيتا',          letter:'K', grad:'linear-gradient(150deg,#3DDC84,#0C6E3E)', price:20, amts:[20,40,80,120], cur:'SAR', tag:'new' }),

  // 🎤 Voice Chat Apps
  _b({ id:'bigo',      cat:'voicechat-apps',name:'Bigo Live',     name_ar:'بيقو لايف',     letter:'B', grad:'linear-gradient(150deg,#3DA8FF,#0A3E7A)', price:5,  amts:[5,10,25,50],  tag:'popular' }),
  _b({ id:'yalla',     cat:'voicechat-apps',name:'Yalla',         name_ar:'يلا',           letter:'Y', grad:'linear-gradient(150deg,#FFC83D,#C78A00)', price:5,  amts:[5,15,30,60],  tag:'popular' }),
  _b({ id:'soulchat',  cat:'voicechat-apps',name:'Soul Chat',     name_ar:'سول شات',       letter:'S', grad:'linear-gradient(150deg,#A35BFF,#4E1C9E)', price:5,  amts:[5,10,20,40] }),
  _b({ id:'hawaya',    cat:'voicechat-apps',name:'Hawaya',        name_ar:'هواية',         letter:'H', grad:'linear-gradient(150deg,#FF6FA3,#A11854)', price:5,  amts:[5,10,25,50],  tag:'new' }),
  _b({ id:'yoho',      cat:'voicechat-apps',name:'Yoho',          name_ar:'يوهو',          letter:'Y', grad:'linear-gradient(150deg,#FFC83D,#8A5A00)', price:5,  amts:[5,10,20,40] }),
  _b({ id:'popolive',  cat:'voicechat-apps',name:'Popo Live',     name_ar:'بوبو لايف',     letter:'P', grad:'linear-gradient(150deg,#A35BFF,#4E1C9E)', price:5,  amts:[5,10,25,50],  tag:'popular' }),
  _b({ id:'litmatch',  cat:'voicechat-apps',name:'Litmatch',      name_ar:'ليت ماتش',      letter:'L', grad:'linear-gradient(150deg,#3DA8FF,#0A3E7A)', price:5,  amts:[5,10,20,40] }),
  _b({ id:'starmaker', cat:'voicechat-apps',name:'StarMaker',     name_ar:'ستار ميكر',     letter:'S', grad:'linear-gradient(150deg,#FF6B82,#7A0E1E)', price:5,  amts:[5,10,25,50],  tag:'new' }),

  // 🎧 Voice Chat Games
  _b({ id:'chatcoins', cat:'voicechat-games',name:'Chat Coins',   name_ar:'عملات الدردشة', letter:'C', grad:'var(--grad-brand)',                       price:10, amts:[10,25,50,100],tag:'popular' }),
  _b({ id:'yallaludo', cat:'voicechat-games',name:'Yalla Ludo',   name_ar:'يلا لودو',      letter:'Y', grad:'linear-gradient(150deg,#FF8A3D,#A8430A)', price:2,  amts:[2,5,10,25,50,100,300,500],  tag:'popular', currencies:YALLA_LUDO_CURRENCIES }),
  _b({ id:'jawaker',   cat:'voicechat-games',name:'Jawaker',      name_ar:'جواكر',         letter:'J', grad:'linear-gradient(150deg,#2BC4A0,#0A6650)', price:5,  amts:[5,10,25,50] }),
  _b({ id:'ludostar',  cat:'voicechat-games',name:'Ludo Star',    name_ar:'لودو ستار',     letter:'L', grad:'linear-gradient(150deg,#5B6BFF,#1C2A9E)', price:5,  amts:[5,10,20,40],  tag:'new' }),
  _b({ id:'unogame',   cat:'voicechat-games',name:'UNO',           name_ar:'أونو',          letter:'U', grad:'linear-gradient(150deg,#FF4B4B,#7A0E0E)', price:5,  amts:[5,10,20,40],  tag:'popular' }),
  _b({ id:'baloot',    cat:'voicechat-games',name:'Baloot',        name_ar:'بلوت',          letter:'B', grad:'linear-gradient(150deg,#16C79A,#0A4A38)', price:5,  amts:[5,10,20,40] }),
  _b({ id:'ludoking',  cat:'voicechat-games',name:'Ludo King',     name_ar:'لودو كينج',     letter:'L', grad:'linear-gradient(150deg,#FFB02E,#7A4A00)', price:5,  amts:[5,10,20,40] }),
  _b({ id:'carrompool',cat:'voicechat-games',name:'Carrom Pool',   name_ar:'كارروم بول',    letter:'C', grad:'linear-gradient(150deg,#A35BFF,#4E1C9E)', price:5,  amts:[5,10,20,40],  tag:'new' }),
];

Object.assign(window, { PC_CATEGORIES, PC_PRODUCTS, PC_FEATURED, PC_BRANDS, PC_CAT_BRANDS, ITUNES_REGIONS, YALLA_LUDO_CURRENCIES });

// ============================================================
// Per-category copy: SEO description + redemption method (bilingual)
// {name} is replaced with the product name. Saudi white dialect (AR).
// ============================================================
const PC_CAT_COPY = {
  'games-voucher': {
    desc:    'Top up {name} in seconds and jump straight back into the action. Get official in-game currency at the best price — delivered instantly to your email, no waiting, no account login needed.',
    desc_ar: 'اشحن {name} في ثواني وارجع للّعب على طول. عملة رسمية داخل اللعبة بأفضل سعر — توصلك على إيميلك فوراً، بدون انتظار ولا تحتاج تسجّل دخول حسابك.',
    redeem:    ['Copy your code from the email we send instantly.', 'Open the game and go to the top-up / store section.', 'Enter your Player ID, paste the code, and your balance is added right away.'],
    redeem_ar: ['انسخ الكود من الإيميل اللي بيوصلك فوراً.', 'افتح اللعبة وروح لقسم الشحن / المتجر.', 'دخّل آيدي اللاعب حقك، الصق الكود، ورصيدك يضاف على طول.'],
  },
  'games-console': {
    desc:    'Add credit to your {name} wallet and unlock the full store — games, DLC, subscriptions and more. Official region cards, delivered digitally in seconds.',
    desc_ar: 'أضف رصيد لمحفظة {name} وافتح المتجر كامل — ألعاب، إضافات، اشتراكات وأكثر. بطاقات رسمية للمنطقة، توصلك رقمياً في ثواني.',
    redeem:    ['Copy the code from your confirmation email.', 'Open your console store and choose “Redeem code”.', 'Paste the code — the funds land in your wallet instantly.'],
    redeem_ar: ['انسخ الكود من إيميل التأكيد.', 'افتح متجر جهازك واختر «استبدال رمز».', 'الصق الكود — والرصيد يدخل محفظتك فوراً.'],
  },
  'mobile-data': {
    desc:    'Recharge your {name} line instantly with official credit and data. Stay connected without the hassle — your recharge code is delivered to your email the moment you pay.',
    desc_ar: 'اشحن خط {name} حقك فوراً برصيد وبيانات رسمية. خلّك متّصل بدون تعب — كود الشحن يوصلك على إيميلك أول ما تدفع.',
    redeem:    ['Copy the recharge code from your email.', 'Dial the recharge shortcode or open your operator app.', 'Enter the code — your balance and data are added immediately.'],
    redeem_ar: ['انسخ كود الشحن من إيميلك.', 'اطلب رمز الشحن المختصر أو افتح تطبيق مشغّلك.', 'دخّل الكود — ورصيدك وبياناتك تنضاف على طول.'],
  },
  'entertainment': {
    desc:    'Enjoy {name} with an official subscription card — movies, series and music with no ads, no interruptions. Activate in seconds and start watching tonight.',
    desc_ar: 'استمتع بـ {name} ببطاقة اشتراك رسمية — أفلام ومسلسلات وموسيقى بدون إعلانات ولا تقطيع. فعّلها في ثواني وابدأ تتفرّج من الليلة.',
    redeem:    ['Copy the code from your instant email.', 'Open the app or website and go to “Redeem / Gift card”.', 'Paste the code to activate your subscription right away.'],
    redeem_ar: ['انسخ الكود من الإيميل الفوري.', 'افتح التطبيق أو الموقع وروح لـ «استبدال / بطاقة هدية».', 'الصق الكود عشان يفعّل اشتراكك على طول.'],
  },
  'shopping': {
    desc:    'Shop more for less with an official {name} gift card. Use it on anything in store or online — the code is delivered to your email instantly, ready to spend.',
    desc_ar: 'تسوّق أكثر بأقل ببطاقة {name} الرسمية. استخدمها على أي شي في المتجر أو أونلاين — الكود يوصلك على إيميلك فوراً وجاهز للصرف.',
    redeem:    ['Copy the gift-card code from your email.', 'At checkout, choose “Gift card / Voucher”.', 'Paste the code — the value is applied to your order instantly.'],
    redeem_ar: ['انسخ كود بطاقة الهدية من إيميلك.', 'عند الدفع، اختر «بطاقة هدية / قسيمة».', 'الصق الكود — والمبلغ ينطبق على طلبك فوراً.'],
  },
  'app-stores': {
    desc:    'Load your {name} account with official credit for apps, games, music and in-app purchases. Region-matched cards, delivered digitally in seconds.',
    desc_ar: 'اشحن حساب {name} حقك برصيد رسمي للتطبيقات والألعاب والموسيقى والمشتريات داخل التطبيقات. بطاقات مطابقة للمنطقة، توصلك رقمياً في ثواني.',
    redeem:    ['Copy the code from your confirmation email.', 'Open the store account settings and tap “Redeem”.', 'Paste the code — credit is added to your balance instantly.'],
    redeem_ar: ['انسخ الكود من إيميل التأكيد.', 'افتح إعدادات حساب المتجر ودوس «استبدال».', 'الصق الكود — والرصيد يضاف لحسابك فوراً.'],
  },
  'e-services': {
    desc:    'Top up your {name} wallet and pay, split, or order with ease. Official digital credit delivered to your email the second your payment clears.',
    desc_ar: 'اشحن محفظة {name} حقك وادفع، قسّط، أو اطلب بكل سهولة. رصيد رقمي رسمي يوصلك على إيميلك لحظة ما يكمل دفعك.',
    redeem:    ['Copy the code from your email.', 'Open the app and go to wallet / add balance.', 'Enter the code — your wallet is topped up right away.'],
    redeem_ar: ['انسخ الكود من إيميلك.', 'افتح التطبيق وروح للمحفظة / إضافة رصيد.', 'دخّل الكود — ومحفظتك تنشحن على طول.'],
  },
  'delivery': {
    desc:    'Order your favorite food for less with a {name} voucher. Add it to your wallet and watch the total drop — delivered to your email instantly.',
    desc_ar: 'اطلب أكلك المفضّل بأقل بقسيمة {name}. أضفها لمحفظتك وشوف المجموع ينزل — توصلك على إيميلك فوراً.',
    redeem:    ['Copy the voucher code from your email.', 'Open the app and go to wallet / promo code.', 'Enter the code — the credit applies at checkout automatically.'],
    redeem_ar: ['انسخ كود القسيمة من إيميلك.', 'افتح التطبيق وروح للمحفظة / كود الخصم.', 'دخّل الكود — والرصيد ينطبق عند الدفع تلقائياً.'],
  },
  'voicechat-apps': {
    desc:    'Recharge your {name} coins and keep the room alive — send gifts, level up, and stand out. Official top-up delivered to your email in seconds.',
    desc_ar: 'اشحن عملات {name} حقك وخلّ الروم حيّ — أرسل هدايا، اطلع مستويات، وميّز نفسك. شحن رسمي يوصلك على إيميلك في ثواني.',
    redeem:    ['Copy the code from your instant email.', 'Open the app and go to the recharge / top-up page.', 'Enter your ID and the code — coins are added immediately.'],
    redeem_ar: ['انسخ الكود من الإيميل الفوري.', 'افتح التطبيق وروح لصفحة الشحن / التعبئة.', 'دخّل آيديك والكود — والعملات تنضاف فوراً.'],
  },
  'voicechat-games': {
    desc:    'Top up {name} and power up your game — buy coins, unlock features, and play without limits. Official credit delivered to your email instantly.',
    desc_ar: 'اشحن {name} وقوّي لعبتك — اشترِ عملات، افتح مزايا، والعب بدون حدود. رصيد رسمي يوصلك على إيميلك فوراً.',
    redeem:    ['Copy the code from your email.', 'Open the game and go to the top-up section.', 'Enter your game ID, paste the code, and your coins arrive instantly.'],
    redeem_ar: ['انسخ الكود من إيميلك.', 'افتح اللعبة وروح لقسم الشحن.', 'دخّل آيدي اللعبة، الصق الكود، وعملاتك توصل فوراً.'],
  },
};
const PC_CAT_COPY_FALLBACK = {
  desc:    'Get {name} delivered digitally in seconds — official, secure, and at a great price. Pay safely and your code arrives in your email instantly, ready to use.',
  desc_ar: 'احصل على {name} رقمياً في ثواني — رسمي، آمن، وبسعر ممتاز. ادفع بأمان وكودك يوصلك على إيميلك فوراً وجاهز للاستخدام.',
  redeem:    ['Copy the code from your confirmation email.', 'Open the app or store and find “Redeem code”.', 'Paste the code — your balance is added instantly.'],
  redeem_ar: ['انسخ الكود من إيميل التأكيد.', 'افتح التطبيق أو المتجر ودوّر «استبدال رمز».', 'الصق الكود — ورصيدك يضاف فوراً.'],
};
function pcProductDesc(p, lang) {
  const c = PC_CAT_COPY[p.cat] || PC_CAT_COPY_FALLBACK;
  const name = lang === 'ar' ? p.name_ar : p.name;
  const tpl = lang === 'ar' ? c.desc_ar : c.desc;
  return tpl.replace('{name}', name);
}
function pcRedeemSteps(p, lang) {
  const c = PC_CAT_COPY[p.cat] || PC_CAT_COPY_FALLBACK;
  return lang === 'ar' ? c.redeem_ar : c.redeem;
}
Object.assign(window, { PC_CAT_COPY, pcProductDesc, pcRedeemSteps });
