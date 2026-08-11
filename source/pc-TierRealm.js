// Purple Cards — Tier Realm: loyalty world map overlaid on the lavender floating-islands art.
// Five islands ascend Bronze→VIP; tier nodes, progress trail, "you are here" locator,
// tap-a-node detail sheet. New option — replaces nothing.
const { useState: useTR, useEffect: useTRE, useRef: useTRR } = React;

const TR_LAND = 'assets/realm-landscape.png';
const TR_PORT = 'assets/realm-portrait.png';

// node positions (% of scene) tuned to each artwork's islands, ascending Bronze→VIP
const TR_POS = {
  land: { bronze:{x:41,y:65}, silver:{x:62,y:58}, gold:{x:50,y:47}, platinum:{x:36,y:35}, vip:{x:60,y:21} },
  port: { bronze:{x:39,y:64}, silver:{x:70,y:53}, gold:{x:56,y:44}, platinum:{x:31,y:38}, vip:{x:68,y:25} },
};
// focal point (% of image) for the sheet hero crop
const TR_FOCUS = {
  land: { bronze:'41% 68%', silver:'62% 61%', gold:'50% 50%', platinum:'36% 37%', vip:'60% 24%' },
  port: { bronze:'39% 65%', silver:'70% 55%', gold:'56% 46%', platinum:'31% 40%', vip:'68% 27%' },
};
const TR_DWELL = {
  bronze:   { en:'Lavender Cottage',    ar:'كوخ اللافندر' },
  silver:   { en:'Meadow House',        ar:'بيت المرج' },
  gold:     { en:'Twin-Spire Manor',    ar:'قصر البرجين' },
  platinum: { en:'Emerald Dome Palace', ar:'قصر القبة الزمردية' },
  vip:      { en:'Celestial Castle',    ar:'القلعة السماوية' },
};

function TrIcon({ name, size = 14 }) {
  const p = {
    check:  <polyline points="20 6 9 17 4 12"/>,
    lock:   <g><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></g>,
    x:      <g><path d="M18 6 6 18"/><path d="m6 6 12 12"/></g>,
    star:   <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 18.9 5.9 22l1.2-6.5L2.3 9.4l6.6-.9z" fill="currentColor" stroke="none"/>,
    'map-pin': <g><path d="M12 21s7-6.5 7-11a7 7 0 1 0-14 0c0 4.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></g>,
    hand:   <path d="M18 11V6a2 2 0 0 0-4 0v5m0-2V4a2 2 0 0 0-4 0v9m0-7v6m0 0v3a6 6 0 0 0 6 6h1a6 6 0 0 0 6-6v-2a2 2 0 0 0-2-2h-1"/>,
  }[name];
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p}</svg>;
}

function LoyTierRealm({ member }) {
  const { lang } = useLang();
  const isAR = lang === 'ar';
  const curIdx = PC_TIERS.findIndex(t => t.id === member.tierId);

  const [portrait, setPortrait] = useTR(false);
  const [sel, setSel] = useTR(null);

  // choose art + coordinates by viewport shape
  useTRE(() => {
    const mq = window.matchMedia('(max-width: 620px)');
    const apply = () => setPortrait(mq.matches);
    apply();
    mq.addEventListener ? mq.addEventListener('change', apply) : mq.addListener(apply);
    return () => { mq.removeEventListener ? mq.removeEventListener('change', apply) : mq.removeListener(apply); };
  }, []);

  const key = portrait ? 'port' : 'land';
  const pos = TR_POS[key];
  const img = portrait ? TR_PORT : TR_LAND;

  // trail polyline through the nodes; split into done / upcoming at the current tier
  const pts = PC_TIERS.map(t => pos[t.id]);
  const seg = (a, b) => `${a.x},${a.y} ${b.x},${b.y}`;

  return (
    <section className="loy-sec tr-sec">
      <div className="loy-sec-head">
        <div>
          <span className="pc-overline">{isAR ? 'مملكتك' : 'Your Realm'}</span>
          <h2>{isAR ? 'ممالك اللافندر' : 'Lavender Realm'}</h2>
        </div>
        <p>{isAR ? 'ارتقِ من كوخ في المرج إلى قلعة في السماء' : 'Rise from a meadow cottage to a castle in the sky'}</p>
      </div>

      <div className="tr-scroll">
        <div className={'tr-scene' + (portrait ? ' portrait' : '')} style={{ backgroundImage: `url(${img})` }}>
          <span className="tr-motes" aria-hidden="true"></span>

          {/* progress trail */}
          <svg className="tr-trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {PC_TIERS.slice(0, -1).map((t, i) => {
              const done = i < curIdx;
              return (
                <polyline key={t.id} points={seg(pts[i], pts[i + 1])} fill="none"
                  className={done ? 'tr-trail-done' : ''}
                  stroke={done ? '#D6A8FF' : 'rgba(255,255,255,.32)'}
                  strokeWidth={done ? 0.7 : 0.5}
                  strokeDasharray={done ? '3 9' : '1.5 4'} strokeLinecap="round"
                  vectorEffect="non-scaling-stroke" />
              );
            })}
          </svg>

          {/* tier nodes */}
          {PC_TIERS.map((tier, i) => {
            const p = pos[tier.id];
            const state = i < curIdx ? 'past' : i === curIdx ? 'current' : 'future';
            const name = isAR ? tier.name_ar : tier.name;
            return (
              <button key={tier.id} className={'tr-node ' + state}
                style={{ left: p.x + '%', top: p.y + '%' }}
                onClick={() => setSel(i)} aria-label={name}>
                {state === 'current' && <span className="tr-you">{isAR ? 'أنت هنا' : 'You are here'}</span>}
                {state === 'current' && <span className="tr-ring"></span>}
                <span className="tr-badge" style={{ background: tier.grad }}>
                  {state === 'past'
                    ? <TrIcon name="star" size={20} />
                    : <span className="tr-badge-num">{i + 1}</span>}
                  {state === 'past'   && <span className="tr-badge-chip done"><TrIcon name="check" size={10} /></span>}
                  {state === 'future' && <span className="tr-badge-chip lock"><TrIcon name="lock" size={10} /></span>}
                </span>
                <span className="tr-plate">
                  <b>{name}</b>
                  <span className="tr-pts">{tier.id === 'vip' ? (isAR ? 'أسطوري' : 'LEGENDARY') : pcN(tier.min) + '+ PP'}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="tr-hint">
        <TrIcon name="hand" size={14} />
        {isAR ? 'اضغط أي جزيرة لرؤية مزاياها' : 'Tap any island to see its perks'}
      </div>

      {/* detail sheet */}
      {sel !== null && (() => {
        const tier = PC_TIERS[sel];
        const state = sel < curIdx ? 'owned' : sel === curIdx ? 'current' : 'locked';
        return (
          <div className="tr-sheet-back" onClick={() => setSel(null)}>
            <div className="tr-sheet" onClick={e => e.stopPropagation()}>
              <div className="tr-sheet-hero">
                <img src={img} alt="" style={{ objectPosition: TR_FOCUS[key][tier.id] }} />
                <span className="tr-sheet-lvl" style={{ background: tier.grad }}>{isAR ? 'المستوى' : 'LEVEL'} {sel + 1}</span>
                <button className="tr-sheet-close" onClick={() => setSel(null)} aria-label="Close"><TrIcon name="x" size={15} /></button>
              </div>
              <div className="tr-sheet-body">
                <h3>{isAR ? tier.name_ar : tier.name}</h3>
                <p className="tr-sheet-dwell">{isAR ? TR_DWELL[tier.id].ar : TR_DWELL[tier.id].en}</p>
                {state === 'owned'   && <span className="tr-sheet-state owned"><TrIcon name="check" size={13} />{isAR ? 'تم بلوغه' : 'Unlocked'}</span>}
                {state === 'current' && <span className="tr-sheet-state current"><TrIcon name="map-pin" size={13} />{isAR ? 'مستواك الحالي' : 'Your current tier'}</span>}
                {state === 'locked'  && <span className="tr-sheet-state locked"><TrIcon name="lock" size={13} />{isAR ? 'يُفتح عند ' + pcN(tier.min) + ' نقطة' : 'Unlocks at ' + pcN(tier.min) + ' PP'}</span>}
                <ul className="tr-sheet-perks">
                  {tier.perks.slice(0, 4).map((perk, j) => (
                    <li key={j}><TrIcon name="check" size={14} />{isAR ? perk.ar : perk.en}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        );
      })()}
    </section>
  );
}

Object.assign(window, { LoyTierRealm });
