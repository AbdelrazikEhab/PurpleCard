// Purple Cards — Loyalty Center v2: gamified XP, daily missions, level unlocks
const { useState: useLY, useEffect: useLYE } = React;

const pcN = (n) => Number(n).toLocaleString('en-US');
window.pcN = pcN;

/* ══ Animated bar ══ */
function LoyBar({ pct, grad, height = 12 }) {
  const [w, setW] = useLY(0);
  useLYE(() => { const id = setTimeout(() => setW(pct), 90); return () => clearTimeout(id); }, [pct]);
  return (
    <div className="loy-bar" style={{ height }}>
      <span className="loy-bar-fill" style={{ width: (w * 100) + '%', background: grad || 'var(--grad-brand)' }}></span>
    </div>
  );
}

/* ══ (LoyRing removed — duplicate progress pattern; LoyBar is the standard) ══ */

/* ══ Compact hero ══ */
function LoyHeroCompact({ member, onGoRewards, isSignedIn = true, onSignIn }) {
  const locked = !isSignedIn;
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  const tier = pcTierById(member.tierId);
  const tp   = pcTierProgress(member);
  const lvl  = pcLevelInfo(member);
  const tierName = isAR ? tier.name_ar : tier.name;
  const nextName = tp.next ? (isAR ? tp.next.name_ar : tp.next.name) : null;
  const mult = pcActiveMult(member);
  const xp   = locked ? 0 : pcXp(member);
  const worth = ((locked ? 0 : member.balance) / 200);
  const exp  = locked ? { warn: false } : pcExpiryInfo(member);
  const [nudge, setNudge] = useLY(false);
  const [actOpen, setActOpen] = useLY(false);
  const [actPos, setActPos] = useLY(null);
  const [hFilter, setHFilter] = useLY('all');
  const actBtnRef = React.useRef(null);

  const openActivity = () => {
    const r = actBtnRef.current && actBtnRef.current.getBoundingClientRect();
    if (r) setActPos({ top: r.bottom + 8, left: r.left, right: window.innerWidth - r.right });
    setActOpen(o => !o);
  };

  // close the activity panel on outside-click / Escape / scroll
  useLYE(() => {
    if (!actOpen) return;
    const onDoc = (e) => { if (!e.target.closest('.loy-hc-activity') && !e.target.closest('.loy-activity-panel')) setActOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setActOpen(false); };
    const onScroll = () => setActOpen(false);
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, true);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); window.removeEventListener('scroll', onScroll, true); };
  }, [actOpen]);
  useLYE(() => { window.lucide && window.lucide.createIcons(); }, [actOpen]);

  return (
    <section className={'loy-hero loy-hero-compact' + (locked ? ' is-guest' : '')}>
      <div className="loy-hero-aura" aria-hidden="true"></div>
      <div className="loy-hc-grid">
        <div className="loy-hc-main">
          <div className="loy-hc-who">
            <div
              key={locked ? 'lk' : tier.icon}
              className={'loy-hc-tier-badge' + (locked ? ' locked' : '')}
              style={locked ? undefined : { background: tier.grad }}
              onClick={locked ? () => { setNudge(true); setTimeout(() => setNudge(false), 420); onSignIn && onSignIn(); } : undefined}
              role={locked ? 'button' : undefined}
              tabIndex={locked ? 0 : undefined}
              aria-label={locked ? (isAR ? 'سجّل الدخول لبدء الكسب' : 'Sign in to start earning') : undefined}
              data-nudge={nudge ? '1' : undefined}
            >
              <i data-lucide={locked ? 'lock' : tier.icon}></i>
            </div>
            <div>
              <div className="loy-hc-greeting">
                {locked
                  ? (isAR ? 'أهلاً بك في ولاء بيربل' : 'Welcome to Purple Loyalty')
                  : (isAR ? `أهلاً ${member.name_ar}` : `Hey ${member.name}`)}
              </div>
              <div className="loy-hc-tier-name">
                {locked
                  ? (isAR ? 'لم تبدأ بعد' : 'Not started yet')
                  : (isAR ? `${tierName} · المستوى ${lvl.globalLevel}` : `${tierName} · Level ${lvl.globalLevel}`)}
              </div>
            </div>
          </div>
          {/* Purple Points — the spendable balance. Kept visually apart from XP. */}
          <div className="loy-bal-label"><i data-lucide="wallet"></i>{isAR ? 'نقاط بيربل' : 'Purple Points'}</div>
          <div className={'loy-balance' + (locked ? ' locked' : '')}>
            <span className="loy-balance-num">{locked ? '0' : pcN(member.balance)}</span>
            <span className="loy-balance-unit">{t('ppUnit')}</span>
          </div>
          <div className="loy-balance-sub">
            {locked
              ? (isAR ? 'لا رصيد بعد' : 'No points yet')
              : (isAR ? `قيمتها ${worth.toFixed(2)} ﷼` : `Worth SAR ${worth.toFixed(2)}`)}
          </div>
          {!locked && member.pendingPp > 0 && (
            <div className="loy-pending-note"><i data-lucide="clock"></i>
              {isAR ? `${pcN(member.pendingPp)} نقطة و ${pcN(member.pendingXp)} XP قيد التأكيد` : `${pcN(member.pendingPp)} points and ${pcN(member.pendingXp)} XP pending`}
            </div>
          )}
          {!locked && exp.warn && (
            <div className="loy-pending-note warn"><i data-lucide="alarm-clock"></i>
              {isAR ? `نقاطك تنتهي بعد ${exp.daysLeft} يوم — أي طلب يجدّدها` : `Your points expire in ${exp.daysLeft} days — any order renews them`}
            </div>
          )}
          {/* Redeem CTA (primary) + Activity (secondary) */}
          <div className="loy-hero-actions">
            {locked && (
              <div className="loy-offer">
                <span className="loy-offer-ic"><i data-lucide="gift"></i></span>
                <div className="loy-offer-txt">
                  <b>{isAR ? '100 نقطة ترحيبية' : '100 welcome points'}</b>
                  <span>{isAR ? 'تُضاف مع أول عملية شراء — مع XP لأول مستوى' : 'added on your first order — plus XP toward Level 1'}</span>
                </div>
              </div>
            )}
            {locked && (
              <button type="button" className="loy-hero-redeem" onClick={() => onSignIn && onSignIn()}>
                <i data-lucide="sparkles"></i>
                <span>{isAR ? 'ابدأ الكسب' : 'Start earning'}</span>
                <i data-lucide={isAR ? 'arrow-left' : 'arrow-right'} className="loy-hero-redeem-arr"></i>
              </button>
            )}
            {!locked && onGoRewards && (
              <button type="button" className="loy-hero-redeem" onClick={onGoRewards}>
                <i data-lucide="gift"></i>
                <span>{isAR ? 'استبدل نقاطك' : 'Redeem points'}</span>
                <i data-lucide={isAR ? 'arrow-left' : 'arrow-right'} className="loy-hero-redeem-arr"></i>
              </button>
            )}
            {!locked && <div className="loy-hc-activity">
              <button type="button" ref={actBtnRef} className={'loy-activity-btn' + (actOpen ? ' open' : '')}
                onClick={openActivity} aria-expanded={actOpen}
                aria-label={isAR ? 'السجل' : 'History'}>
                <i data-lucide="history"></i>
                <span>{isAR ? 'السجل' : 'History'}</span>
                <i data-lucide="chevron-down" className="loy-activity-caret"></i>
              </button>
              {actOpen && actPos && (
                <div className="loy-activity-panel" role="dialog" aria-label={isAR ? 'آخر النشاط' : 'Recent activity'}
                  style={isAR
                    ? { position: 'fixed', top: actPos.top, right: actPos.right }
                    : { position: 'fixed', top: actPos.top, left: actPos.left }}>
                  <div className="loy-activity-head">
                    <b>{isAR ? 'سجل الولاء' : 'Loyalty history'}</b>
                    <button type="button" className="loy-activity-close" onClick={() => setActOpen(false)} aria-label="Close"><i data-lucide="x"></i></button>
                  </div>
                  <div className="loy-hist-filters">
                    {[{id:'all',en:'All',ar:'الكل'},{id:'xp',en:'XP',ar:'XP'},{id:'pp',en:'Points',ar:'النقاط'},{id:'reward',en:'Rewards',ar:'المكافآت'},{id:'pending',en:'Pending',ar:'قيد التأكيد'}].map(f => (
                      <button key={f.id} type="button" className={'loy-hist-filter' + (hFilter === f.id ? ' active' : '')}
                        onClick={() => setHFilter(f.id)}>{isAR ? f.ar : f.en}</button>
                    ))}
                  </div>
                  <div className="loy-activity-list">
                    {PC_LOY_HISTORY.filter(ev =>
                      hFilter === 'all' ? true
                      : hFilter === 'xp' ? ev.xp !== 0
                      : hFilter === 'pp' ? ev.pp !== 0 && ev.kind !== 'reward'
                      : hFilter === 'reward' ? ev.kind === 'reward'
                      : ev.status === 'pending'
                    ).map(ev => {
                      const st = { confirmed:{en:'Confirmed',ar:'مؤكد'}, pending:{en:'Pending',ar:'قيد التأكيد'},
                        reversed:{en:'Reversed',ar:'مسترجع'}, redeemed:{en:'Redeemed',ar:'مستبدل'}, expired:{en:'Expired',ar:'منتهي'} }[ev.status];
                      return (
                        <div key={ev.id} className={'loy-hist-row st-' + ev.status}>
                          <span className="loy-xp-ev-icon"><i data-lucide={ev.icon}></i></span>
                          <div className="loy-hist-main">
                            <span className="loy-hist-title">{isAR ? ev.ar : ev.en}{ev.ref ? <em> {ev.ref}</em> : null}</span>
                            <span className="loy-hist-meta">
                              <span className={'loy-hist-status st-' + ev.status}>{isAR ? st.ar : st.en}</span>
                              <span className="loy-xp-ev-ago">{isAR ? ev.ago_ar : ev.ago_en}</span>
                            </span>
                          </div>
                          <div className="loy-hist-vals">
                            {ev.xp !== 0 && <span className={'loy-hist-xp' + (ev.xp < 0 ? ' neg' : '')}>{ev.xp > 0 ? '+' : ''}{pcN(ev.xp)} XP</span>}
                            {ev.pp !== 0 && <span className={'loy-hist-pp' + (ev.pp < 0 ? ' neg' : '')}>{ev.pp > 0 ? '+' : ''}{pcN(ev.pp)} {isAR ? 'نقطة' : 'PP'}</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>}
          </div>
        </div>
        {/* XP side — progression only. Deliberately separate from the PP balance. */}
        <div className="loy-hc-side">
          <div className="loy-hc-level-row">
            <span key={locked ? 'lk' : 'up'} className={'loy-hc-level-badge' + (locked ? ' locked' : '')} style={locked ? undefined : { background: tier.grad }}>
              <i data-lucide={locked ? 'lock' : 'chevrons-up'}></i>
              {locked ? (isAR ? 'المستوى 1 مقفل' : 'Level 1 locked') : (isAR ? `المستوى ${lvl.globalLevel}` : `Level ${lvl.globalLevel}`)}
            </span>
            <span className="loy-hc-level-tier">
              {locked ? (isAR ? 'تبدأ من هنا' : 'You start here') : (isAR ? `عضو ${tierName}` : `${tierName} member`)}
            </span>
          </div>
          {/* Level track — driven by XP, never by Purple Points */}
          <div className="loy-hc-prog-head">
            <span className="loy-hc-prog-label">
              {locked
                ? (isAR ? 'ابدأ من 0 XP' : 'Start from 0 XP')
                : (lvl.maxed
                  ? (isAR ? 'أعلى مستوى · تكسب بأقوى معدل 💎' : 'Top level · earning at the best rate 💎')
                  : (isAR ? `${pcN(lvl.toNext)} XP للمستوى ${lvl.globalLevel + 1} · +${pcN(pcLevelReward(lvl.globalLevel + 1))} نقطة` : `${pcN(lvl.toNext)} XP to Level ${lvl.globalLevel + 1} · +${pcN(pcLevelReward(lvl.globalLevel + 1))} points`))}
            </span>
            <span className="loy-hc-prog-pct">{locked ? '0%' : Math.round(lvl.pct * 100) + '%'}</span>
          </div>
          <div className={'loy-hc-bar' + (locked ? ' ghost' : '')}>
            {locked
              ? <div className="loy-ghost-track"><span className="loy-ghost-trace"></span></div>
              : <LoyBar pct={lvl.pct} grad="linear-gradient(90deg,#16C5D9,#BD66FF)" height={10} />}
          </div>
          {/* Tier horizon lives in the realm map below — the hero owns the level horizon only */}
          <div className="loy-hc-prog-ends">
            <span>{locked ? '0 XP' : `${pcN(Math.round(lvl.levelStart))} XP`}</span>
            <span>{locked ? '1,000 XP' : (lvl.maxed ? (isAR ? 'الأقصى' : 'Max') : `${pcN(Math.round(lvl.levelEnd))} XP`)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ══ Tab bar ══ */
function LoyTabs({ tab, setTab, lang }) {
  const isAR = lang === 'ar';
  const tabs = [
    { id: 'overview',     icon: 'layout-dashboard', en: 'Overview',     ar: 'نظرة عامة' },
    { id: 'rewards',      icon: 'gift',              en: 'Rewards',      ar: 'المكافآت' },
    { id: 'earn',         icon: 'zap',               en: 'How to Earn',  ar: 'طرق الكسب' },
    { id: 'achievements', icon: 'trophy',            en: 'Achievements', ar: 'المهام' },
  ];
  return (
    <div className="loy-tabs">
      {tabs.map(tb => (
        <button key={tb.id} className={'loy-tab' + (tab === tb.id ? ' active' : '')} onClick={() => setTab(tb.id)}>
          <i data-lucide={tb.icon}></i><span>{isAR ? tb.ar : tb.en}</span>
        </button>
      ))}
    </div>
  );
}

/* ══ Daily Missions — completed ONLY by real order events, never by button clicks ══ */
const PC_MISSIONS_LS = () => 'pc-missions-' + new Date().toISOString().slice(0, 10);
function LoyDailyMissions({ isAR, onShop, locked = false, onSignIn }) {
  const [done, setDone] = useLY(() => {
    try { return JSON.parse(localStorage.getItem(PC_MISSIONS_LS())) || {}; } catch (e) { return {}; }
  });

  // verify missions against the real order event
  useLYE(() => {
    const onOrder = (e) => {
      const d = (e && e.detail) || {};
      setDone(prev => {
        const next = { ...prev, dm1: true };
        const gaming = (d.brands || []).some(b => /playstation|psn|xbox/.test(b)) || (d.cats || []).some(c => /gaming|games/.test(c));
        if (gaming) next.dm2 = true;
        if ((d.sar || 0) >= 50) next.dm3 = true;
        localStorage.setItem(PC_MISSIONS_LS(), JSON.stringify(next));
        return next;
      });
    };
    window.addEventListener('pc:order-placed', onOrder);
    return () => window.removeEventListener('pc:order-placed', onOrder);
  }, []);

  // Hours until midnight reset
  const now  = new Date();
  const msLeft = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now;
  const hLeft  = Math.floor(msLeft / 3600000);
  const mLeft  = Math.floor((msLeft % 3600000) / 60000);
  const resetLabel = isAR ? `تتجدد بعد ${hLeft}س ${mLeft}د` : `New missions in ${hLeft}h ${mLeft}m`;

  const complete = (id) => setDone(d => ({ ...d, [id]: true })); // kept for admin/demo use only
  const allDone  = !locked && PC_DAILY_MISSIONS.every(m => done[m.id]);

  return (
    <section className="loy-sec">
      <div className="loy-sec-head">
        <div>
          <h2 style={{ margin: '2px 0 0' }}>{isAR ? 'المهام اليومية' : 'Daily Missions'}</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--fg-3)' }}>
            {isAR ? 'اختيارية تماماً — كل مهمة تعطيك XP ونقاط بيربل' : 'Completely optional — each one gives you XP and Purple Points'}
          </p>
        </div>
        <div className="loy-mission-timer">
          <i data-lucide="clock"></i>{resetLabel}
        </div>
      </div>

      <div className="loy-store-grid loy-missions-list">
        {PC_DAILY_MISSIONS.map(mission => {
          const isDone = !locked && !!done[mission.id];
          const can = locked || !isDone;
          return (
            <div key={mission.id} className={'loy-reward' + (isDone ? ' is-done' : '') + (locked ? ' is-guest' : '')}>
              <div key={isDone ? 'done' : mission.icon} className="loy-reward-art" style={{ background: isDone ? 'rgba(21,184,134,.15)' : 'linear-gradient(150deg,#F6F1FE,#E7D8FC)' }}>
                <i data-lucide={isDone ? 'check' : mission.icon}></i>
              </div>
              <div className="loy-reward-body">
                <b className="loy-reward-name">{isAR ? mission.ar : mission.en}</b>
                <span className="loy-reward-val muted">{isAR ? mission.desc_ar : mission.desc_en}</span>
                <div className="loy-dual">
                  <span className="loy-dual-xp"><span className="pc-xp-ico"></span>+{mission.xp} XP</span>
                  <span className="loy-dual-pp"><i data-lucide="wallet"></i>+{mission.pp} {isAR ? 'نقطة' : 'PP'}</span>
                </div>
                <button
                  className={'loy-reward-btn solo' + (can ? '' : ' disabled')}
                  disabled={!can}
                  onClick={() => (locked ? (onSignIn && onSignIn()) : (!isDone && onShop && onShop()))}>
                  <span className="loy-reward-cta">
                    {locked ? (isAR ? 'سجّل الدخول' : 'Sign in') : isDone ? (isAR ? 'مكتملة ✓' : 'Done ✓') : (isAR ? 'تسوَّق' : 'Shop')}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {allDone && (
        <div className="loy-missions-complete">
          <i data-lucide="party-popper"></i>
          {isAR ? 'خلّصت مهام اليوم 🎉 تعال بكرة لمهام جديدة.' : 'All missions done today! 🎉 New ones tomorrow.'}
        </div>
      )}
    </section>
  );
}

/* ══ Seasonal quests — optional long-horizon goals, XP + PP, no pressure ══ */
function LoyQuests({ isAR, locked = false, onSignIn, onShop }) {
  const fmt = (d) => new Date(d).toLocaleDateString(isAR ? 'ar-SA' : 'en-GB', { day: 'numeric', month: 'short' });
  return (
    <section className="loy-sec">
      <div className="loy-sec-head">
        <div>
          <h2 style={{ margin: 0 }}>{isAR ? 'مهام الموسم' : 'Seasonal Quests'}</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--fg-3)' }}>
            {isAR ? 'اختيارية — خذ وقتك فيها' : 'Optional — take your time with these'}
          </p>
        </div>
      </div>
      <div className="loy-store-grid loy-quests">
        {PC_QUESTS.map(q => {
          const cur = locked ? 0 : q.cur;
          const done = cur >= q.target;
          return (
            <div key={q.id} className={'loy-reward loy-quest' + (done ? ' is-done' : '') + (locked ? ' is-guest' : '')}>
              <span className="loy-reward-tag lim">{isAR ? `ينتهي ${fmt(q.ends)}` : `Ends ${fmt(q.ends)}`}</span>
              <div key={done ? 'done' : q.icon} className="loy-reward-art" style={{ background: done ? 'rgba(21,184,134,.15)' : 'linear-gradient(150deg,#F6F1FE,#E7D8FC)' }}>
                <i data-lucide={done ? 'check' : q.icon}></i>
              </div>
              <div className="loy-reward-body">
                <b className="loy-reward-name">{isAR ? q.name_ar : q.name}</b>
                <span className="loy-reward-val muted">{isAR ? q.desc_ar : q.desc}</span>
                <div className="loy-quest-prog">
                  <LoyBar pct={Math.min(1, cur / q.target)} grad={done ? 'linear-gradient(90deg,#15B886,#16C5D9)' : 'var(--grad-brand)'} height={7} />
                  <small dir="ltr">{done ? (isAR ? 'مكتملة' : 'Completed') : `${cur} / ${q.target}`}</small>
                </div>
                <div className="loy-dual">
                  <span className="loy-dual-xp"><span className="pc-xp-ico"></span>+{pcN(q.xp)} XP</span>
                  <span className="loy-dual-pp"><i data-lucide="wallet"></i>+{pcN(q.pp)} {isAR ? 'نقطة' : 'PP'}</span>
                </div>
                <button className="loy-reward-btn solo" onClick={() => (locked ? (onSignIn && onSignIn()) : (onShop && onShop()))}>
                  <span className="loy-reward-cta">
                    {locked ? (isAR ? 'سجّل الدخول' : 'Sign in') : done ? (isAR ? 'مكتملة ✓' : 'Completed ✓') : (isAR ? 'تسوّق' : 'Shop')}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ══ Earn Action Board ══ */
function LoyEarnGrid({ isAR, member, onShop, onGoProfile, locked = false, onSignIn }) {
  const [claimed, setClaim] = useLY(new Set());
  const nextStreak = member && PC_STREAKS.find(s => member.streakMonths < s.months);

  const actions = [
    { id: 'purchase', icon: 'shopping-bag', grad: 'linear-gradient(135deg,#F5A524,#A86A00)',
      xp: isAR ? '1 XP / ﷼' : '1 XP / SAR', pp: '1' + (isAR ? ' نقطة / ﷼' : ' PP / SAR'),
      en: 'Every Purchase',   ar: 'كل عملية شراء',
      desc_en: 'One riyal earns one XP, plus points at your tier rate', desc_ar: 'كل ريال = XP واحد، ونقاط بمعدل مرتبتك',
      btn_en: 'Shop Now',    btn_ar: 'تسوَّق الآن', act: 'shop',    recurring: true },
    { id: 'streak', icon: 'flame', grad: 'linear-gradient(135deg,#F5455C,#9E1226)',
      xp: nextStreak ? `+${pcN(nextStreak.xp)} XP` : '✓',
      pp: nextStreak ? `+${pcN(nextStreak.bonus)} ${isAR ? 'نقطة' : 'PP'}` : (isAR ? 'كل المكافآت' : 'all earned'),
      en: 'Purchase Streak',  ar: 'ستريك الشراء',
      desc_en: nextStreak ? `One-time bonus at ${nextStreak.months} months in a row` : 'Every milestone earned', desc_ar: nextStreak ? `مكافأة لمرة واحدة عند ${nextStreak.months} أشهر متتالية` : 'خلّصت كل المراحل',
      btn_en: 'Shop Now',    btn_ar: 'تسوَّق الآن', act: 'shop',    recurring: true },
    { id: 'referral', icon: 'user-plus', grad: 'linear-gradient(135deg,#16C5D9,#0B6E7C)',
      xp: '+250 XP', pp: isAR ? '+500 نقطة' : '+500 PP',
      en: 'Refer a Friend',   ar: 'ادعُ صديق',
      desc_en: 'Rewarded when your friend completes their first order', desc_ar: 'توصلك لما صديقك يكمّل أول طلب',
      btn_en: 'Invite',      btn_ar: 'ادعُ',          act: 'copy' },
    { id: 'birthday', icon: 'cake', grad: 'linear-gradient(135deg,#F2469D,#9C175F)',
      xp: '+250 XP', pp: isAR ? '+500 نقطة' : '+500 PP',
      en: 'Birthday Gift',    ar: 'هدية الميلاد',
      desc_en: 'A yearly gift on your birthday',           desc_ar: 'هدية سنوية في عيد ميلادك',
      btn_en: 'Add Birthday', btn_ar: 'أضف ميلادك',  act: 'profile' },
    { id: 'daily', icon: 'calendar-check', grad: 'linear-gradient(135deg,#16C79A,#0A6F55)',
      xp: '+10 XP', pp: isAR ? '+10 نقطة' : '+10 PP',
      en: 'Daily Login',      ar: 'دخول يومي',
      desc_en: 'Free every day — no purchase needed',      desc_ar: 'مجاناً كل يوم — بدون شراء',
      btn_en: 'Claimed ✓',   btn_ar: 'تم ✓',          act: 'claimed', recurring: true },
    { id: 'profile', icon: 'user-round-check', grad: 'linear-gradient(135deg,#7518D6,#410B7A)',
      xp: '+200 XP', pp: '+' + ((window.PROF_STEPS || []).reduce((s, x) => s + x.pp, 0) || 425) + (isAR ? ' نقطة' : ' PP'),
      en: 'Complete Profile', ar: 'كمّل ملفك',
      desc_en: 'Fill your info once for a one-time bonus',          desc_ar: 'أكمل معلوماتك مرة واحدة وخذ مكافأة',
      btn_en: 'Go to Profile', btn_ar: 'اكمل ملفك',  act: 'profile' },
    { id: 'review', icon: 'message-square-heart', grad: 'linear-gradient(135deg,#2D7FF9,#103E92)',
      xp: '+30 XP', pp: isAR ? '+25 نقطة' : '+25 PP',
      en: 'Leave a Review',   ar: 'اكتب تقييم',
      desc_en: 'Rate any product you bought',       desc_ar: 'قيّم أي منتج اشتريته',
      btn_en: 'Review Now',  btn_ar: 'قيّم الآن',     act: 'shop',    recurring: true },
    { id: 'first', icon: 'badge-check', grad: 'linear-gradient(135deg,#F5A524,#E8820E)',
      xp: '+250 XP', pp: isAR ? '+100 نقطة' : '+100 PP',
      en: 'First Order',      ar: 'أول طلب',
      desc_en: 'A welcome boost on your first buy',   desc_ar: 'دفعة ترحيب على أول طلب',
      btn_en: 'Earned ✓',    btn_ar: 'تم ✓',          act: 'claimed' },
  ];

  const handleAct = (a) => {
    if (locked) { onSignIn && onSignIn(); return; }
    if (a.act === 'shop')    onShop && onShop();
    if (a.act === 'profile') onGoProfile && onGoProfile();
    if (a.act === 'copy')    navigator.clipboard && navigator.clipboard.writeText('FAISAL-PC').catch(()=>{});
    if (a.act === 'copy' || a.act === 'shop') setClaim(s => new Set([...s, a.id]));
  };

  return (
    <section className="loy-sec">
      <div className="loy-sec-head" style={{ marginBottom: 16 }}>
        <div>
          <h2 style={{ margin: 0 }}>{isAR ? 'طرق الكسب' : 'Ways to Earn'}</h2>
        </div>
        <p style={{ margin: 0, fontSize: 13.5, color: 'var(--fg-3)' }}>
          {isAR ? 'XP ترفع مستواك، ونقاط بيربل تستبدلها بمكافآت' : 'XP raises your level · Purple Points unlock rewards'}
        </p>
      </div>

      <div className="loy-store-grid loy-action-board">
        {actions.map(a => {
          const isDone    = !locked && (a.act === 'claimed' || claimed.has(a.id));
          const isShop    = a.act === 'shop';
          const canAct    = locked ? true : !(a.act === 'claimed' || (isDone && !isShop));
          return (
            <div key={a.id} className={'loy-reward' + (isDone ? ' is-done' : '') + (locked ? ' is-guest' : '')}>
              {a.recurring
                ? <span className="loy-reward-tag lim">{isAR ? 'متكرر' : 'Recurring'}</span>
                : <span className="loy-reward-tag hot">{isAR ? 'مرة واحدة' : 'One-time'}</span>}
              <div key={isDone && a.act !== 'claimed' ? 'done' : a.icon} className="loy-reward-art" style={{ background: isDone ? 'rgba(21,184,134,.15)' : a.grad }}>
                <i data-lucide={isDone && a.act !== 'claimed' ? 'check' : a.icon} className="on-grad"></i>
              </div>
              <div className="loy-reward-body">
                <b className="loy-reward-name">{isAR ? a.ar : a.en}</b>
                <span className="loy-reward-val muted">{isAR ? a.desc_ar : a.desc_en}</span>
                <div className="loy-dual">
                  <span className="loy-dual-xp"><span className="pc-xp-ico"></span>{a.xp}</span>
                  <span className="loy-dual-pp"><i data-lucide="wallet"></i>{a.pp}</span>
                </div>
                <button
                  className={'loy-reward-btn solo' + (canAct ? '' : ' disabled')}
                  disabled={!canAct}
                  onClick={() => handleAct(a)}>
                  <span className="loy-reward-cta">
                    {locked ? (isAR ? 'سجّل الدخول' : 'Sign in') : (isAR ? a.btn_ar : a.btn_en)}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ══ XP vs Purple Points — the one explainer every user must be able to read in 5s ══ */
function LoyRules({ isAR, member, locked = false }) {
  const tier  = pcTierById(member.tierId);
  const worth = ((locked ? 0 : member.balance) / 200);
  const lvl   = pcLevelInfo(locked ? { ...member, xp: 0, tierId: 'bronze' } : member);
  return (
    <div className="loy-two-currency">
      <div className="loy-cur loy-cur-xp">
        <span className="loy-cur-ic"><span className="pc-xp-ico"></span></span>
        <div className="loy-cur-txt">
          <small>XP</small>
          <b>{isAR ? 'ترفع مستواك' : 'Raises your level'}</b>
          <span>{isAR
            ? `ريال واحد = XP واحد · ما تنصرف ولا تنتهي`
            : `1 SAR = 1 XP · can't be spent, never expires`}</span>
        </div>
        <div className="loy-cur-now">{locked ? '0 XP' : `${pcN(pcXp(member))} XP`}</div>
      </div>
      <div className="loy-cur-plus"><i data-lucide="plus"></i></div>
      <div className="loy-cur loy-cur-pp">
        <span className="loy-cur-ic"><i data-lucide="wallet"></i></span>
        <div className="loy-cur-txt">
          <small>{isAR ? 'نقاط بيربل' : 'Purple Points'}</small>
          <b>{isAR ? 'تستبدلها بمكافآت' : 'Unlock rewards'}</b>
          <span>{isAR ? `200 نقطة = 1 ﷼` : `200 points = SAR 1`}</span>
        </div>
        <div className="loy-cur-now">{locked ? '0' : `≈ ${worth.toFixed(2)} ${isAR ? '﷼' : 'SAR'}`}</div>
      </div>
    </div>
  );
}

/* ══ FAQ accordion — answers redemption / expiry / transfer questions in one place ══ */
const PC_FAQ = [
  { q_en: 'What is the difference between XP and Purple Points?', q_ar: 'وش الفرق بين XP ونقاط بيربل؟',
    a_en: 'XP raises your level and tier — it cannot be spent and never expires. Purple Points are what you spend in the rewards store, where 200 points equals SAR 1. You earn both on the same order.',
    a_ar: 'XP ترفع مستواك ومرتبتك — ما تنصرف ولا تنتهي. ونقاط بيربل هي اللي تستبدلها في متجر المكافآت، كل 200 نقطة = 1 ريال. وتاخذ الاثنين من نفس الطلب.' },
  { q_en: 'How much XP do I earn?', q_ar: 'كم XP اكسب؟',
    a_en: 'One eligible riyal equals one XP — always, at every tier. Missions, achievements, referrals, streaks and seasonal quests give extra XP on top.',
    a_ar: 'كل ريال = XP واحد، دايماً وفي كل المراتب. والمهام والإنجازات والدعوات والستريك تعطيك XP إضافي.' },
  { q_en: 'How many Purple Points do I earn?', q_ar: 'كم نقطة بيربل اكسب؟',
    a_en: 'Half a point per riyal at Bronze, multiplied by your tier rate — up to 1.5 points per riyal at VIP. Your tier only changes points, never XP.',
    a_ar: 'نص نقطة لكل ريال في البرونز، مضروبة في معدل مرتبتك — لغاية 1.5 نقطة في النخبة. مرتبتك تغير النقاط فقط، ما تغير XP.' },
  { q_en: 'Does redeeming rewards lower my level?', q_ar: 'هل استبدال المكافآت ينزّل مستواي؟',
    a_en: 'No. Spending Purple Points only lowers your points balance. Your XP, level and tier stay exactly where they are.',
    a_ar: 'لا. صرف النقاط ينقص رصيد النقاط فقط. XP ومستواك ومرتبتك يبقون زي ما هم.' },
  { q_en: 'When are my rewards confirmed?', q_ar: 'متى تتأكد مكافآتي؟',
    a_en: 'After your order completes. Until then they show as pending and do not count toward your level. If an order is cancelled or refunded, the related XP and points are reversed and you will see it in your history.',
    a_ar: 'بعد ما يكتمل طلبك. قبل كدا تظهر «قيد التأكيد» وما تحتسب لمستواك. وإذا انلغى الطلب أو استرجعت، ترجع الـ XP والنقاط وتشوفها في السجل.' },
  { q_en: 'Do my points expire?', q_ar: 'هل تنتهي صلاحية نقاطي؟',
    a_en: 'Purple Points stay valid as long as your account is active — one order every 12 months keeps them. XP never expires.',
    a_ar: 'نقاط بيربل تبقى صالحة طالما حسابك نشط — طلب واحد كل 12 شهر يحفظها. أما XP فما تنتهي أبداً.' },
  { q_en: 'What is my level number?', q_ar: 'وش يعني رقم المستوى؟',
    a_en: 'There are 25 levels, five inside each tier. Every level-up pays Purple Points — 100 at Level 1, rising to 1,000 at Level 25 — so there is always a nearby reward. The bigger perks come from your tier.',
    a_ar: 'في 25 مستوى، خمسة داخل كل مرتبة. وكل مستوى توصله يعطيك نقاط بيربل — 100 نقطة في المستوى 1 وتوصل 1,000 في المستوى 25 — فدايماً في مكافأة قريبة. والمزايا الأكبر تجي من مرتبتك.' },
  { q_en: 'What happens after Level 25?', q_ar: 'وش يصير بعد المستوى 25؟',
    a_en: 'Level 25 is the last level, but nothing stops. You stay VIP permanently, keep earning the full 1 point per riyal, and keep every VIP perk — there is just no higher number left to reach.',
    a_ar: 'المستوى 25 هو الأخير، لكن ما يوقف شي. تبقى في النخبة دائماً، وتكسب نقطة كاملة على كل ريال، وكل مزايا النخبة تستمر — بس ما في رقم أعلى توصله.' },
  { q_en: 'Can my tier go down?', q_ar: 'هل تنزل مرتبتي؟',
    a_en: 'No — tiers are based on your lifetime XP, so once you reach one it is yours to keep. Breaking a streak does not take it away either.',
    a_ar: 'لا — المراتب تعتمد على XP التراكمي، فأي مرتبة توصلها تبقى لك. ولو انقطع الستريك ما تروح.' },
  { q_en: 'Can I transfer points to someone else?', q_ar: 'هل أقدر أحوّل نقاطي لشخص آخر؟',
    a_en: 'Points are tied to your account and can’t be transferred, but rewards you redeem — like gift cards — can be shared freely.',
    a_ar: 'النقاط مرتبطة بحسابك ولا يمكن تحويلها، لكن المكافآت التي تستبدلها — مثل بطاقات الهدايا — تقدر تشاركها بحرية.' },
];
/* ══ Three-step intro — dismissible, re-openable from the FAQ head ══ */
function LoyIntro({ isAR, open, onClose }) {
  // Every other lucide-icon section here (LoyLevelUp, LoyTierRealm2, the tabs)
  // re-stamps its own icons on mount/change; this one didn't, so if the global
  // no-deps pass in index.html ever throws on an unrelated icon elsewhere in the
  // DOM (aborting that pass early) or simply hasn't re-run since this section
  // first painted, these three icons are left as raw <i> tags — invisible.
  // try/catch so a bad icon elsewhere can never take these down either.
  useLYE(() => { try { window.lucide && window.lucide.createIcons(); } catch (e) {} }, [open]);
  if (!open) return null;
  const steps = [
    { icon: 'shopping-bag', n: '1', en: 'Shop and earn', ar: 'تسوّق واكسب',
      d_en: 'Every completed order gives you XP and Purple Points.', d_ar: 'كل طلب مكتمل يعطيك XP ونقاط بيربل.' },
    { icon: 'chevrons-up',  n: '2', en: 'Level up',      ar: 'ارفع مستواك',
      d_en: 'XP raises your level — every level-up pays 100 up to 1,000 points.', d_ar: 'XP ترفع مستواك — وكل مستوى يعطيك من 100 لـ 1,000 نقطة.' },
    { icon: 'gift',         n: '3', en: 'Choose rewards', ar: 'اختر مكافأتك',
      d_en: 'Spend Purple Points in the rewards store.', d_ar: 'اصرف نقاط بيربل في متجر المكافآت.' },
  ];
  const stepIcons = {
    'shopping-bag': <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4M3 6h18M16 10a4 4 0 0 1-8 0"/>,
    'chevrons-up': <path d="M17 11 12 6 7 11M17 18 12 13 7 18"/>,
    'gift': <path d="M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7ZM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7Z"/>,
  };
  return (
    <div className="loy-intro">
      <button type="button" className="loy-intro-x" onClick={onClose} aria-label={isAR ? 'إغلاق' : 'Close'}><i data-lucide="x"></i></button>
      <div className="loy-intro-head">
        <b>{isAR ? 'كيف يشتغل النظام' : 'How it works'}</b>
        <span>{isAR ? 'XP ترفع مستواك، ونقاط بيربل تستبدلها بمكافآت.' : 'XP raises your level. Purple Points unlock rewards.'}</span>
      </div>
      <div className="loy-intro-steps">
        {steps.map(s => (
          <div className="loy-intro-step" key={s.n}>
            <span className="loy-intro-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{stepIcons[s.icon]}</svg><em className="loy-intro-n">{s.n}</em></span>
            <div><b>{isAR ? s.ar : s.en}</b><span>{isAR ? s.d_ar : s.d_en}</span></div>
          </div>
        ))}
      </div>    </div>
  );
}

/* ══ Level-up / tier-up celebration — short, dismissible, never blocking ══ */
function LoyLevelUp({ isAR }) {
  const [ev, setEv] = useLY(null);
  useLYE(() => {
    const on = (e) => setEv((e && e.detail) || {});
    window.addEventListener('pc:level-up', on);
    return () => window.removeEventListener('pc:level-up', on);
  }, []);
  useLYE(() => { if (ev) window.lucide && window.lucide.createIcons(); }, [ev]);
  if (!ev) return null;
  const tierUp = !!ev.tierName;
  return (
    <div className="loy-levelup" role="status">
      <span className="loy-levelup-ic"><i data-lucide={tierUp ? 'trophy' : 'chevrons-up'}></i></span>
      <div className="loy-levelup-txt">
        <b>{tierUp
          ? (isAR ? `أهلاً بك في ${ev.tierName}` : `Welcome to ${ev.tierName}`)
          : (isAR ? `وصلت المستوى ${ev.level}!` : `Level ${ev.level} reached!`)}</b>
        <span>{isAR ? `+${pcN(ev.pp || 0)} نقطة انضافت لرصيدك` : `+${pcN(ev.pp || 0)} points added to your balance`}</span>
      </div>
      <button type="button" className="loy-levelup-x" onClick={() => setEv(null)} aria-label={isAR ? 'إغلاق' : 'Dismiss'}><i data-lucide="x"></i></button>
    </div>
  );
}

/* ══ Level ladder — all 25 levels as a plain, scannable list (the map is the scenic
   view; this is the reference view). Grouped by tier, current level auto-scrolled. ══ */
function LoyLevelLadder({ member, isAR, locked = false }) {
  const lvl = pcLevelInfo(locked ? { ...member, xp: 0, tierId: 'bronze' } : member);
  const xp  = locked ? 0 : pcXp(member);
  const [openTier, setOpenTier] = useLY(null);
  useLYE(() => { window.lucide && window.lucide.createIcons(); }, [openTier]);
  return (
    <section className="loy-sec">
      <div className="loy-sec-head">
        <div>
          <h2 style={{ margin: 0 }}>{isAR ? 'كل المستويات' : 'All levels'}</h2>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--fg-3)' }}>
            {isAR ? `25 مستوى · المكافأة تزيد من 100 لـ 1,000 نقطة كل ما طلعت` : `25 levels · the reward grows from 100 to 1,000 points as you climb`}
          </p>
        </div>
      </div>
      <div className="loy-ladder">
        {PC_TIERS.map((t, ti) => {
          const tNext = pcNextTier(t);
          const step  = tNext ? (tNext.min - t.min) / PC_LEVELS_PER_TIER : PC_VIP_LEVEL_SPAN;
          const open  = openTier === t.id;
          const reached = !locked && xp >= t.min;
          return (
            <div key={t.id} className={'loy-ladder-tier' + (open ? ' open' : '') + (reached ? ' reached' : '')}>
              <button type="button" className="loy-ladder-head" onClick={() => setOpenTier(open ? null : t.id)}>
                <span key={t.icon} className="loy-ladder-badge" style={{ background: t.grad, opacity: reached ? 1 : .45 }}><i data-lucide={t.icon}></i></span>
                <span className="loy-ladder-htxt">
                  <b>{isAR ? t.name_ar : t.name}</b>
                  <small>{isAR ? `المستويات ${t.levels}` : `Levels ${t.levels}`}</small>
                </span>
                <span className="loy-ladder-hxp">{pcN(t.min)} XP</span>
                <span key={open ? 'up' : 'down'} className="loy-ladder-chev"><i data-lucide={open ? 'chevron-up' : 'chevron-down'}></i></span>
              </button>
              {open && (
                <div className="loy-ladder-rows">
                  {Array.from({ length: PC_LEVELS_PER_TIER }).map((_, k) => {
                    const g    = ti * PC_LEVELS_PER_TIER + k + 1;
                    const atXp = Math.round(t.min + k * step);
                    const st   = locked ? 'locked' : g < lvl.globalLevel ? 'done' : g === lvl.globalLevel ? 'current' : 'locked';
                    return (
                      <div key={g} className={'loy-ladder-row ' + st}>
                        <span key={st} className="loy-ladder-dot">{st === 'done' ? <i data-lucide="check"></i> : st === 'locked' ? <i data-lucide="lock"></i> : g}</span>
                        <span className="loy-ladder-name">{isAR ? `المستوى ${g}` : `Level ${g}`}</span>
                        <span className="loy-ladder-meta">
                          <span className="loy-ladder-xp" title={isAR ? 'الخبرة المطلوبة للوصول لهذا المستوى' : 'XP required to reach this level'}>{pcN(atXp)} XP</span>
                          <span className="loy-ladder-pp" title={isAR ? 'هدية عند الوصول لهذا المستوى' : 'Gift for reaching this level'}><i data-lucide="gift" style={{ width: 11, height: 11 }}></i>+{pcN(pcLevelReward(g))} {isAR ? 'نقطة' : 'PP'}</span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function LoyFaq({ isAR, onShowIntro }) {
  const [open, setOpen] = useLY(() => window.innerWidth >= 768 ? 0 : -1);
  return (
    <section className="loy-sec loy-faq">
      <div className="loy-sec-head">
        <div><h2 style={{ margin: 0 }}>{isAR ? 'الأسئلة الشائعة' : 'Common questions'}</h2></div>
        {onShowIntro && (
          <button type="button" className="loy-faq-intro-btn" onClick={onShowIntro}>
            <i data-lucide="help-circle"></i>{isAR ? 'اعرض الشرح مرة ثانية' : 'Show the intro again'}
          </button>
        )}
      </div>
      <div className="loy-faq-list">
        {PC_FAQ.map((f, i) => {
          const isOpen = open === i;
          return (
            <div className={'loy-faq-item' + (isOpen ? ' open' : '')} key={i}>
              <button className="loy-faq-q" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen}>
                <span>{isAR ? f.q_ar : f.q_en}</span>
                <i data-lucide="chevron-down" className="loy-faq-chev"></i>
              </button>
              <div className="loy-faq-a" style={{ maxHeight: isOpen ? 240 : 0 }}>
                <p>{isAR ? f.a_ar : f.a_en}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ══ Main controller ══ */
function LoyaltyCenter({ onBack, onToast, onShop, onRewardRedeemed, onGoProfile, isSignedIn = true, onSignIn }) {
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  const [tab,     setTab]     = useLY('overview');
  const [member,  setMemberRaw]  = useLY(() => (isSignedIn ? { ...PC_MEMBER } : pcGuestMember()));
  // keep the global member in sync so the header pill & every other surface show the same balance
  const setMember = (fn) => setMemberRaw(m => {
    const next = typeof fn === 'function' ? fn(m) : fn;
    Object.assign(window.PC_MEMBER, next);
    window.dispatchEvent(new CustomEvent('pc:member-updated'));
    return next;
  });
  const [claimed, setClaimed] = useLY({});
  // Re-seed on sign-in/out: a useState initialiser only runs at mount, so without
  // this the chrome unlocks while the data stays guest (or vice versa).
  const firstSeed = React.useRef(true);
  useLYE(() => {
    if (firstSeed.current) { firstSeed.current = false; return; }
    setMemberRaw(isSignedIn ? { ...PC_MEMBER } : pcGuestMember());
  }, [isSignedIn]);
  const [introOpen, setIntroOpen] = useLY(() => {
    try { return localStorage.getItem('pc-loy-intro-seen') !== '1'; } catch (e) { return true; }
  });
  const closeIntro = () => { setIntroOpen(false); try { localStorage.setItem('pc-loy-intro-seen', '1'); } catch (e) {} };

  // Single XP/PP application path. Grants the level-up reward for EVERY level
  // crossed (a large order can cross more than one) and fires the celebration.
  const applyGain = (m, addXp, addPp) => {
    const before = pcLevelInfo(m);
    const xp = pcXp(m) + addXp;
    const next = { ...m, xp, lifetime: xp, tierId: pcTierByPoints(xp).id };
    const after = pcLevelInfo(next);
    const levelsGained = Math.max(0, after.globalLevel - before.globalLevel);
    // Pay each level crossed at ITS own rate, not the final one.
    let levelPp = 0;
    for (let L = before.globalLevel + 1; L <= after.globalLevel; L++) levelPp += pcLevelReward(L);
    next.balance = m.balance + addPp + levelPp;
    if (levelsGained > 0) {
      const tierUp = after.tier.id !== before.tier.id;
      setTimeout(() => window.dispatchEvent(new CustomEvent('pc:level-up', { detail: {
        level: after.globalLevel,
        levels: levelsGained,
        pp: levelPp,
        tierName: tierUp ? (isAR ? after.tier.name_ar : after.tier.name) : null,
        mult: after.tier.mult,
      } })), 400);
    }
    return next;
  };

  // Confirmed order → award XP + PP, re-derive tier, celebrate a level or tier up.
  useLYE(() => {
    const onOrder = (e) => {
      const sar = ((e && e.detail && e.detail.sar) || 0);
      if (!sar) return;
      setMember(m => {
        const gain = pcEarnPreview(sar, m);
        return applyGain(m, gain.xp, gain.pp);
      });
    };
    window.addEventListener('pc:order-placed', onOrder);
    return () => window.removeEventListener('pc:order-placed', onOrder);
  }, [isAR]);

  // re-render lucide icons whenever the active tab changes
  useLYE(() => { window.lucide && window.lucide.createIcons(); }, [tab]);

  const claimAch = (a, e) => {
    if (claimed[a.id] || !a.done) return;
    setClaimed(c => ({ ...c, [a.id]: true }));
    setMember(m => applyGain(m, a.xp || 0, a.reward));
    if (e && window.pcConfetti) window.pcConfetti(e.clientX, e.clientY, 90);
    onToast && onToast(t('claimedToast'));
  };
  const redeem = (r, code) => {
    if (member.balance < r.cost) return;
    setMember(m => ({ ...m, balance: m.balance - r.cost, redeemed: m.redeemed + r.cost }));
    onRewardRedeemed && onRewardRedeemed(r, code);
  };

  return (
    <div className="pc-wrap loy-page">
      <div className="sc-breadcrumb">
        <button className="sc-back" onClick={onBack}>
          <i data-lucide={isAR ? 'arrow-right' : 'arrow-left'} style={{ width: 18, height: 18 }}></i>
          {t('backToHome')}
        </button>
        <span className="sc-crumb-sep">/</span>
        <span className="sc-crumb sc-crumb-active">{t('loyaltyTitle')}</span>
      </div>

      <LoyHeroCompact member={member} isSignedIn={isSignedIn} onSignIn={onSignIn}
        onGoRewards={() => { setTab('rewards'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
      <LoyLevelUp isAR={isAR} />
      <LoyTabs tab={tab} setTab={setTab} lang={lang} />

      {tab === 'overview' && (
        <>
          <LoyIntro isAR={isAR} open={introOpen} onClose={closeIntro} />
          <LoyRules isAR={isAR} member={member} locked={!isSignedIn} />
          <LoyTierRealm2 member={member} showAdmin={true} locked={!isSignedIn} />
          <LoyLevelLadder member={member} isAR={isAR} locked={!isSignedIn} />
          <LoyFaq isAR={isAR} onShowIntro={introOpen ? null : () => setIntroOpen(true)} />
        </>
      )}

      {tab === 'earn' && (
        <>
          <LoyEarnGrid isAR={isAR} member={member} onShop={onShop} onGoProfile={onGoProfile} locked={!isSignedIn} onSignIn={onSignIn} />
          <div className="loy-two">
            <LoyReferral member={member} onToast={onToast} locked={!isSignedIn} onSignIn={onSignIn} />
            <LoyStreak member={member} />
          </div>
          <LoySurprise locked={!isSignedIn} onSignIn={onSignIn} />
        </>
      )}

      {tab === 'rewards' && (
        <LoyRewardsStore balance={member.balance} onRedeem={redeem} onGoProfile={onGoProfile}
          isSignedIn={isSignedIn} onSignIn={onSignIn} />
      )}

      {tab === 'achievements' && (
        <>
          <LoyDailyMissions isAR={isAR} onShop={onShop} locked={!isSignedIn} onSignIn={onSignIn} />
          <LoyQuests isAR={isAR} locked={!isSignedIn} onSignIn={onSignIn} onShop={onShop} />
          <LoyAchievements member={member} claimed={claimed} onClaim={claimAch} locked={!isSignedIn} onSignIn={onSignIn} />
        </>
      )}
    </div>
  );
}

Object.assign(window, { LoyaltyCenter, LoyBar, LoyHeroCompact, LoyTabs, LoyEarnGrid, LoyQuests, LoyIntro, LoyLevelUp, LoyLevelLadder });
