// Purple Cards — Tier Journey: game-style winding level map for loyalty tiers.
// Lives ABOVE LoyTierTrack (does not replace it). Apple-like restraint, gamified soul.
const { useState: useTJ, useEffect: useTJE, useRef: useTJR } = React;

// Coordinate space: 1000 × 430 (scene keeps this aspect ratio, so % positioning stays true)
const TJ_POINTS = [
  { x: 85,  y: 330 },  // Bronze
  { x: 292, y: 205 },  // Silver
  { x: 502, y: 305 },  // Gold
  { x: 700, y: 175 },  // Platinum
  { x: 882, y: 105 },  // VIP — the summit
];

function tjPathD(pts) {
  let d = 'M ' + pts[0].x + ' ' + pts[0].y;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], mx = (a.x + b.x) / 2;
    d += ' C ' + mx + ' ' + a.y + ', ' + mx + ' ' + b.y + ', ' + b.x + ' ' + b.y;
  }
  return d;
}

function LoyTierJourney({ member }) {
  const { lang } = useLang();
  const isAR = lang === 'ar';
  const tp     = pcTierProgress(member);
  const curIdx = PC_TIERS.findIndex(t => t.id === member.tierId);
  // Overall journey completion (0..1) across the 4 path segments
  const progress = Math.min(1, (curIdx + tp.pct) / (PC_TIERS.length - 1));

  const pts = TJ_POINTS.map(p => isAR ? { x: 1000 - p.x, y: p.y } : p);
  const d   = tjPathD(pts);

  const pathRef = useTJR(null);
  const orbRef  = useTJR(null);
  const [drawn, setDrawn] = useTJ(false);

  // Draw-in the progress stroke
  useTJE(() => { const id = setTimeout(() => setDrawn(true), 140); return () => clearTimeout(id); }, []);

  // Glide the orb along the real path geometry
  useTJE(() => {
    const path = pathRef.current, orb = orbRef.current;
    if (!path || !orb) return;
    const total = path.getTotalLength();
    const t0 = performance.now() + 260;
    let raf;
    const tick = (now) => {
      const k = Math.min(1, Math.max(0, (now - t0) / 1500));
      const e = 1 - Math.pow(1 - k, 3); // ease-out cubic
      const p = path.getPointAtLength(total * progress * e);
      orb.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')');
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isAR, progress]);

  // Gradient stops follow travel direction
  const stops = ['#C8895B', '#C5CCD8', '#F5B72E', '#A9C2DC', '#BD66FF'];

  return (
    <section className="loy-sec tj-sec">
      <div className="loy-sec-head">
        <div>
          <span className="pc-overline">{isAR ? 'الرحلة' : 'The Journey'}</span>
          <h2>{isAR ? 'خريطة مستوياتك' : 'Your Level Map'}</h2>
        </div>
        <p>{isAR ? 'من البرونز إلى النخبة — كل ريال يحرّكك على المسار' : 'From Bronze to VIP — every riyal moves you along the path'}</p>
      </div>

      <div className="tj-scroll" dir="ltr">
        <div className="tj-scene" dir={isAR ? 'rtl' : 'ltr'}>
          {/* starfield + nebula glows are pure CSS on the scene */}
          <span className="tj-starfield" aria-hidden="true"></span>

          <svg className="tj-svg" viewBox="0 0 1000 430" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="tjPathGrad" x1={isAR ? '1' : '0'} y1="0" x2={isAR ? '0' : '1'} y2="0">
                {stops.map((c, i) => <stop key={i} offset={i / (stops.length - 1)} stopColor={c} />)}
              </linearGradient>
            </defs>
            {/* base track */}
            <path d={d} fill="none" stroke="rgba(255,255,255,.09)" strokeWidth="11" strokeLinecap="round" />
            {/* dotted guide */}
            <path d={d} fill="none" stroke="rgba(255,255,255,.20)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="0.2 14" />
            {/* progress fill */}
            <path ref={pathRef} className="tj-progress" d={d} fill="none" stroke="url(#tjPathGrad)"
              strokeWidth="11" strokeLinecap="round" pathLength="100"
              strokeDasharray="100"
              strokeDashoffset={drawn ? 100 - progress * 100 : 100} />
            {/* traveling orb — “you”, gliding to your position */}
            <g ref={orbRef} className="tj-orb" transform={'translate(' + pts[0].x + ' ' + pts[0].y + ')'}>
              <circle r="15" fill="rgba(189,102,255,.18)"></circle>
              <circle r="8" fill="rgba(189,102,255,.45)"></circle>
              <circle r="4" fill="#FFFFFF"></circle>
            </g>
          </svg>

          {PC_TIERS.map((tier, i) => {
            const state = i < curIdx ? 'past' : i === curIdx ? 'current' : 'future';
            const stars = state === 'past' ? 3 : state === 'current' ? Math.max(tp.pct > 0 ? 1 : 0, Math.round(tp.pct * 3)) : 0;
            const p = pts[i];
            const tipBelow = p.y < 215; // high nodes flip their tooltip downward
            const name = isAR ? tier.name_ar : tier.name;
            return (
              <div key={tier.id}
                className={'tj-node tj-' + tier.id + ' tj-' + state}
                style={{ left: (p.x / 10) + '%', top: (p.y / 4.3) + '%' }}>

                {state === 'current' && <span className="tj-you">{isAR ? 'أنت هنا' : 'You are here'}</span>}

                <div className="tj-badge">
                  {tier.id === 'vip' && <span className="tj-nebula" aria-hidden="true"></span>}
                  {tier.id === 'vip' && (
                    <span className="tj-vip-orbit" aria-hidden="true"><b></b><b></b><b></b></span>
                  )}
                  {tier.id === 'platinum' && (
                    <span className="tj-frost" aria-hidden="true"><b></b><b></b></span>
                  )}
                  <span className="tj-lvl">{i + 1}</span>
                  <i data-lucide={tier.icon}></i>
                  {state === 'past'   && <span className="tj-state-chip tj-check"><i data-lucide="check"></i></span>}
                  {state === 'future' && <span className="tj-state-chip tj-lock"><i data-lucide="lock"></i></span>}
                </div>

                <div className="tj-starrow" aria-hidden="true">
                  {[0, 1, 2].map(s => (
                    <span key={s} className={'tj-star' + (s < stars ? ' on' : '')}><i data-lucide="star"></i></span>
                  ))}
                </div>

                <b className="tj-name">{name}</b>
                {tier.id === 'vip'
                  ? <span className="tj-legend">{isAR ? 'أسطوري' : 'LEGENDARY'}</span>
                  : <span className="tj-min">{pcN(tier.min)}+ PP</span>}

                {/* hover card */}
                <div className={'tj-tip' + (tipBelow ? ' tj-tip-below' : '')}>
                  <div className="tj-tip-head">
                    <b>{name}</b>
                    <span className="tj-tip-mult">×{tier.mult}</span>
                  </div>
                  <ul>
                    {tier.perks.slice(0, 3).map((perk, j) => (
                      <li key={j}><i data-lucide="check"></i>{isAR ? perk.ar : perk.en}</li>
                    ))}
                  </ul>
                  {state === 'current' && tp.next && (
                    <div className="tj-tip-next">
                      {isAR ? pcN(tp.toNext) + ' نقطة للمستوى التالي' : pcN(tp.toNext) + ' PP to next level'}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

Object.assign(window, { LoyTierJourney });
