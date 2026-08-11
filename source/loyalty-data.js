// Purple Cards — Loyalty system data: XP progression + Purple Points reward currency.
//
// TWO SEPARATE BALANCES — never merge them in UI:
//   XP  → progression only. Raises level & tier. Cannot be spent, never expires,
//         never reduced by redeeming. Reversed only on refund/cancellation.
//   PP  → reward currency. 200 PP = 1 SAR. Spent in the rewards store.
//
// One-liner users must always understand:
//   EN "XP raises your level. Purple Points unlock rewards."
//   AR "نقاط XP ترفع مستواك، ونقاط بيربل تستبدلها بمكافآت."

// ---------- EARN RATES ----------
const PC_XP_RATE   = 1; // XP per 1 eligible SAR — flat, same for every tier
const PC_EARN_RATE = 1; // PP per 1 eligible SAR — flat, same for every tier. Redemption catalogue is priced at 200 PP = 1 SAR, so effective cashback is 0.5% across the board.
// Every level-up grants Purple Points, scaling with the level reached: 100 PP at
// Level 1 rising to 1,000 PP at Level 25 (linear, rounded to the nearest 25 so the
// numbers stay legible). Later levels take far more XP, so a flat reward would feel
// progressively worse — scaling keeps each level-up worth the climb.
// Lifetime total across all 25 levels ≈ 13,900 PP (≈ 69.5 SAR at 200 PP = 1 SAR) against
// the ~300,000 SAR of spend needed to reach Level 25.
const PC_LEVEL_REWARD     = 100;  // Level 1 — the floor
const PC_LEVEL_REWARD_MAX = 1000; // Level 25 — the ceiling
function pcLevelReward(globalLevel){
  const maxLvl = PC_TIERS.length * 5;
  const lvl    = Math.min(maxLvl, Math.max(1, globalLevel || 1));
  const span   = (PC_LEVEL_REWARD_MAX - PC_LEVEL_REWARD) / (maxLvl - 1);
  return Math.round((PC_LEVEL_REWARD + (lvl - 1) * span) / 25) * 25;
}

// ---------- TIERS ----------
// Thresholds are LIFETIME XP. Tiers are permanent — never downgrade.
const PC_TIERS = [
  {
    id: 'bronze', name: 'Bronze', name_ar: 'برونز', icon: 'shield',
    min: 0, max: 4999, mult: 1.0, levels: '1–5',
    grad: 'linear-gradient(150deg,#C8895B,#8A5A33)', ring: '#C8895B', soft: 'rgba(200,137,91,.16)',
    perks: [
      { en: 'Earn 1 Purple Point per SAR — the same rate at every tier', ar: 'اكسب نقطة بيربل كاملة على كل ريال — نفس المعدل في كل مرتبة' },
      { en: 'Access to the rewards store', ar: 'دخول متجر المكافآت' },
      { en: 'Birthday bonus points', ar: 'نقاط مضاعفة في عيد ميلادك' },
    ],
  },
  {
    id: 'silver', name: 'Silver', name_ar: 'فضي', icon: 'medal',
    min: 5000, max: 19999, mult: 1.0, levels: '6–10',
    grad: 'linear-gradient(150deg,#C5CCD8,#8C95A6)', ring: '#B6BECC', soft: 'rgba(182,190,204,.18)',
    perks: [
      { en: 'Members-only special offers', ar: 'عروض خاصة للأعضاء' },
      { en: 'Early sale notifications', ar: 'تنبيهات العروض مبكراً' },
    ],
  },
  {
    id: 'gold', name: 'Gold', name_ar: 'ذهبي', icon: 'crown',
    min: 20000, max: 59999, mult: 1.0, levels: '11–15',
    grad: 'linear-gradient(150deg,#FFD66B,#E8920E)', ring: '#F5B72E', soft: 'rgba(245,165,36,.18)',
    perks: [
      { en: 'Priority customer support', ar: 'دعم بأولوية' },
      { en: 'Exclusive Gold-only deals', ar: 'عروض ذهبية حصرية' },
      { en: 'Free monthly mystery drop', ar: 'هدية غامضة مجانية كل شهر' },
    ],
  },
  {
    id: 'platinum', name: 'Platinum', name_ar: 'بلاتيني', icon: 'gem',
    min: 60000, max: 149999, mult: 1.0, levels: '16–20',
    grad: 'linear-gradient(150deg,#CFE2F7,#5B87C4)', ring: '#5B87C4', soft: 'rgba(91,135,196,.22)',
    perks: [
      { en: 'Early access to new drops', ar: 'وصول مبكر للعروض الجديدة' },
      { en: 'Priority support + dedicated line', ar: 'دعم أولوية وخط خاص' },
      { en: 'Exclusive Platinum deals', ar: 'عروض بلاتينية حصرية' },
    ],
  },
  {
    id: 'vip', name: 'VIP', name_ar: 'نخبة', icon: 'sparkles',
    min: 150000, max: Infinity, mult: 1.0, levels: '21–25',
    grad: 'linear-gradient(150deg,#BD66FF,#7518D6 55%,#9C175F)', ring: '#A766F6', soft: 'rgba(167,102,246,.22)',
    perks: [
      { en: 'VIP-only exclusive drops & early access', ar: 'عروض حصرية للنخبة ووصول مبكر' },
      { en: 'Dedicated 24/7 support line', ar: 'خط دعم خاص على مدار الساعة' },
      { en: 'Personal account manager', ar: 'مدير حساب شخصي' },
    ],
  },
];

// ---------- MEMBER ----------
// MIGRATION NOTE: legacy members stored `lifetime` as accumulated PP. XP is
// re-based from their eligible historical spend (lifetimePP ÷ base rate ÷ tier
// mult), so nobody loses a tier — this member stays Gold. `lifetime` is kept as
// a synced alias so older surfaces keep working.
const PC_MEMBER = {
  name: 'Faisal', name_ar: 'فيصل',
  tierId: 'gold',
  xp: 49600,          // lifetime XP — progression only
  balance: 2450,      // spendable Purple Points
  pendingXp: 0,       // XP from paid-but-not-completed orders
  pendingPp: 0,
  lifetime: 49600,    // legacy alias of xp
  thisMonth: 1280,
  redeemed: 12500,
  streakMonths: 6,
  referrals: 4,
  referralConfirmed: 4,
  referralPending: 1,
  referralEarned: 2000,   // PP from referrals
  referralXp: 1000,       // XP from referrals
  refCode: 'FAISAL-PC',
  lastPurchase: '2026-05-04', // drives the 12-month inactivity expiry rule (PP only)
};

// Purple Points expiry: 12 months after last purchase; warn when ≤60 days remain.
// XP NEVER expires.
function pcExpiryInfo(member){
  if (!member.lastPurchase) return { expires: null, daysLeft: Infinity, warn: false };
  const exp = new Date(member.lastPurchase);
  exp.setMonth(exp.getMonth() + 12);
  const daysLeft = Math.ceil((exp - Date.now()) / 86400000);
  return { expires: exp, daysLeft, warn: daysLeft <= 60 && daysLeft > 0 };
}

// ---------- STREAK milestones (one-time XP + PP for consecutive purchase months) ----------
// Streaks never multiply earn rates, and breaking one never removes XP, level or tier.
const PC_STREAKS = [
  { months: 1,  bonus: 100,  xp: 100  },
  { months: 3,  bonus: 300,  xp: 300  },
  { months: 6,  bonus: 750,  xp: 750  },
  { months: 12, bonus: 2000, xp: 2500 },
];

// ---------- ACHIEVEMENTS ----------
// `reward` = Purple Points, `xp` = XP. Both are configurable per achievement.
const PC_ACHIEVEMENTS = [
  { id:'first',   icon:'rocket',        reward:100,  xp:250,  cur:1, target:1,     done:true,
    name:'First Purchase',   name_ar:'أول عملية شراء',   desc:'Make your very first order',        desc_ar:'سوِّ أول طلب لك' },
  { id:'mobile',  icon:'smartphone',    reward:500,  xp:500,  cur:10, target:10,   done:true,
    name:'Mobile Shopper',   name_ar:'متسوّق الجوال',     desc:'Complete 10 purchases on mobile',   desc_ar:'كمّل 10 مشتريات من الجوال' },
  { id:'loyal',   icon:'heart-handshake',reward:500, xp:750,  cur:8,  target:10,   done:false,
    name:'Loyal Customer',   name_ar:'عميل وفيّ',         desc:'Place 10 orders',                    desc_ar:'سوِّ 10 طلبات' },
  { id:'explorer',icon:'compass',       reward:400,  xp:600,  cur:5,  target:8,    done:false,
    name:'Gaming Explorer',  name_ar:'مستكشف الألعاب',    desc:'Buy from 8 different brands',       desc_ar:'اشترِ من 8 علامات مختلفة' },
  { id:'weekend', icon:'calendar-heart',reward:750,  xp:500,  cur:6,  target:10,   done:false,
    name:'Weekend Warrior',  name_ar:'محارب الويكند',     desc:'Buy on weekends 10 times',          desc_ar:'اشترِ في الويكند 10 مرات' },
  { id:'spender', icon:'banknote',      reward:2000, xp:3000, cur:49600, target:75000, done:false, money:true,
    name:'Big Spender',      name_ar:'صرّاف كبير',        desc:'Spend 75,000 SAR lifetime',         desc_ar:'اصرف 75,000 ريال على العمر' },
  { id:'streak',  icon:'flame',         reward:1000, xp:1500, cur:6,  target:12,   done:false,
    name:'Streak Master',    name_ar:'ملك الستريك',       desc:'12 months of buying in a row',      desc_ar:'12 شهر شراء على التوالي' },
  { id:'referrer',icon:'users',         reward:1500, xp:1250, cur:4,  target:5,    done:false,
    name:'Squad Builder',    name_ar:'باني الفريق',       desc:'Refer 5 friends who buy',           desc_ar:'ادعُ 5 أصدقاء يشترون' },
  { id:'reviewer',icon:'star',          reward:300,  xp:450,  cur:12, target:15,   done:false,
    name:'Voice of Players', name_ar:'صوت اللاعبين',      desc:'Leave 15 product reviews',          desc_ar:'اكتب 15 تقييم' },
];

// ---------- SEASONAL QUESTS (optional, rotating — never pressure the user) ----------
const PC_QUESTS = [
  { id:'q-brands', icon:'compass', xp:600, pp:300, cur:2, target:3, unit:'brands',
    name:'Brand Hopper',   name_ar:'جولة العلامات',
    desc:'Buy from 3 different brands this season', desc_ar:'اشترِ من 3 علامات مختلفة هذا الموسم',
    ends:'2026-09-30' },
  { id:'q-gaming', icon:'gamepad-2', xp:500, pp:250, cur:1, target:3, unit:'orders',
    name:'Season Player',  name_ar:'لاعب الموسم',
    desc:'Complete 3 gaming-card orders', desc_ar:'كمّل 3 طلبات بطاقات ألعاب',
    ends:'2026-09-30' },
  { id:'q-friend', icon:'user-plus', xp:400, pp:200, cur:0, target:1, unit:'friends',
    name:'Bring a Friend', name_ar:'ادعُ صديق',
    desc:'Refer one friend who completes an order', desc_ar:'ادعُ صديق يكمّل طلب',
    ends:'2026-09-30' },
];

// ---------- REWARDS STORE (Purple Points only — XP is never spendable) ----------
const PC_REWARDS = [
  { id:'v5',   type:'voucher', cost:1000,  value:5,   icon:'ticket',        name:'5 SAR Voucher',   name_ar:'قسيمة 5 ريال' },
  { id:'v10',  type:'voucher', cost:2000,  value:10,  icon:'ticket',        name:'10 SAR Voucher',  name_ar:'قسيمة 10 ريال', hot:true },
  { id:'v50',  type:'voucher', cost:10000, value:50,  icon:'tickets',       name:'50 SAR Voucher',  name_ar:'قسيمة 50 ريال' },
  { id:'v100', type:'voucher', cost:20000, value:100, icon:'tickets',       name:'100 SAR Voucher', name_ar:'قسيمة 100 ريال' },
  { id:'pubg',    type:'gift', cost:10000, value:50, icon:'gamepad-2', grad:'linear-gradient(135deg,#A738F9,#6C12DC)',
    name:'PUBG 50 SAR Card', name_ar:'بطاقة ببجي 50 ريال' },
  { id:'netflix', type:'gift', cost:12000, value:60, icon:'tv', grad:'linear-gradient(135deg,#F2469D,#9C175F)',
    name:'Netflix 60 SAR', name_ar:'نتفلكس 60 ريال' },
  { id:'spotify', type:'gift', cost:8000,  value:40, icon:'music', grad:'linear-gradient(135deg,#9529F4,#6C12DC)',
    name:'Spotify 40 SAR', name_ar:'سبوتيفاي 40 ريال' },
  { id:'mystery', type:'limited', cost:3000, icon:'gift', grad:'linear-gradient(135deg,#16C5D9,#0B6E7C)', limited:true,
    name:'Mystery Drop', name_ar:'صندوق غامض', desc:'Random bonus — guaranteed value of 15 SAR or more', desc_ar:'مفاجأة — قيمة مضمونة 15 ريال أو أكثر' },
];

// ---------- DAILY MISSIONS (optional — every one shows both rewards) ----------
const PC_DAILY_MISSIONS = [
  { id: 'dm1', icon: 'shopping-bag', xp: 50, pp: 25,
    en: 'Make any purchase today',          ar: 'سوِّ أي عملية شراء اليوم',
    desc_en: 'Any gift card counts',        desc_ar: 'أي بطاقة تُحتسب' },
  { id: 'dm2', icon: 'gamepad-2',    xp: 75, pp: 30,
    en: 'Buy a PlayStation or Xbox card',  ar: 'اشترِ بطاقة PlayStation أو Xbox',
    desc_en: 'Gaming cards only',          desc_ar: 'بطاقات الألعاب فقط' },
  { id: 'dm3', icon: 'zap',          xp: 100, pp: 50,
    en: 'Spend SAR 50 or more',            ar: 'اصرف 50 ريال أو أكثر',
    desc_en: 'Single order',               desc_ar: 'في طلب واحد' },
];

// ---------- LOYALTY HISTORY (every balance change, XP and PP, with status) ----------
// status: confirmed | pending | reversed | redeemed | expired
const PC_LOY_HISTORY = [
  { id:'h1', icon:'shopping-bag', kind:'order',  status:'confirmed', xp:45,  pp:34,
    ref:'#10492', en:'PlayStation order',      ar:'طلب PlayStation',       ago_en:'2h ago',    ago_ar:'قبل ساعتين' },
  { id:'h2', icon:'calendar-check', kind:'mission', status:'confirmed', xp:50, pp:25,
    ref:null,     en:'Daily purchase mission', ar:'مهمة الشراء اليومية',   ago_en:'2h ago',    ago_ar:'قبل ساعتين' },
  { id:'h3', icon:'clock', kind:'order', status:'pending', xp:80, pp:60,
    ref:'#10496', en:'Steam order — processing', ar:'طلب Steam — قيد المعالجة', ago_en:'5h ago', ago_ar:'قبل 5 ساعات' },
  { id:'h4', icon:'gift', kind:'reward', status:'redeemed', xp:0, pp:-1000,
    ref:null,     en:'Redeemed 10 SAR voucher', ar:'استبدلت قسيمة 10 ريال', ago_en:'Yesterday', ago_ar:'أمس' },
  { id:'h5', icon:'flame', kind:'streak', status:'confirmed', xp:750, pp:750,
    ref:null,     en:'6-month streak milestone', ar:'ستريك 6 أشهر',         ago_en:'2d ago',    ago_ar:'قبل يومين' },
  { id:'h6', icon:'undo-2', kind:'refund', status:'reversed', xp:-20, pp:-15,
    ref:'#10488', en:'Partial refund',         ar:'استرجاع جزئي',           ago_en:'4d ago',    ago_ar:'قبل 4 أيام' },
  { id:'h7', icon:'user-plus', kind:'referral', status:'confirmed', xp:250, pp:500,
    ref:null,     en:'Friend completed an order', ar:'صديقك كمّل طلبه',     ago_en:'1w ago',    ago_ar:'قبل أسبوع' },
];

// Legacy alias — older surfaces read PC_PP_FEED for the compact activity list.
const PC_PP_FEED = PC_LOY_HISTORY;

// ---------- HELPERS ----------
function pcTierById(id){ return PC_TIERS.find(t => t.id === id) || PC_TIERS[0]; }
function pcTierByPoints(xp){ // kept name for compat — argument is lifetime XP
  return PC_TIERS.slice().reverse().find(t => xp >= t.min) || PC_TIERS[0];
}
function pcXp(member){ return member.xp != null ? member.xp : (member.lifetime || 0); }
function pcNextTier(tier){
  const i = PC_TIERS.findIndex(t => t.id === tier.id);
  return i >= 0 && i < PC_TIERS.length - 1 ? PC_TIERS[i + 1] : null;
}
function pcTierProgress(member){
  const tier = pcTierById(member.tierId);
  const next = pcNextTier(tier);
  const xp   = pcXp(member);
  if (!next) return { pct: 1, toNext: 0, tier, next: null };
  const span = next.min - tier.min;
  const into = Math.max(0, xp - tier.min);
  return { pct: Math.min(1, into / span), toNext: Math.max(0, next.min - xp), tier, next };
}
function pcActiveMult(member) {
  // Multipliers apply to Purple Points ONLY — XP is always flat 1 per SAR.
  const tier = pcTierById(member.tierId);
  return { tier: tier.mult, total: tier.mult };
}

// What an order of `sar` riyals earns, for previews on PDP / cart / checkout.
function pcEarnPreview(sar, member){
  const tier = pcTierById((member || PC_MEMBER).tierId);
  return {
    xp: Math.round(sar * PC_XP_RATE),
    pp: Math.round(sar * PC_EARN_RATE),
    mult: tier.mult,
  };
}
// Guest preview — Bronze rate, no tier bonus.
function pcGuestEarnPreview(sar){
  return { xp: Math.round(sar * PC_XP_RATE), pp: Math.round(sar * PC_EARN_RATE) };
}

// ---------- LEVELS ----------
// 5 micro-levels per tier → 25 global levels, all driven by lifetime XP.
const PC_LEVELS_PER_TIER = 5;
const PC_VIP_LEVEL_SPAN = 30000; // nominal XP span per VIP level (levels 21–25)

// `member.tierId` is only a cache; deriving the tier from XP here makes this
// function total — a stale tierId can never produce a wrong level.
function pcLevelInfo(member){
  const xp      = pcXp(member);
  const tier    = pcTierByPoints(xp);
  const next    = pcNextTier(tier);
  const tierIdx = PC_TIERS.findIndex(t => t.id === tier.id);
  const tierMin = tier.min;
  const tierMax = next ? next.min : tierMin + PC_VIP_LEVEL_SPAN * PC_LEVELS_PER_TIER;
  const step    = (tierMax - tierMin) / PC_LEVELS_PER_TIER;
  const into    = Math.max(0, xp - tierMin);
  const levelInTier = Math.min(PC_LEVELS_PER_TIER, Math.floor(into / step) + 1);
  const levelStart  = tierMin + (levelInTier - 1) * step;
  const levelEnd    = tierMin + levelInTier * step;
  const pct     = Math.min(1, Math.max(0, (xp - levelStart) / (levelEnd - levelStart)));
  const toNext  = Math.max(0, Math.ceil(levelEnd - xp));
  const globalLevel = tierIdx * PC_LEVELS_PER_TIER + levelInTier;
  const maxGlobalLevel = PC_TIERS.length * PC_LEVELS_PER_TIER;
  const maxed = globalLevel >= maxGlobalLevel;
  const nextIsTierUp = levelInTier === PC_LEVELS_PER_TIER && !!next;
  return { xp, tier, next, tierIdx, levelInTier, levelsPerTier: PC_LEVELS_PER_TIER,
    globalLevel, maxGlobalLevel, maxed, pct, toNext, levelStart, levelEnd, step, nextIsTierUp };
}
// Alias with a name that says what it measures.
const pcXpInfo = pcLevelInfo;

// Single source of truth: tier is DERIVED from lifetime XP (never stored independently).
PC_MEMBER.tierId = pcTierByPoints(pcXp(PC_MEMBER)).id;

// A zeroed clone for signed-out visitors. Single definition so the mount seed and
// the sign-in re-seed can never drift apart.
function pcGuestMember(){
  return { ...PC_MEMBER, name: 'Guest', name_ar: 'زائر', balance: 0, xp: 0, lifetime: 0,
    pendingXp: 0, pendingPp: 0, thisMonth: 0, redeemed: 0, tierId: pcTierByPoints(0).id,
    streakMonths: 0, referrals: 0, referralConfirmed: 0, referralPending: 0,
    referralEarned: 0, referralXp: 0 };
}

Object.assign(window, {
  PC_TIERS, PC_MEMBER, PC_STREAKS, PC_ACHIEVEMENTS, PC_QUESTS, PC_REWARDS,
  PC_EARN_RATE, PC_XP_RATE, PC_LEVEL_REWARD, PC_LEVEL_REWARD_MAX, pcLevelReward, PC_DAILY_MISSIONS, PC_PP_FEED, PC_LOY_HISTORY, PC_LEVELS_PER_TIER, PC_VIP_LEVEL_SPAN,
  pcTierById, pcTierByPoints, pcNextTier, pcTierProgress, pcActiveMult,
  pcLevelInfo, pcXpInfo, pcXp, pcExpiryInfo, pcEarnPreview, pcGuestEarnPreview, pcGuestMember,
});
