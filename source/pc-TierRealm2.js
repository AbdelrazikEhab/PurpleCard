// Purple Cards — Tier Realm v2 "Living Isles": horizontal loyalty journey.
// Five islands (bronze → VIP) laid left→right over a pastel dawn sky, a glowing
// level path with reward stops, a floating progress card, and a benefits card
// that updates to the selected island's tier. Matches the approved reference art.
const { useState: useR2, useEffect: useR2E } = React;

const R2_BG     = './r2-bg.webp';
const R2_MASCOTS = {
  bronze: './r2-mascot-bronze-n.webp', silver: './r2-mascot-silver-n.webp', gold: './r2-mascot-gold-n.webp',
  platinum: './r2-mascot-platinum-n.webp', vip: './r2-mascot-vip-n.webp',
};
const R2_IMGS = {
  bronze:   'assets/r2-bronze.webp',
  silver:   'assets/r2-silver.webp',
  gold:     'assets/r2-gold.webp',
  platinum: 'assets/r2-platinum.webp',
  vip:      'assets/r2-vip.webp',
};

// island CENTRE anchor (% of scene), ascending bronze → vip, left → right
const R2_POS = {
  bronze:   { x: 11,   y: 62 },
  silver:   { x: 30.5, y: 58 },
  gold:     { x: 50,   y: 54 },
  platinum: { x: 70,   y: 50 },
  vip:      { x: 89,   y: 46 },
};
const R2_W = { bronze: 116, silver: 128, gold: 140, platinum: 152, vip: 164 };

// ---- phone: portrait scene, islands climb vertically (near shore → horizon) ----
const R2_BG_M = './r2-bg-mobile.webp';
const R2_POS_M = {
  bronze:   { x: 33, y: 84 },
  silver:   { x: 63, y: 69 },
  gold:     { x: 35, y: 54 },
  platinum: { x: 65, y: 39 },
  vip:      { x: 45, y: 25 },
};
const R2_STATION_M = {
  bronze:   { x: 40, y: 90 },
  silver:   { x: 56, y: 75 },
  gold:     { x: 42, y: 60 },
  platinum: { x: 58, y: 45 },
  vip:      { x: 48, y: 31 },
};
const R2_W_M = { bronze: 80, silver: 88, gold: 98, platinum: 108, vip: 118 };

// station node (on the path) per tier
const R2_STATION = {
  bronze:   { x: 11,   y: 75 },
  silver:   { x: 30.5, y: 71 },
  gold:     { x: 50,   y: 67 },
  platinum: { x: 70,   y: 63 },
  vip:      { x: 89,   y: 59 },
};
const R2_PERK_ICONS = ['coins', 'badge-percent', 'shield-check', 'gift'];

// Catmull-Rom cubic-bezier control points between p1->p2 (using neighbours p0,p3).
function r2CRSeg(p0, p1, p2, p3) {
  const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
  const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
  return [{ x: c1x, y: c1y }, { x: c2x, y: c2y }];
}
// point at t on a cubic bezier
function r2CubicAt(p0, c1, c2, p1, t) {
  const u = 1 - t;
  return {
    x: u*u*u*p0.x + 3*u*u*t*c1.x + 3*u*t*t*c2.x + t*t*t*p1.x,
    y: u*u*u*p0.y + 3*u*u*t*c1.y + 3*u*t*t*c2.y + t*t*t*p1.y,
  };
}
// smooth flowing curve through a small set of anchor points (one big arc per gap)
function r2Flow(pts) {
  let d = `M ${pts[0].x} ${pts[0].y}`;
  const segs = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const [c1, c2] = r2CRSeg(p0, p1, p2, p3);
    d += ` C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${p2.x} ${p2.y}`;
    segs.push([p1, c1, c2, p2]);
  }
  return { d, segs };
}

// reward stops floating between islands
const R2_REWARDS = [
  { x: 20.5, y: 72, kind: 'coin',    icon: 'star',         en: '+ Bonus points',   ar: 'نقاط إضافية' },
  { x: 40,   y: 52, kind: 'percent', icon: 'percent',      en: 'Member discount',  ar: 'خصم للأعضاء' },
  { x: 60,   y: 48, kind: 'gift',    icon: 'gift',         en: 'Monthly gift',     ar: 'هدية شهرية' },
  { x: 79.5, y: 47, kind: 'mult',    icon: 'x',            en: 'Double points',    ar: 'ضعف النقاط' },
  { x: 97,   y: 39, kind: 'mystery', icon: 'help-circle',  en: 'Mystery reward',   ar: 'مكافأة غامضة' },
];


// tiny inline icons for the popover (avoids lucide.createIcons() fighting React's DOM on remount)
const R2Check = () => <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>;
const R2Lock = () => <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 0 1 8 0v4"></path></svg>;
const R2Crown = () => <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m2 20 2-9 5 4 3-7 3 7 5-4 2 9Z"></path></svg>;
const R2X = () => <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12"></path></svg>;
const R2RewardIcon = ({ name }) => {
  const c = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', width: 15, height: 15, viewBox: '0 0 24 24' };
  switch (name) {
    case 'star': return <svg {...c}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>;
    case 'percent': return <svg {...c}><line x1="19" y1="5" x2="5" y2="19"></line><circle cx="6.5" cy="6.5" r="2.5"></circle><circle cx="17.5" cy="17.5" r="2.5"></circle></svg>;
    case 'gift': return <svg {...c}><rect x="3" y="8" width="18" height="4" rx="1"></rect><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"></path><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"></path></svg>;
    default: return <svg {...c}><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>;
  }
};

function LoyTierRealm2({ member, showAdmin = false, locked = false }) {
  const { lang } = useLang();
  const isAR = lang === 'ar';
  const curIdx = PC_TIERS.findIndex(t => t.id === member.tierId);
  const lvl = pcLevelInfo(member);
  const [sel, setSel] = useR2(curIdx);
  const [expanded, setExpanded] = useR2(null);
  const [celebrate, setCelebrate] = useR2(null); // tier id being celebrated
  const [previewIdx, setPreviewIdx] = useR2(null); // admin: island the scene is previewing
  const [isPhone, setIsPhone] = useR2(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches);
  const activeIdx = previewIdx != null ? previewIdx : curIdx; // island the mascot/halo sit at
  useR2E(() => {
    const mq = window.matchMedia('(max-width: 640px)');
    const on = () => setIsPhone(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  // pick horizontal (desktop/tablet) or vertical (phone) scene composition
  const POS = isPhone ? R2_POS_M : R2_POS;
  const STATION = isPhone ? R2_STATION_M : R2_STATION;
  const R2W = isPhone ? R2_W_M : R2_W;
  const BG = isPhone ? R2_BG_M : R2_BG;
  // play a full in-scene level-up preview (mascot + halo move, then overlay)
  const playPreview = (tid) => {
    const i = PC_TIERS.findIndex(x => x.id === tid);
    setCelebrate(null);
    setPreviewIdx(i); setSel(i);
  };
  const dismiss = () => { setCelebrate(null); setPreviewIdx(null); };
  const prevTierRef = React.useRef(member.tierId);
  // fire the celebration whenever the member's tier actually changes
  useR2E(() => {
    if (prevTierRef.current !== member.tierId) { setCelebrate(member.tierId); prevTierRef.current = member.tierId; }
  }, [member.tierId]);
  // auto-dismiss
  useR2E(() => {
    if (!celebrate) return;
    const t = setTimeout(dismiss, 4600);
    return () => clearTimeout(t);
  }, [celebrate]);
  const levelState = (tierIdx, levelInTier) => {
    const g = tierIdx * 5 + levelInTier;
    return g < lvl.globalLevel ? 'done' : g === lvl.globalLevel ? 'current' : 'locked';
  };

  useR2E(() => { window.lucide && window.lucide.createIcons(); });

  // progress-card figures — TIER frame (matches the hero exactly): how far
  // through the current tier's point-span the member is, toward the next tier.
  const actTier  = PC_TIERS[activeIdx];
  const actNext  = pcNextTier(actTier);
  const memberXp = pcXp(member);
  const tierInto = Math.max(0, memberXp - actTier.min);
  const tierSpan = actNext ? actNext.min - actTier.min : Math.max(1, tierInto);
  const points   = tierInto;
  const goal     = tierSpan;
  const remain   = actNext ? Math.max(0, actNext.min - memberXp) : 0;
  const pct      = actNext ? Math.min(1, tierInto / tierSpan) : 1;
  const nextName = actNext ? (isAR ? actNext.name_ar : actNext.name) : null;

  // The "you are here" row must describe the MEMBER, never the admin preview index.
  const youTier   = PC_TIERS[curIdx];
  const youNext   = pcNextTier(youTier);
  const youRemain = youNext ? Math.max(0, youNext.min - memberXp) : 0;

  const range = (i) => i === PC_TIERS.length - 1
    ? (isAR ? 'النخبة' : 'ELITE')
    : `${i * 5 + 1}–${i * 5 + 5}`;

  const stationState = (i) => i < activeIdx ? 'done' : i === activeIdx ? 'current' : 'locked';

  // one flowing arc through the 5 stations; dots sit ON the resulting curve
  const stationPts = PC_TIERS.map(t => STATION[t.id]);
  const { d: pathStr, segs } = r2Flow(stationPts);
  const dots = segs.map(([p0, c1, c2, p1]) => r2CubicAt(p0, c1, c2, p1, 0.5));
  // dynamic trail: segments up to the member's real level glow; the rest go stale.
  const segToPath = (arr) => arr.length ? `M ${arr[0][0].x} ${arr[0][0].y}` + arr.map(s => ` C ${s[1].x} ${s[1].y}, ${s[2].x} ${s[2].y}, ${s[3].x} ${s[3].y}`).join('') : '';
  const livePath = segToPath(segs.filter((_, i) => i < activeIdx));
  const stalePath = segToPath(segs.filter((_, i) => i >= activeIdx));

  const selTier = PC_TIERS[sel];
  const selName = isAR ? selTier.name_ar : selTier.name;
  const goldPos = POS[PC_TIERS[activeIdx].id];

  return (
    <section className="loy-sec r2-sec">
      <div className="r2-head">
        <h2>{isAR ? 'مراتب ولاء بيربل' : 'The Living Isles'}</h2>
        <p>{isAR
          ? 'كل ريال يعطيك XP، والـ XP يرفعك في المستويات والمراتب.'
          : 'Every riyal earns XP, and XP moves you through the levels and tiers.'}</p>
        <div className="r2-youare">
          <span className={'r2-youare-lvl' + (locked ? ' locked' : '')} style={locked ? undefined : { background: PC_TIERS[curIdx].grad }}>
            {locked ? (isAR ? 'المستوى 1 مقفل' : 'Level 1 locked') : (isAR ? `المستوى ${lvl.globalLevel}` : `Level ${lvl.globalLevel}`)}
          </span>
          <span className="r2-youare-txt">{locked
            ? (isAR ? 'سجّل الدخول وابدأ من مرتبة برونز' : 'Sign in and start at Bronze')
            : (isAR ? `أنت في مرتبة ${PC_TIERS[curIdx].name_ar} · مستويات ${PC_TIERS[curIdx].levels}`
                    : `You are in ${PC_TIERS[curIdx].name} · levels ${PC_TIERS[curIdx].levels}`)}</span>
          <span className="r2-youare-next">{locked
            ? (isAR ? 'أول مرتبة عند 5,000 XP' : 'First tier at 5,000 XP')
            : (youNext
              ? (isAR ? `${pcN(youRemain)} XP لمرتبة ${isAR ? youNext.name_ar : youNext.name}` : `${pcN(youRemain)} XP to ${youNext.name}`)
              : (isAR ? 'أعلى مرتبة' : 'Top tier'))}</span>
        </div>
        <div className="r2-admin" style={{ display: showAdmin ? '' : 'none' }}>
          <span className="r2-admin-tag">{isAR ? 'معاينة الترقية (مشرف)' : 'Preview level-up (admin)'}</span>
          {PC_TIERS.map(t => (
            <button key={t.id} className={'r2-admin-btn r2-admin-' + t.id} onClick={() => playPreview(t.id)}>
              {isAR ? t.name_ar : t.name}
            </button>
          ))}
        </div>
      </div>

      <div className="r2-stage">
        {/* progress card removed — the hero above already shows tier + balance + progress */}

        {/* ---- the scene ---- */}
        <div className="r2-scene" style={{ backgroundImage: `url(${BG})` }} onClick={() => setExpanded(null)}>
          {/* warm bloom + drifting clouds */}
          <span className="r2-bloom" style={{ left: goldPos.x + '%' }} aria-hidden="true"></span>
          <span className="r2-cloud r2-cloud-1" style={{ backgroundImage: 'url(./r2-cloud-1.png)' }} aria-hidden="true"></span>
          <span className="r2-cloud r2-cloud-2" style={{ backgroundImage: 'url(./r2-cloud-2.png)' }} aria-hidden="true"></span>
          <span className="r2-cloud r2-cloud-3" style={{ backgroundImage: 'url(./r2-cloud-3.png)' }} aria-hidden="true"></span>
          <span className="r2-cloud r2-cloud-4" style={{ backgroundImage: 'url(./r2-cloud-4.png)' }} aria-hidden="true"></span>
          <span className="r2-cloud r2-cloud-5" style={{ backgroundImage: 'url(./r2-cloud-5.png)' }} aria-hidden="true"></span>
          <span className="r2-cloud r2-cloud-6" style={{ backgroundImage: 'url(./r2-cloud-6.png)' }} aria-hidden="true"></span>
          <span className="r2-cloud r2-cloud-7" style={{ backgroundImage: 'url(./r2-cloud-7.png)' }} aria-hidden="true"></span>
          <span className="r2-cloud r2-cloud-8" style={{ backgroundImage: 'url(./r2-cloud-8.png)' }} aria-hidden="true"></span>
          <span className="r2-cloud r2-cloud-9" style={{ backgroundImage: 'url(./r2-cloud-9.png)' }} aria-hidden="true"></span>
          <span className="r2-cloud r2-cloud-10" style={{ backgroundImage: 'url(./r2-cloud-10.png)' }} aria-hidden="true"></span>
          {/* twinkles */}
          {Array.from({ length: 11 }).map((_, i) => (
            <span key={i} className="r2-mote" aria-hidden="true"
              style={{ left: (7 + i * 8.2) + '%', top: (7 + ((i * 31) % 30)) + '%', animationDelay: (i * .5) + 's' }}></span>
          ))}

          {/* glowing path — live (reached) vs stale (locked) */}
          <svg className="r2-trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {stalePath && <path d={stalePath} className="r2-trail-stale" fill="none" vectorEffect="non-scaling-stroke" />}
            {stalePath && <path d={stalePath} className="r2-trail-stale-dash" fill="none" vectorEffect="non-scaling-stroke" />}
            {livePath && <path d={livePath} className="r2-trail-base" fill="none" vectorEffect="non-scaling-stroke" />}
            {livePath && <path d={livePath} className="r2-trail-glow" fill="none" vectorEffect="non-scaling-stroke" />}
            {livePath && <path d={livePath} className="r2-trail-dash" fill="none" vectorEffect="non-scaling-stroke" />}
            {livePath && <path d={livePath} className="r2-trail-comet" fill="none" vectorEffect="non-scaling-stroke" />}
          </svg>

          {/* path dots */}
          {dots.map((d, i) => (
            <span key={i} className={'r2-pathdot' + (i < activeIdx ? '' : ' r2-pathdot-stale')} style={{ left: d.x + '%', top: d.y + '%' }}></span>
          ))}


          {/* gold glow halo behind current island */}
          <span className={'r2-halo r2-halo-' + PC_TIERS[activeIdx].id} style={{ left: goldPos.x + '%', top: goldPos.y + '%' }} aria-hidden="true">
            <span className="r2-rays"></span>
            <span className="r2-halo-ring r2-halo-ring-1"></span>
            <span className="r2-halo-ring r2-halo-ring-2"></span>
            <span className="r2-orbit"><i></i><i></i><i></i><i></i></span>
          </span>

          {/* islands */}
          {PC_TIERS.map((tier, i) => {
            const p = POS[tier.id];
            const st = stationState(i);
            const name = isAR ? tier.name_ar : tier.name;
            const isSel = i === sel;
            return (
              <button key={tier.id} className={'r2-isle ' + st + (isSel ? ' sel' : '')}
                style={{ left: p.x + '%', top: p.y + '%', width: R2W[tier.id], animationDelay: `${i * .9}s, ${i * .12}s` }}
                onClick={(e) => { e.stopPropagation(); setSel(i); setExpanded(x => x === i ? null : i); }} aria-label={name}>
                <span className={'r2-label r2-label-' + tier.id}>{name}</span>
                <span className="r2-isle-imgwrap">
                  <img src={R2_IMGS[tier.id]} alt={name} draggable="false"
                    style={{ filter: st === 'locked' ? 'saturate(.7) brightness(.94)' : 'none' }} />
                  <span className="r2-range">{range(i)}</span>
                </span>
              </button>
            );
          })}

          {/* per-level popover */}
          {expanded != null && (() => {
            const t = PC_TIERS[expanded];
            const p = POS[t.id];
            const isElite = expanded === PC_TIERS.length - 1;
            return (
              <div className="r2-lvlpop" style={{ left: p.x + '%', top: `max(12px, calc(${p.y}% - 220px))` }} onClick={(e) => e.stopPropagation()}>
                <button className="r2-lvlpop-close" onClick={() => setExpanded(null)} aria-label="close"><R2X /></button>
                <div className="r2-lvlpop-head">{isAR ? t.name_ar : t.name}<small>{range(expanded)}</small></div>
                <div className="r2-lvlpop-rows">
                  {Array.from({ length: 5 }).map((_, k) => {
                    const levelNo = k + 1, g = expanded * 5 + levelNo, st2 = levelState(expanded, levelNo);
                    const tNext = pcNextTier(t);
                    const tStep = tNext ? (tNext.min - t.min) / 5 : PC_VIP_LEVEL_SPAN;
                    const atXp  = Math.round(t.min + k * tStep);
                    return (
                      <div key={k} className={'r2-lvlrow ' + st2}>
                        <span className="r2-lvlrow-dot">{st2 === 'done' ? <R2Check /> : st2 === 'locked' ? <R2Lock /> : g}</span>
                        <span className="r2-lvlrow-name">{isAR ? `المستوى ${g}` : `Level ${g}`}</span>
                        <span className="r2-lvlrow-meta">
                          <span className="r2-lvlrow-xp">{pcN(atXp)} XP</span>
                          <span className="r2-lvlrow-pp">+{pcN(pcLevelReward(g))} {isAR ? 'نقطة' : 'PP'}</span>
                        </span>
                      </div>
                    );
                  })}
                </div>
                {isElite && (
                  <div className="r2-lvlpop-elite"><R2Crown />{isAR ? 'مرتبة دائمة بلا حد أقصى' : 'Uncapped tier'}</div>
                )}
                <span className="r2-lvlpop-arrow"></span>
              </div>
            );
          })()}

          {/* mascot at current island */}
          <span className={'r2-mascot-wrap' + (celebrate ? ' r2-mascot-hidden' : '')} style={{ left: (POS[PC_TIERS[celebrate ? curIdx : activeIdx].id].x + 5.5) + '%', top: (POS[PC_TIERS[celebrate ? curIdx : activeIdx].id].y - 3) + '%' }}>
            <img src={R2_MASCOTS[PC_TIERS[activeIdx].id]} alt="" className="r2-mascot" draggable="false" />
          </span>

          {/* stations */}
          {PC_TIERS.map((tier, i) => {
            const s = STATION[tier.id];
            const st = stationState(i);
            return (
              <span key={tier.id} className={'r2-station ' + st} style={{ left: s.x + '%', top: s.y + '%' }}>
                {st === 'done'    && <R2Check />}
                {st === 'locked'  && <R2Lock />}
                {st === 'current' && (<><span className="r2-station-ring"></span><b>{lvl.globalLevel}</b></>)}
              </span>
            );
          })}
        </div>

        {/* ---- benefits card (floats bottom-centre) ---- */}
        <div className="r2-benefits">
          <h4>{isAR ? `مزايا مرتبة ${selName}` : `${selName} tier benefits`}</h4>
          <div className="r2-benefits-grid">
            {selTier.perks.slice(0, 3).map((perk, j) => {
              const [head, ...rest] = (isAR ? perk.ar : perk.en).split(/ — |: /);
              return (
                <div className="r2-benefit" key={j}>
                  <span className="r2-benefit-icon" style={{ background: selTier.soft }}>
                    <i data-lucide={R2_PERK_ICONS[j]}></i>
                  </span>
                  <div>
                    <b>{head}</b>
                    <small>{rest.join(' ') || (isAR ? 'لكل الأعضاء' : 'For all members')}</small>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="r2-hint">
        <i data-lucide="hand"></i>
        {isAR ? 'اضغط أي جزيرة لرؤية مزاياها' : 'Tap any island to see its perks'}
      </div>

      {/* ---- tier-up celebration overlay (covers the whole card) ---- */}
      {celebrate && (() => {
          const t = PC_TIERS.find(x => x.id === celebrate);
          const idx = PC_TIERS.findIndex(x => x.id === celebrate);
          const isVip = celebrate === 'vip';
          const nP = 12 + idx * 8;
          return (
            <div className={'r2-cele r2-cele-' + celebrate + ' r2-cele-lv' + idx} onClick={dismiss} role="dialog" aria-label="level up">
              <div className="r2-cele-backdrop"></div>
              <div className="r2-cele-flash"></div>
              <div className="r2-cele-rays"></div>
              {Array.from({ length: 1 + idx }).map((_, k) => (
                <span key={'sw' + k} className="r2-cele-shock" style={{ '--d': k * .3 + 's' }}></span>
              ))}
              {Array.from({ length: nP }).map((_, k) => {
                const shape = idx >= 2 ? ['spark', 'confetti', 'star'][k % 3] : 'spark';
                const mode = (idx >= 2 && k % 3 === 1) ? 'fall' : 'burst';
                return <span key={k} className={'r2-cele-p ' + shape + ' ' + mode}
                  style={{ '--x': ((k * 37) % 100) + '%', '--a': ((k * 47) % 360) + 'deg', '--d': (k % 14) * .12 + 's', '--s': 7 + (k % 5) * 3 + 'px', '--r': 28 + ((k * 13) % 22) + 'vmin' }}></span>;
              })}
              {idx >= 1 && Array.from({ length: 6 }).map((_, k) => (
                <span key={'st' + k} className="r2-cele-streak" style={{ '--x': (8 + k * 15) + '%', '--d': k * .32 + 's' }}></span>
              ))}
              {idx >= 3 && Array.from({ length: 10 }).map((_, k) => (
                <span key={'sh' + k} className="r2-cele-shard" style={{ '--x': ((k * 41) % 100) + '%', '--d': (k % 8) * .3 + 's', '--s': 8 + (k % 4) * 4 + 'px' }}></span>
              ))}
              {isVip && Array.from({ length: 10 }).map((_, k) => (
                <span key={'fw' + k} className="r2-cele-fw" style={{ '--x': (8 + k * 9.5) + '%', '--y': (12 + ((k * 31) % 42)) + '%', '--d': k * .34 + 's' }}></span>
              ))}
              <div className="r2-cele-center" onClick={(e) => e.stopPropagation()}>
                <span className="r2-cele-glow"></span>
                {isVip && <span className="r2-cele-gemorbit"><i></i><i></i><i></i><i></i><i></i></span>}
                <img src={R2_MASCOTS[celebrate]} alt="" className="r2-cele-mascot" draggable="false" />
                <span className="r2-cele-pill">{isAR ? `مرتبة ${t.name_ar}` : `${t.name} tier`}</span>
                <b className="r2-cele-title">{isAR ? 'مبروك!' : 'Tier up!'}</b>
                <span className="r2-cele-sub">{isAR ? `وصلت إلى مرتبة ${t.name_ar}` : `You reached ${t.name}`}</span>
                <button className="r2-cele-close" onClick={dismiss}>{isAR ? 'رائع!' : 'Awesome!'}</button>
              </div>
            </div>
          );
        })()}
    </section>
  );
}

Object.assign(window, { LoyTierRealm2 });
