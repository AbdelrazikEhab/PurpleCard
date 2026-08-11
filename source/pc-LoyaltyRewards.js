// Purple Cards — Loyalty rewards: achievements (filtered), store (can-afford toggle), VIP, referral, streak, surprise.
const { useState: useLR } = React;

/* ── Achievements with filter tabs ── */
function LoyAchievements({ member, claimed, onClaim, locked = false, onSignIn }) {
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  const [filter, setFilter] = useLR('all'); // 'all' | 'ready' | 'progress'

  const counts = {
    all:      PC_ACHIEVEMENTS.length,
    ready:    PC_ACHIEVEMENTS.filter(a => a.done && !claimed[a.id]).length,
    progress: PC_ACHIEVEMENTS.filter(a => !a.done).length,
  };

  const filterDefs = [
    { id: 'all',      en: 'All',            ar: 'الكل' },
    { id: 'ready',    en: 'Ready to Claim', ar: 'جاهز للاستلام' },
    { id: 'progress', en: 'In Progress',    ar: 'قيد التقدم' },
  ];

  const visible = PC_ACHIEVEMENTS.filter(a => {
    if (filter === 'ready')    return a.done && !claimed[a.id];
    if (filter === 'progress') return !a.done;
    return true;
  });

  return (
    <section className="loy-sec">
      <div className="loy-sec-head">
        <div><span className="pc-overline">{t('loyaltyKicker')}</span><h2>{t('achTitle')}</h2></div>
        <p>{t('achSub')}</p>
      </div>

      {/* Filter chips */}
      <div className="loy-filter-row">
        {filterDefs.map(fd => (
          <button
            key={fd.id}
            className={'loy-filter-chip' + (filter === fd.id ? ' active' : '')}
            onClick={() => setFilter(fd.id)}
          >
            {isAR ? fd.ar : fd.en}
            <span className="cnt">{counts[fd.id]}</span>
          </button>
        ))}
      </div>

      <div className="loy-ach-grid">
        {visible.length === 0 && (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '48px 0', color: 'var(--fg-3)', fontSize: 15 }}>
            {isAR ? 'ما في إنجازات هني' : 'Nothing here yet — keep going!'}
          </div>
        )}
        {visible.map(a => {
          const done     = !locked && a.done;
          const isClaimed = !locked && claimed[a.id];
          const cur      = locked ? 0 : a.cur;
          const pct      = Math.min(1, cur / a.target);
          return (
            <div className={'loy-ach' + (done ? ' is-done' : '') + (isClaimed ? ' is-claimed' : '') + (locked ? ' is-guest' : '')} key={a.id}>
              <div className="loy-ach-top">
                <span className="loy-ach-ico"><i data-lucide={a.icon}></i></span>
                <div className="loy-dual sm">
                  <span className="loy-dual-xp"><span className="pc-xp-ico"></span>+{pcN(a.xp)} XP</span>
                  <span className="loy-dual-pp"><i data-lucide="wallet"></i>+{pcN(a.reward)} {isAR ? 'نقطة' : 'PP'}</span>
                </div>
              </div>
              <b className="loy-ach-name">{isAR ? a.name_ar : a.name}</b>
              <small className="loy-ach-desc">{isAR ? a.desc_ar : a.desc}</small>
              <div className="loy-ach-prog">
                <LoyBar pct={pct} grad={done ? 'linear-gradient(90deg,#15B886,#16C5D9)' : 'var(--grad-brand)'} height={8} />
                <span className="loy-ach-count" dir={a.done ? undefined : 'ltr'}>
                  {a.done
                    ? (isAR ? 'مكتمل' : 'Completed')
                    : a.money
                      ? `${pcN(Math.min(cur, a.target))} / ${pcN(a.target)}`
                      : `${Math.min(cur, a.target)} / ${a.target}`}
                </span>
              </div>
              <button
                className={'loy-ach-btn' + (locked ? '' : isClaimed ? ' claimed' : done ? ' ready' : '')}
                disabled={locked ? false : (!done || isClaimed)}
                onClick={(e) => (locked ? (onSignIn && onSignIn()) : onClaim(a, e))}
              >
                {locked
                  ? (isAR ? 'سجّل الدخول' : 'Sign in')
                  : isClaimed
                    ? <><i data-lucide="check"></i>{t('claimed')}</>
                    : done ? t('claim') : t('achReward')}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ── Redeem confirmation modal (confirm → success states) ── */
function LoyRedeemConfirm({ reward, balance, onConfirm, onCancel, onGoProfile, lang }) {
  const [stage, setStage]   = useLR('confirm'); // 'confirm' | 'success'
  const [code, setCode]     = useLR(null);
  // a11y: focus trap — focus the dialog on open, cycle Tab inside it, Escape closes
  const dlgRef = React.useRef(null);
  React.useEffect(() => {
    const prev = document.activeElement;
    const first = dlgRef.current && dlgRef.current.querySelector('button');
    if (first) first.focus();
    return () => { if (prev && prev.focus) prev.focus(); };
  }, [stage]);
  const trapKeys = (e) => {
    if (e.key === 'Escape') { onCancel(); return; }
    if (e.key !== 'Tab' || !dlgRef.current) return;
    const els = [...dlgRef.current.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])')].filter(el => !el.disabled);
    if (!els.length) return;
    const first = els[0], last = els[els.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  const [copied, setCopied] = useLR(false);
  const isAR   = lang === 'ar';
  const name   = isAR ? reward.name_ar : reward.name;
  const remaining = balance - reward.cost;
  const isGift = reward.type === 'gift' || reward.type === 'limited';

  const genCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const seg = () => Array.from({ length: 4 }, () => chars[Math.random() * chars.length | 0]).join('');
    return [seg(), seg(), seg()].join('-');
  };

  const handleConfirm = (e) => {
    const c = genCode();
    setCode(c);
    onConfirm(c);                                                        // deduct points + save history
    if (window.pcConfetti && e) window.pcConfetti(e.clientX, e.clientY, 80);
    setStage('success');
  };

  const copyCode = () => {
    if (navigator.clipboard && code) navigator.clipboard.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  /* ── Success state ── */
  if (stage === 'success') {
    return (
      <div className="loy-confirm-backdrop" onClick={onCancel}>
        <div className="loy-confirm" ref={dlgRef} onKeyDown={trapKeys} onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">

          <div className="loy-confirm-art loy-confirm-art-success" style={{ background: 'none', boxShadow: 'none', overflow: 'visible' }}>
            <img src="./mascot-gift.webp" alt="mascot" style={{ width: 160, height: 160, objectFit: 'contain', display: 'block', margin: '0 auto', filter: 'drop-shadow(0 8px 24px rgba(130,60,220,.25))' }} />
          </div>

          <div className="loy-confirm-body">
            <p className="loy-confirm-label loy-confirm-label-success">
              {isAR ? 'تم الاستبدال! 🎉' : 'Redeemed! 🎉'}
            </p>
            <h3 className="loy-confirm-name">{name}</h3>
            <p className="loy-confirm-value">{isAR ? 'وصل كودك على إيميلك ✓' : 'Sent to your email ✓'}</p>
          </div>

          <div className="loy-confirm-code-wrap">
            <p className="loy-confirm-code-label">{isAR ? 'كودك' : 'Your code'}</p>
            <div className="loy-confirm-code">
              <span className="loy-confirm-code-val">{code}</span>
              <button className="loy-confirm-code-copy" onClick={copyCode} title={isAR ? 'نسخ' : 'Copy'}>
                <i data-lucide={copied ? 'check' : 'copy'}></i>
              </button>
            </div>
          </div>

          <div className="loy-confirm-actions">
            <button className="loy-confirm-cancel" onClick={onCancel}>
              {isAR ? 'تم' : 'Done'}
            </button>
            {onGoProfile && (
              <button className="loy-confirm-cta loy-confirm-cta-ghost"
                onClick={() => { onCancel(); onGoProfile(); }}>
                <i data-lucide="user"></i>
                {isAR ? 'شوف في الملف' : 'View in Profile'}
              </button>
            )}
          </div>

        </div>
      </div>
    );
  }

  /* ── Confirm state ── */
  return (
    <div className="loy-confirm-backdrop" onClick={onCancel}>
      <div className="loy-confirm" ref={dlgRef} onKeyDown={trapKeys} onClick={e => e.stopPropagation()} role="dialog" aria-modal="true">

        <div className="loy-confirm-art" style={{ background: reward.grad || 'linear-gradient(150deg,#F6F1FE,#E7D8FC)' }}>
          <i data-lucide={reward.icon} className={isGift ? 'on-grad' : ''}></i>
        </div>

        <div className="loy-confirm-body">
          <p className="loy-confirm-label">{isAR ? 'تأكيد الاستبدال' : 'Confirm redemption'}</p>
          <h3 className="loy-confirm-name">{name}</h3>
          {reward.value && (
            <p className="loy-confirm-value">
              {isAR ? `قيمة: ${reward.value} ريال` : `Value: ${reward.value} SAR`}
            </p>
          )}
        </div>

        <div className="loy-confirm-breakdown">
          <div className="loy-confirm-row">
            <span>{isAR ? 'رصيدك الحالي' : 'Your balance'}</span>
            <span className="loy-confirm-val">{pcN(balance)} <small>{isAR ? 'نقطة' : 'points'}</small></span>
          </div>
          <div className="loy-confirm-row deduct">
            <span>{isAR ? 'تُخصم' : 'Deducted'}</span>
            <span className="loy-confirm-val deduct">−{pcN(reward.cost)} <small>{isAR ? 'نقطة' : 'points'}</small></span>
          </div>
          <div className="loy-confirm-divider"></div>
          <div className="loy-confirm-row total">
            <span>{isAR ? 'رصيدك بعدها' : 'Remaining balance'}</span>
            <span className="loy-confirm-val">{pcN(remaining)} <small>{isAR ? 'نقطة' : 'points'}</small></span>
          </div>
        </div>

        <div className="loy-confirm-actions">
          <button className="loy-confirm-cancel" onClick={onCancel}>
            {isAR ? 'إلغاء' : 'Cancel'}
          </button>
          <button className="loy-confirm-cta" onClick={handleConfirm}>
            <i data-lucide="star"></i>
            {isAR ? `استبدل بـ ${pcN(reward.cost)} نقطة` : `Redeem for ${pcN(reward.cost)} points`}
          </button>
        </div>

      </div>
    </div>
  );
}

/* ── Rewards store with Can-Afford toggle + confirmation ── */
function LoyRewardsStore({ balance, onRedeem, onGoProfile, isSignedIn = true, onSignIn }) {
  const locked = !isSignedIn;
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  const [affordOnly, setAffordOnly] = useLR(false);
  const [pending, setPending] = useLR(null); // reward awaiting confirmation

  const visible = (affordOnly && !locked) ? PC_REWARDS.filter(r => balance >= r.cost) : PC_REWARDS;

  const handleRedeemConfirm = (code) => {
    if (!pending) return;
    onRedeem(pending, code); // deduct points + add to history
  };

  return (
    <section className="loy-sec">
      <div className="loy-sec-head">
        <div><span className="pc-overline">{t('loyaltyKicker')}</span><h2>{t('storeTitle')}</h2></div>
        <p>{t('storeSub')}</p>
      </div>

      {/* Can-afford filter row */}
      <div className={'loy-filter-row loy-afford-row' + (locked ? ' guest' : '')} style={{ alignItems: 'center', marginBottom: 18 }}>
        {!locked && (
          <label className="loy-afford-toggle">
            <input type="checkbox" checked={affordOnly} onChange={e => setAffordOnly(e.target.checked)} />
            {isAR ? 'أقدر أصرف عليه' : 'Can afford'}
          </label>
        )}
        <span className="loy-afford-balance">
          {locked
            ? (isAR ? 'شوف وش تقدر تكسبه' : 'See what you can earn')
            : (isAR ? `رصيدك: ${pcN(balance)} نقطة` : `Balance: ${pcN(balance)} points`)}
        </span>
      </div>

      <div className="loy-store-grid">
        {visible.length === 0 && (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '48px 0', color: 'var(--fg-3)', fontSize: 15 }}>
            {isAR ? 'تحتاج نقاط أكثر عشان تستبدل' : 'Earn more points to unlock rewards'}
          </div>
        )}
        {visible.map(r => {
          const can    = locked ? false : balance >= r.cost;
          const isGift = r.type === 'gift' || r.type === 'limited';
          return (
            <div className={'loy-reward' + (isGift ? ' loy-reward-gift' : '') + (can ? '' : ' is-locked') + (locked ? ' is-guest' : '')} key={r.id}>
              {r.hot     && <span className="loy-reward-tag hot">{isAR ? 'الأكثر طلباً' : 'Popular'}</span>}
              {r.limited && <span className="loy-reward-tag lim"><i data-lucide="clock"></i>{isAR ? 'لفترة محدودة' : 'Limited'}</span>}
              <div className="loy-reward-art" style={{ background: r.grad || 'linear-gradient(150deg,#F6F1FE,#E7D8FC)' }}>
                <i data-lucide={r.icon} className={isGift ? 'on-grad' : ''}></i>
              </div>
              <div className="loy-reward-body">
                <b className="loy-reward-name">{isAR ? r.name_ar : r.name}</b>
                {r.value
                  ? <span className="loy-reward-val"><Money value={r.value} cur="SAR" /></span>
                  : <span className="loy-reward-val muted">{isAR ? r.desc_ar : r.desc}</span>}
                <button
                  className={'loy-reward-btn' + (can || locked ? '' : ' disabled')}
                  disabled={!can && !locked}
                  onClick={() => (locked ? (onSignIn && onSignIn()) : (can && setPending(r)))}
                >
                  <span className="loy-reward-cost"><i data-lucide="star"></i>{pcN(r.cost)}</span>
                  <span className="loy-reward-cta">
                    {locked ? (isAR ? 'ابدأ الكسب' : 'Start earning') : (can ? t('redeem') : t('needMore'))}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Confirmation modal */}
      {pending && (
        <LoyRedeemConfirm
          reward={pending}
          balance={balance}
          lang={lang}
          onConfirm={handleRedeemConfirm}
          onCancel={() => setPending(null)}
          onGoProfile={onGoProfile}
        />
      )}
    </section>
  );
}

/* ── (LoyVIP removed — dead code; tier perks live in the tier cards / island map) ── */

/* ── Referral ── */
function LoyReferral({ member, onToast, locked = false, onSignIn }) {
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  const [copied, setCopied] = useLR(false);
  const link = `purplecards.sa/r/${member.refCode}`;
  const copy = () => {
    if (locked) { onSignIn && onSignIn(); return; }
    setCopied(true);
    if (navigator.clipboard) navigator.clipboard.writeText('https://' + link).catch(() => {});
    onToast && onToast(t('copiedLink'));
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div className="loy-card loy-refer">
      <div className="loy-refer-aura" aria-hidden="true"></div>
      <span className="loy-card-ico"><i data-lucide="gift"></i></span>
      <h3>{t('referTitle')}</h3>
      <p>{t('referSub')}</p>
      <div className="loy-refer-rewards">
        <div className="loy-refer-r"><b>+500</b><small>{isAR ? 'نقطة + 250 XP لك' : 'PP + 250 XP for you'}</small></div>
        <span className="loy-refer-plus"><i data-lucide="plus"></i></span>
        <div className="loy-refer-r"><b>+250</b><small>{isAR ? 'نقطة لصديقك' : 'PP for your friend'}</small></div>
      </div>
      <p className="loy-refer-terms">{isAR
        ? 'توصل المكافأة بعد ما يكمّل صديقك أول طلب له — حساب واحد لكل صديق.'
        : 'Rewards arrive once your friend completes their first order — one per friend.'}</p>
      <div className="loy-refer-linkrow">
        <span className="loy-refer-link">{locked ? (isAR ? 'سجّل الدخول لتأخذ رابطك' : 'Sign in to get your link') : link}</span>
        <button className="loy-refer-copy" onClick={copy}>
          <i data-lucide={locked ? 'lock' : copied ? 'check' : 'copy'}></i>{locked ? (isAR ? 'سجّل الدخول' : 'Sign in') : copied ? t('claimed') : t('copyLink')}
        </button>
      </div>
      <div className="loy-refer-stats">
        <div><b>{locked ? 0 : member.referralConfirmed}</b><small>{isAR ? 'صديق اشترى' : 'Friends who bought'}</small></div>
        <div><b>{locked ? 0 : member.referralPending}</b><small>{isAR ? 'قيد التأكيد' : 'Pending'}</small></div>
        <div><b>{locked ? 0 : pcN(member.referralXp)}</b><small>XP</small></div>
        <div><b>{locked ? 0 : pcN(member.referralEarned)}</b><small>{isAR ? 'نقطة' : 'Points'}</small></div>
      </div>
    </div>
  );
}

/* ── Streak ── */
function LoyStreak({ member }) {
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  const reached     = PC_STREAKS.filter(s => member.streakMonths >= s.months);
  const earnedBonus = reached.reduce((sum, s) => sum + s.bonus, 0);
  const earnedXp    = reached.reduce((sum, s) => sum + s.xp, 0);
  const maxMonths = 12;
  const pct = Math.min(1, member.streakMonths / maxMonths);
  return (
    <div className="loy-card loy-streak">
      <span className="loy-card-ico fire"><i data-lucide="flame"></i></span>
      <h3>{t('streakTitle')}</h3>
      <p>{isAR
        ? 'لو انقطع الستريك، XP ومستواك ومكافآتك تبقى محفوظة.'
        : 'If your streak ends, your XP, level and earned rewards stay safe.'}</p>
      <div className="loy-streak-now">
        <b>{member.streakMonths}</b>
        <span>{t('streakNow')}{earnedBonus ? ` · +${pcN(earnedXp)} XP · +${pcN(earnedBonus)} ${isAR ? 'نقطة' : 'PP'}` : ''}</span>
      </div>
      <LoyBar pct={pct} grad="linear-gradient(90deg,#F5A524,#F2469D)" height={10} />
      <div className="loy-streak-marks">
        {PC_STREAKS.map(s => (
          <div className={'loy-streak-mark' + (member.streakMonths >= s.months ? ' on' : '')} key={s.months}>
            <b>+{pcN(s.xp)} XP</b>
            <b className="pp">+{pcN(s.bonus)} {isAR ? 'نقطة' : 'PP'}</b>
            <small>{s.months} {t('monthsUnit')}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Surprise drop ── */
function LoySurprise({ locked = false, onSignIn }) {
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  const COOLDOWN_DAYS = 7, LS_KEY = 'pc-surprise-last';
  const lastOpen = Number(localStorage.getItem(LS_KEY) || 0);
  const daysSince = (Date.now() - lastOpen) / 86400000;
  const coolingDown = !locked && lastOpen && daysSince < COOLDOWN_DAYS;
  const daysLeft = Math.ceil(COOLDOWN_DAYS - daysSince);
  const [opened, setOpened] = useLR(false);
  const [drop, setDrop]     = useLR(null);
  const drops = isAR
    ? ['+250 نقطة 🎁', 'كوبون 15٪ 🏷️', 'بطاقة مجانية 20 ريال 💳', '+500 نقطة ⚡']
    : ['+250 points 🎁', '15% coupon 🏷️', 'Free 20 SAR card 💳', '+500 points ⚡'];
  const open = (e) => {
    if (locked) { onSignIn && onSignIn(); return; }
    if (opened || coolingDown) return;
    setOpened(true);
    localStorage.setItem(LS_KEY, String(Date.now()));
    setDrop(drops[(Math.random() * drops.length) | 0]);
    if (window.pcConfettiBig) window.pcConfettiBig(e ? e.clientX : undefined, e ? e.clientY : undefined);
  };
  return (
    <section className="loy-sec">
      <div className="loy-surprise">
        <div className="loy-surprise-aura" aria-hidden="true"></div>
        <div className="loy-surprise-txt">
          <span className="pc-overline" style={{ color: '#fff', opacity: .9 }}>{t('loyaltyKicker')}</span>
          <h3>{t('surpriseTitle')}</h3>
          <p>{locked
            ? (isAR ? 'سجّل الدخول عشان تفتح صندوقك الأول' : 'Sign in to open your first box')
            : coolingDown && !opened
              ? (isAR ? `صندوق جديد بعد ${daysLeft} ${daysLeft === 1 ? 'يوم' : 'أيام'} — صندوق واحد كل أسبوع` : `New box in ${daysLeft} day${daysLeft === 1 ? '' : 's'} — one box every week`)
              : t('surpriseSub')}</p>
          {opened && <div className="loy-surprise-result">{drop}</div>}
        </div>
        <button className={'loy-surprise-box' + ((opened || coolingDown) ? ' opened' : '') + (locked ? ' locked' : '')} onClick={open} disabled={!locked && coolingDown && !opened} aria-label="Open mystery box">
          <i data-lucide={locked ? 'lock' : opened ? 'gift' : (coolingDown ? 'clock' : 'package')}></i>
          <span>{locked ? (isAR ? 'سجّل الدخول' : 'Sign in') : opened ? (isAR ? 'مبروك!' : 'Nice!') : coolingDown ? (isAR ? `${daysLeft} أيام` : `${daysLeft}d`) : (isAR ? 'افتح' : 'Open')}</span>
        </button>
      </div>
    </section>
  );
}

Object.assign(window, { LoyAchievements, LoyRewardsStore, LoyReferral, LoyStreak, LoySurprise });
