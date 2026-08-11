// Purple Cards — Tier Village: premium mobile-game "world map" for loyalty tiers.
// Each tier is a stylized geometric dwelling that upgrades (tent → cabin → villa →
// crystal spire → floating sky-castle). A mascot avatar walks the ground to your
// current tier, and every tier unlocks its own collectible avatar.
// Third loyalty option — lives alongside Journey + Track, replaces nothing.
const { useState: useTV, useEffect: useTVE, useRef: useTVR } = React;

/* Scene coordinate space: 1100 × 500 → % positioning stays true to aspect-ratio */
const TV_PLOTS = [
  { id: 'bronze',   x: 132, g: 392 },
  { id: 'silver',   x: 352, g: 352 },
  { id: 'gold',     x: 566, g: 374 },
  { id: 'platinum', x: 782, g: 300 },
  { id: 'vip',      x: 980, g: 208 },
];
const tvL = x => (x / 1100 * 100) + '%';
const tvB = g => ((500 - g) / 500 * 100) + '%';

/* ---- collectible mascot themes + names ---- */
const TV_MASCOT = {
  bronze:   { body:'#C8895B', dark:'#8A5A33', light:'#E7B989', glow:'#FFD9A8' },
  silver:   { body:'#AEB7C6', dark:'#7C8698', light:'#E9EEF5', glow:'#DCE7F5' },
  gold:     { body:'#F5C24E', dark:'#C6892A', light:'#FFE6A6', glow:'#FFF3CC' },
  platinum: { body:'#B7CEE2', dark:'#7C9BB8', light:'#EAF3FB', glow:'#DFF6FF' },
  vip:      { body:'#8A46D6', dark:'#4A1E86', light:'#C79BF5', glow:'#EBD2FF' },
};
const TV_MASCOT_NAME = {
  bronze:   { en:'Scout',    ar:'كشّاف' },
  silver:   { en:'Aviator',  ar:'الطيّار' },
  gold:     { en:'Champion', ar:'البطل' },
  platinum: { en:'Glacier',  ar:'الجليدي' },
  vip:      { en:'Nova',     ar:'نوفا' },
};
const TV_DWELL = {
  bronze:   { en:"Explorer's Tent", ar:'خيمة المستكشف' },
  silver:   { en:'Stone Cabin',     ar:'الكوخ الحجري' },
  gold:     { en:'Golden Villa',    ar:'الفيلا الذهبية' },
  platinum: { en:'Crystal Spire',   ar:'برج الكريستال' },
  vip:      { en:'Sky Castle',      ar:'قلعة السماء' },
};

/* small filled star */
function TvStar({ on }) {
  return (
    <svg className={'tv-strow-star' + (on ? ' on' : '')} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 18.9 5.9 22l1.2-6.5L2.3 9.4l6.6-.9z"/>
    </svg>
  );
}

/* inline Lucide-style icons — avoids lucide.createIcons() DOM mutation that breaks React reconciliation */
function TvIcon({ name, size = 14 }) {
  const p = {
    check: <polyline points="20 6 9 17 4 12"/>,
    lock: <g><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></g>,
    x: <g><path d="M18 6 6 18"/><path d="m6 6 12 12"/></g>,
    'check-circle': <g><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></g>,
    hand: <path d="M18 11V6a2 2 0 0 0-4 0v5m0-2V4a2 2 0 0 0-4 0v9m0-7v6m0 0v3a6 6 0 0 0 6 6h1a6 6 0 0 0 6-6v-2a2 2 0 0 0-2-2h-1"/>,
  }[name];
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p}</svg>;
}
function TvMascot({ tier, uid, walking }) {
  const c = TV_MASCOT[tier];
  const acc = {
    bronze: (
      <g>
        <rect x="19" y="18" width="34" height="6" rx="3" fill="#5A3A22"/>
        <circle cx="27" cy="19" r="6" fill="#7A5233" stroke={c.glow} strokeWidth="1.6"/>
        <circle cx="45" cy="19" r="6" fill="#7A5233" stroke={c.glow} strokeWidth="1.6"/>
      </g>
    ),
    silver: (
      <g>
        <path d="M17 30 A19 19 0 0 1 55 30" stroke="#4A5364" strokeWidth="4.5" fill="none" strokeLinecap="round"/>
        <rect x="11" y="29" width="9" height="17" rx="4.5" fill="#3E4655"/>
        <rect x="52" y="29" width="9" height="17" rx="4.5" fill="#3E4655"/>
      </g>
    ),
    gold: (
      <g>
        <path d="M21 24 L24 9 L31 18 L36 6 L41 18 L48 9 L51 24 Z" fill="#F5C24E" stroke="#B87A16" strokeWidth="1.2" strokeLinejoin="round"/>
        <circle cx="36" cy="12" r="2.4" fill="#FFF3CC"/>
        <circle cx="25" cy="20" r="1.6" fill="#FFF3CC"/>
        <circle cx="47" cy="20" r="1.6" fill="#FFF3CC"/>
      </g>
    ),
    platinum: (
      <g>
        <ellipse cx="36" cy="13" rx="19" ry="5.5" fill="none" stroke="#BFE3F5" strokeWidth="2.6" opacity=".85"/>
        <path d="M36 4 L41 15 L36 21 L31 15 Z" fill="#E4F3FC" stroke="#9BC4DE" strokeWidth="1"/>
      </g>
    ),
    vip: (
      <g>
        <circle cx="36" cy="20" r="24" fill={c.glow} opacity=".18"/>
        <path d="M19 24 L23 6 L31 17 L36 3 L41 17 L49 6 L53 24 Z" fill={'url(#' + uid + '-vc)'} stroke="#BD66FF" strokeWidth="1.2" strokeLinejoin="round"/>
        <circle cx="36" cy="10" r="2.6" fill="#fff"/>
        <path d="M15 14 l1.4 3 3 1.4 -3 1.4 -1.4 3 -1.4-3 -3-1.4 3-1.4 z" fill="#E9CCFF"/>
        <path d="M58 30 l1 2.2 2.2 1 -2.2 1 -1 2.2 -1-2.2 -2.2-1 2.2-1 z" fill="#16C5D9"/>
      </g>
    ),
  }[tier];

  return (
    <svg className={'tv-mascot' + (walking ? ' walking' : '')} width="64" height="78" viewBox="0 0 72 86" fill="none">
      <defs>
        <linearGradient id={uid + '-b'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.light}/>
          <stop offset="1" stopColor={c.body}/>
        </linearGradient>
        <linearGradient id={uid + '-vc'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C79BF5"/>
          <stop offset="1" stopColor="#7518D6"/>
        </linearGradient>
      </defs>
      {/* legs */}
      <g className="tv-m-leg-l"><rect x="25" y="58" width="8" height="21" rx="4" fill={c.dark}/></g>
      <g className="tv-m-leg-r"><rect x="39" y="58" width="8" height="21" rx="4" fill={c.dark}/></g>
      {/* arms */}
      <g className="tv-m-arm-l"><rect x="7" y="33" width="8" height="23" rx="4" fill={c.dark}/></g>
      <g className="tv-m-arm-r"><rect x="57" y="33" width="8" height="23" rx="4" fill={c.dark}/></g>
      {/* body */}
      <rect x="13" y="21" width="46" height="47" rx="21" fill={'url(#' + uid + '-b)'} stroke={c.dark} strokeOpacity=".35"/>
      <ellipse cx="36" cy="49" rx="14" ry="13" fill={c.light} opacity=".38"/>
      {/* visor + eyes */}
      <rect x="20" y="30" width="32" height="19" rx="9.5" fill="#20142F"/>
      <circle cx="30" cy="40" r="3.6" fill={c.glow}/>
      <circle cx="42" cy="40" r="3.6" fill={c.glow}/>
      <circle cx="28.8" cy="38.8" r="1.2" fill="#fff"/>
      <circle cx="40.8" cy="38.8" r="1.2" fill="#fff"/>
      {/* chest gem */}
      <path d="M36 52 l4.5 4.5 -4.5 4.5 -4.5-4.5 z" fill={c.glow} opacity=".92"/>
      {acc}
    </svg>
  );
}

/* ============================================================
   DWELLINGS — flat geometric art, base sits on the ground
   ============================================================ */
function TvHouse({ id }) {
  if (id === 'bronze') return (
    <svg className="tv-house-svg" width="118" height="98" viewBox="0 0 120 100">
      <defs>
        <linearGradient id="tvh-bz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#DBA06C"/><stop offset="1" stopColor="#B4753F"/></linearGradient>
      </defs>
      <line x1="60" y1="14" x2="60" y2="2" stroke="#6B4A2F" strokeWidth="2.4" strokeLinecap="round"/>
      <path d="M60 3 L75 7 L60 12 Z" fill="#BD66FF"/>
      <circle cx="60" cy="2" r="2.4" fill="#FFD9A8"/>
      <path d="M60 14 L108 92 L12 92 Z" fill="url(#tvh-bz)"/>
      <path d="M60 14 L108 92 L60 92 Z" fill="#9C6438" opacity=".85"/>
      <path d="M60 46 L46 92 L74 92 Z" fill="#33200F"/>
      <path d="M60 46 L74 92 L67 92 L60 58 Z" fill="#5A3A22"/>
      <path d="M60 14 L46 92 M60 14 L74 92" stroke="#7C4F2C" strokeWidth="1.4" opacity=".5"/>
    </svg>
  );

  if (id === 'silver') return (
    <svg className="tv-house-svg" width="128" height="112" viewBox="0 0 130 114">
      <defs>
        <linearGradient id="tvh-sv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#DDE3EC"/><stop offset="1" stopColor="#A2ABBB"/></linearGradient>
        <linearGradient id="tvh-svr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9AA3B4"/><stop offset="1" stopColor="#6E7788"/></linearGradient>
      </defs>
      <rect x="86" y="30" width="11" height="22" rx="2" fill="#6E7788"/>
      <rect x="84" y="28" width="15" height="6" rx="2" fill="#828B9B"/>
      <rect x="27" y="52" width="76" height="54" rx="3" fill="url(#tvh-sv)"/>
      <path d="M18 54 L65 20 L112 54 Z" fill="url(#tvh-svr)"/>
      <path d="M65 20 L112 54 L65 54 Z" fill="#5F6879" opacity=".6"/>
      <rect x="55" y="74" width="20" height="32" rx="2" fill="#4C5566"/>
      <circle cx="70" cy="90" r="1.6" fill="#DDE3EC"/>
      <rect x="34" y="62" width="16" height="16" rx="2" fill="#FFD98A"/>
      <path d="M42 62 L42 78 M34 70 L50 70" stroke="#B4753F" strokeWidth="1.4"/>
      <rect x="82" y="62" width="15" height="16" rx="2" fill="#FFD98A"/>
    </svg>
  );

  if (id === 'gold') return (
    <svg className="tv-house-svg" width="164" height="122" viewBox="0 0 166 124">
      <defs>
        <linearGradient id="tvh-gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FBE4A8"/><stop offset="1" stopColor="#EFC061"/></linearGradient>
        <linearGradient id="tvh-gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F5C24E"/><stop offset="1" stopColor="#C6892A"/></linearGradient>
      </defs>
      {/* dome + finial */}
      <line x1="83" y1="26" x2="83" y2="14" stroke="#C6892A" strokeWidth="2.2" strokeLinecap="round"/>
      <path d="M83 15 L95 19 L83 23 Z" fill="#F5C24E"/>
      <path d="M63 46 A20 18 0 0 1 103 46 Z" fill="url(#tvh-gr)"/>
      <path d="M83 26 A20 18 0 0 1 103 46 L83 46 Z" fill="#D79E36" opacity=".7"/>
      {/* body + entablature */}
      <rect x="26" y="52" width="114" height="60" rx="4" fill="url(#tvh-gd)"/>
      <rect x="20" y="46" width="126" height="12" rx="3" fill="url(#tvh-gr)"/>
      <rect x="24" y="106" width="118" height="8" rx="2" fill="#C6892A"/>
      {/* arched door */}
      <path d="M71 112 L71 88 Q83 74 95 88 L95 112 Z" fill="#6B4104"/>
      <path d="M83 112 L83 82" stroke="#4A2C02" strokeWidth="1.6"/>
      {/* lit windows */}
      <path d="M38 96 L38 78 Q46 68 54 78 L54 96 Z" fill="#FFE9A8"/>
      <path d="M112 96 L112 78 Q120 68 128 78 L128 96 Z" fill="#FFE9A8"/>
      <path d="M46 96 L46 73 M50 73 L58 73" stroke="none"/>
      {/* pennants */}
      <path d="M20 46 L20 34 L30 40 L20 43 Z" fill="#BD66FF"/>
      <path d="M146 46 L146 34 L136 40 L146 43 Z" fill="#16C5D9"/>
    </svg>
  );

  if (id === 'platinum') return (
    <svg className="tv-house-svg" width="122" height="134" viewBox="0 0 124 136">
      <defs>
        <linearGradient id="tvh-pt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F0F8FE"/><stop offset="1" stopColor="#AFC8DE"/></linearGradient>
        <linearGradient id="tvh-pt2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#CDE0EF"/><stop offset="1" stopColor="#8AA6C4"/></linearGradient>
      </defs>
      <path d="M40 118 Q30 122 44 126 L80 126 Q94 122 84 118 Z" fill="#6E88A2" opacity=".55"/>
      {/* main crystal */}
      <path d="M62 6 L90 54 L74 126 L50 126 L34 54 Z" fill="url(#tvh-pt)"/>
      <path d="M62 6 L62 126 L50 126 L34 54 Z" fill="url(#tvh-pt2)" opacity=".85"/>
      <path d="M62 6 L90 54 L74 126 L62 126 Z" fill="#7C9BB8" opacity=".55"/>
      <path d="M34 54 L90 54" stroke="#F0F8FE" strokeWidth="1.4" opacity=".7"/>
      {/* glowing tip + window slits */}
      <circle cx="62" cy="12" r="7" fill="#DFF6FF" opacity=".8"/>
      <circle cx="62" cy="12" r="3.4" fill="#fff"/>
      <rect x="57" y="72" width="10" height="26" rx="5" fill="#BFE9FA" opacity=".85"/>
      {/* floating shards */}
      <path d="M100 40 l4 8 -4 5 -4-5 z" fill="#CDE7F6" opacity=".8"/>
      <path d="M20 70 l3 6 -3 4 -3-4 z" fill="#CDE7F6" opacity=".7"/>
    </svg>
  );

  /* vip — floating sky-castle */
  return (
    <svg className="tv-house-svg" width="188" height="150" viewBox="0 0 190 152">
      <defs>
        <linearGradient id="tvh-vk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A2A78"/><stop offset="1" stopColor="#2A1548"/></linearGradient>
        <linearGradient id="tvh-vr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9A45F2"/><stop offset="1" stopColor="#6C12DC"/></linearGradient>
        <radialGradient id="tvh-vrock" cx="50%" cy="30%" r="70%"><stop offset="0" stopColor="#3A2160"/><stop offset="1" stopColor="#1C0F34"/></radialGradient>
        <radialGradient id="tvh-vglow" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#BD66FF" stopOpacity=".55"/><stop offset="1" stopColor="#BD66FF" stopOpacity="0"/></radialGradient>
      </defs>
      <ellipse cx="95" cy="96" rx="82" ry="44" fill="url(#tvh-vglow)"/>
      {/* floating rock island */}
      <path d="M44 116 Q22 108 34 100 Q64 84 98 88 Q142 84 162 104 Q176 114 148 122 Q100 140 44 116 Z" fill="url(#tvh-vrock)"/>
      <path d="M60 132 L70 150 L80 132 Z" fill="#241238" opacity=".8"/>
      <path d="M110 134 L118 148 L126 134 Z" fill="#241238" opacity=".7"/>
      {/* left tower */}
      <rect x="42" y="58" width="28" height="50" rx="2" fill="url(#tvh-vk)"/>
      <path d="M40 58 L56 34 L72 58 Z" fill="url(#tvh-vr)"/>
      <circle cx="56" cy="32" r="3.4" fill="#F5C24E"/>
      <rect x="50" y="72" width="12" height="16" rx="6" fill="#F5C24E" opacity=".9"/>
      {/* right tower */}
      <rect x="120" y="62" width="26" height="46" rx="2" fill="url(#tvh-vk)"/>
      <path d="M118 62 L133 40 L148 62 Z" fill="url(#tvh-vr)"/>
      <circle cx="133" cy="38" r="3.2" fill="#16C5D9"/>
      <rect x="127" y="76" width="11" height="15" rx="5.5" fill="#F5C24E" opacity=".9"/>
      {/* central keep */}
      <rect x="76" y="42" width="38" height="66" rx="2" fill="url(#tvh-vk)"/>
      <path d="M74 42 L74 34 L82 34 L82 40 L88 40 L88 34 L96 34 L96 40 L102 40 L102 34 L110 34 L110 34 L114 42 Z" fill="#5C12AC"/>
      <path d="M72 44 L95 20 L118 44 Z" fill="url(#tvh-vr)"/>
      <line x1="95" y1="20" x2="95" y2="8" stroke="#F5C24E" strokeWidth="2"/>
      <path d="M95 9 L110 13 L95 17 Z" fill="#BD66FF"/>
      <circle cx="95" cy="8" r="2.6" fill="#F5C24E"/>
      <path d="M95 54 L95 76 Q95 88 84 88 L84 66 Q84 54 95 54 Z M95 54 Q106 54 106 66 L106 88 Q95 88 95 76 Z" fill="#E9CCFF" opacity=".9"/>
      <rect x="88" y="94" width="14" height="14" rx="1.5" fill="#F5C24E" opacity=".85"/>
      {/* sparkles */}
      <path d="M30 70 l1.6 3.6 3.6 1.6 -3.6 1.6 -1.6 3.6 -1.6-3.6 -3.6-1.6 3.6-1.6 z" fill="#E9CCFF"/>
      <path d="M164 78 l1.3 3 3 1.3 -3 1.3 -1.3 3 -1.3-3 -3-1.3 3-1.3 z" fill="#16C5D9"/>
    </svg>
  );
}

/* aura colour per tier */
const TV_AURA = {
  bronze:   'radial-gradient(circle, rgba(219,160,108,.5), transparent 70%)',
  silver:   'radial-gradient(circle, rgba(200,210,226,.45), transparent 70%)',
  gold:     'radial-gradient(circle, rgba(245,183,46,.55), transparent 70%)',
  platinum: 'radial-gradient(circle, rgba(191,227,246,.5), transparent 70%)',
  vip:      'radial-gradient(circle, rgba(167,102,246,.6), transparent 72%)',
};

/* ============================================================
   MAIN
   ============================================================ */
function LoyTierVillage({ member }) {
  const { lang } = useLang();
  const isAR = lang === 'ar';
  const curIdx = PC_TIERS.findIndex(t => t.id === member.tierId);
  const tp = pcTierProgress(member);

  const [arrived, setArr] = useTV(false);   // avatar reached current tier
  const [sel, setSel]     = useTV(null);    // selected tier index for the sheet
  const sceneRef = useTVR(null);

  const avatarRef = useTVR(null);
  const cur = TV_PLOTS[curIdx];
  // px position of the avatar for a given scene size (start = far left near Bronze; target = just left of current dwelling)
  const posFor = (W, H, atTarget) => ({
    x: (atTarget ? (cur.x - 56) : 66) / 1100 * W,
    y: (500 - (atTarget ? cur.g : 398)) / 500 * H,
  });

  // Walk the avatar with a rAF pixel animation (CSS %-transitions on `left` proved unreliable here).
  // Fires when the village scrolls into view; a fallback timer guarantees it always runs.
  useTVE(() => {
    const el = avatarRef.current, scene = sceneRef.current;
    if (!el || !scene) return;
    const place = (atTarget) => { const p = posFor(scene.clientWidth, scene.clientHeight, atTarget); el.style.left = p.x + 'px'; el.style.bottom = p.y + 'px'; };
    place(false);
    let started = false, raf, io, fallback;
    const walk = () => {
      if (started) return; started = true;
      const W = scene.clientWidth, H = scene.clientHeight;
      const s = posFor(W, H, false), t = posFor(W, H, true);
      const t0 = performance.now(), dur = 2400;
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / dur);
        const e = 1 - Math.pow(1 - k, 3); // ease-out cubic
        el.style.left = (s.x + (t.x - s.x) * e) + 'px';
        el.style.bottom = (s.y + (t.y - s.y) * e) + 'px';
        if (k < 1) raf = requestAnimationFrame(tick);
        else setArr(true);
      };
      raf = requestAnimationFrame(tick);
    };
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); walk(); } }, { threshold: 0.3 });
      io.observe(scene);
    }
    fallback = setTimeout(walk, 1600);
    // keep the avatar glued to its target if the scene is resized after arrival
    const onResize = () => { if (started) place(true); };
    window.addEventListener('resize', onResize);
    return () => { cancelAnimationFrame(raf); io && io.disconnect(); clearTimeout(fallback); window.removeEventListener('resize', onResize); };
  }, []);

  useTVE(() => { window.lucide && window.lucide.createIcons(); }, [sel, arrived]);

  // ground silhouette (fills below the surface line through each plot)
  const groundD =
    'M-40 448 C 40 448 60 392 132 392 C 250 392 250 352 352 352 ' +
    'C 460 352 470 374 566 374 C 668 374 700 300 782 300 ' +
    'C 866 300 892 384 992 408 C 1070 424 1110 452 1160 470 L1160 520 L-40 520 Z';
  const ridgeD =
    'M-40 470 C 120 452 260 470 420 470 C 620 470 820 452 1160 476 L1160 520 L-40 520 Z';
  // glowing bridge from platinum hill up to the floating VIP island
  const bridgeD = 'M796 300 C 860 268 900 236 946 216';

  return (
    <section className="loy-sec tv-sec">
      <div className="loy-sec-head">
        <div>
          <span className="pc-overline">{isAR ? 'عالمك' : 'Your World'}</span>
          <h2>{isAR ? 'قرية المستويات' : 'Tier Village'}</h2>
        </div>
        <p>{isAR ? 'اصعد من خيمة إلى قلعة — وافتح شخصية لكل مستوى' : 'Climb from a tent to a castle — unlock an avatar at every tier'}</p>
      </div>

      <div className="tv-scroll" dir="ltr">
        <div className="tv-scene" ref={sceneRef}>
          <span className="tv-moon" aria-hidden="true"></span>
          <span className="tv-stars" aria-hidden="true"></span>
          <span className="tv-mist m1" aria-hidden="true"></span>
          <span className="tv-mist m2" aria-hidden="true"></span>

          <svg className="tv-svg" viewBox="0 0 1100 500" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="tv-ground" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#3A2A56"/><stop offset="1" stopColor="#241A3C"/>
              </linearGradient>
            </defs>
            <path d={groundD} fill="url(#tv-ground)"/>
            <path d={ridgeD} fill="#2C2046" opacity=".9"/>
            <path d={bridgeD} className="tv-bridge" fill="none" stroke="#BD66FF" strokeWidth="4" opacity=".85"/>
          </svg>

          {/* dwellings */}
          {PC_TIERS.map((tier, i) => {
            const p = TV_PLOTS[i];
            const state = i < curIdx ? 'past' : i === curIdx ? 'current' : 'future';
            const stars = state === 'past' ? 3 : state === 'current' ? Math.max(tp.pct > 0 ? 1 : 0, Math.round(tp.pct * 3)) : 0;
            const name = isAR ? tier.name_ar : tier.name;
            return (
              <button key={tier.id}
                className={'tv-plot ' + state}
                style={{ left: tvL(p.x), bottom: tvB(p.g) }}
                onClick={() => setSel(i)}
                aria-label={name}>
                <span className="tv-pin">
                  <span className="tv-pin-n" style={{ background: tier.grad }}>{i + 1}</span>
                  <span className="tv-pin-name">{name}</span>
                </span>
                <span className="tv-house">
                  <span className="tv-aura" style={{ background: TV_AURA[tier.id] }}></span>
                  {state === 'current' && <span className="tv-ring"></span>}
                  <span className="tv-shadow"></span>
                  <TvHouse id={tier.id} />
                  {state === 'past'   && <span className="tv-chip done"><TvIcon name="check" size={12}/></span>}
                  {state === 'future' && <span className="tv-chip lock"><TvIcon name="lock" size={12}/></span>}
                </span>
                <span className="tv-label">
                  <span className="tv-stars-row">{[0,1,2].map(s => <TvStar key={s} on={s < stars} />)}</span>
                  <b>{name}</b>
                  <span className="tv-min">{tier.id === 'vip' ? (isAR ? 'أسطوري' : 'Legendary') : pcN(tier.min) + '+ PP'}</span>
                </span>
              </button>
            );
          })}

          {/* the walking avatar — you (position driven imperatively via rAF) */}
          <div ref={avatarRef} className={'tv-avatar ' + (arrived ? 'tv-avatar-idle' : 'tv-avatar-hop')}>
            <span className="tv-you">{isAR ? 'أنت' : 'You'}</span>
            <TvMascot tier={member.tierId} uid="tv-you-av" walking={!arrived} />
            <span className="tv-mascot-shadow"></span>
          </div>
        </div>
      </div>

      <div className="tv-hint">
        <TvIcon name="hand" size={14}/>
        {isAR ? 'اضغط أي مسكن لرؤية شخصيته الحصرية' : 'Tap any home to see its exclusive avatar'}
      </div>

      {/* detail sheet */}
      {sel !== null && (() => {
        const tier = PC_TIERS[sel];
        const owned = sel <= curIdx;
        const mName = TV_MASCOT_NAME[tier.id];
        return (
          <div className="tv-sheet-back" onClick={() => setSel(null)}>
            <div className="tv-sheet" onClick={e => e.stopPropagation()}>
              <span className="tv-sheet-glow" style={{ background: TV_AURA[tier.id] }}></span>
              <button className="tv-sheet-close" onClick={() => setSel(null)} aria-label="Close"><TvIcon name="x" size={15}/></button>
              <div className="tv-sheet-tierline">
                <span className="tv-sheet-lvl" style={{ background: tier.grad, borderColor: 'transparent' }}>{isAR ? 'المستوى' : 'LEVEL'} {sel + 1}</span>
              </div>
              <h3>{isAR ? tier.name_ar : tier.name}</h3>
              <p className="tv-sheet-sub">{isAR ? TV_DWELL[tier.id].ar : TV_DWELL[tier.id].en}</p>

              <div className={'tv-collect' + (owned ? '' : ' locked')}>
                <span className="tv-collect-float"><TvMascot tier={tier.id} uid={'tv-sheet-' + tier.id} walking={false} /></span>
                {!owned && <span className="tv-collect-lock"><span><TvIcon name="lock" size={22}/></span></span>}
              </div>
              <div className="tv-collect-name">“{isAR ? mName.ar : mName.en}”</div>
              {owned
                ? <span className="tv-collect-tag owned"><TvIcon name="check-circle" size={13}/>{isAR ? 'شخصية مفتوحة' : 'Avatar unlocked'}</span>
                : <span className="tv-collect-tag locked"><TvIcon name="lock" size={13}/>{isAR ? 'افتحها عند ' + pcN(tier.min) + ' نقطة' : 'Unlocks at ' + pcN(tier.min) + ' PP'}</span>}

              <ul className="tv-sheet-perks">
                {tier.perks.slice(0, 3).map((perk, j) => (
                  <li key={j}><TvIcon name="check" size={13}/>{isAR ? perk.ar : perk.en}</li>
                ))}
              </ul>
            </div>
          </div>
        );
      })()}
    </section>
  );
}

Object.assign(window, { LoyTierVillage });
