// Purple Cards — Header, Nav, Footer, primitives (bilingual)
const { useState } = React;

function Icon({ name, size=20, sw=2 }) {
  return <i data-lucide={name} style={{width:size,height:size,strokeWidth:sw,display:'inline-flex',flexShrink:0}}></i>;
}

function PointsPill({ onOpen, isSignedIn = true, onSignIn }) {
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  const [open, setOpen] = React.useState(false);
  const [, bump] = React.useState(0);
  // live-refresh when the loyalty page changes the member's balance
  React.useEffect(() => {
    const h = () => bump(n => n + 1);
    window.addEventListener('pc:member-updated', h);
    return () => window.removeEventListener('pc:member-updated', h);
  }, []);
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);
  if (!isSignedIn) {
    return (
      <div className="pc-pts-wrap" ref={ref}>
        <button className={"pc-pts-pill pc-pts-guest" + (open ? ' on' : '')} onClick={() => setOpen(o => !o)}>
          <span className="pc-pts-coin"><i data-lucide="star"></i></span>
          <span>{isAR ? 'ولاء بيربل' : 'Purple Loyalty'}</span>
        </button>
        {open && (
          <div className="pc-pts-pop">
            <div className="pc-pts-guest-hero">
              <span className="pc-pts-guest-badge"><img src="media/embedded-008.png" alt="" /></span>
              <b>{isAR ? 'انضم لنظام ولاء بيربل' : 'Join Purple Loyalty'}</b>
              <p>{isAR ? 'اصنع مكافآتك مع كل طلب واستبدل نقاطك بخصومات ورصيد مجاني!' : 'Build your rewards with every order — redeem points for discounts and free credit!'}</p>
            </div>
            <button className="pc-pts-cta" onClick={() => { setOpen(false); onSignIn && onSignIn(); }}>
              {isAR ? 'انضم واكسب 100 نقطة' : 'Join & earn 100 points'}<i data-lucide={isAR ? 'arrow-left' : 'arrow-right'}></i>
            </button>
            <button className="pc-pts-textlink" onClick={() => { setOpen(false); onOpen && onOpen(); }}>
              {isAR ? 'استكشف نظام الولاء' : 'How does it work?'}
            </button>
          </div>
        )}
      </div>
    );
  }
  const m = PC_MEMBER;
  const tier = pcTierById(m.tierId);
  const tp = pcTierProgress(m);
  const tierName = isAR ? tier.name_ar : tier.name;
  const nextName = tp.next ? (isAR ? tp.next.name_ar : tp.next.name) : null;
  return (
    <div className="pc-pts-wrap" ref={ref}>
      <button className={"pc-pts-pill" + (open ? ' on' : '')} onClick={() => setOpen(o => !o)} aria-label={t('miniTitle')}>
        <span className="pc-pts-coin"><i data-lucide="star"></i></span>
        <b>{pcN(m.balance)}</b>
        <span className="pc-pts-unit">{t('ppUnit')}</span>
      </button>
      {open && (
        <div className="pc-pts-pop">
          <div className="pc-pts-pop-head">
            <span className="pc-pts-tier" style={{ background: tier.grad }}><i data-lucide={tier.icon}></i>{tierName}</span>
            <span className="pc-pts-lvl"><i data-lucide="gamepad-2"></i>{t('levelLabel')} {m.level}</span>
          </div>
          <div className="pc-pts-bal"><b>{pcN(m.balance)}</b><span>{t('ppUnit')}</span></div>
          <div className="pc-pts-balsub">{t('spendable')}</div>
          <div className="pc-pts-bar"><span style={{ width: Math.round(tp.pct * 100) + '%' }}></span></div>
          {tp.next && <div className="pc-pts-tonext">{pcN(tp.toNext)} {t('ppUntil')} {nextName}</div>}
          <button className="pc-pts-cta" onClick={() => { setOpen(false); onOpen && onOpen(); }}>
            {t('miniViewAll')}<i data-lucide={isAR ? 'arrow-left' : 'arrow-right'}></i>
          </button>
        </div>
      )}
    </div>
  );
}

function QRCodeSVG() {
  const S = 25, PX = 8, W = S * PX;
  const g = [];
  for (let r = 0; r < S; r++) { g[r] = []; for (let c = 0; c < S; c++) g[r][c] = false; }
  const finder = (row, col) => {
    for (let dr = 0; dr < 7; dr++) for (let dc = 0; dc < 7; dc++) {
      const e = dr===0||dr===6||dc===0||dc===6, i = dr>=2&&dr<=4&&dc>=2&&dc<=4;
      g[row+dr][col+dc] = e||i;
    }
  };
  finder(0,0); finder(0,S-7); finder(S-7,0);
  for (let i=8;i<S-8;i++){g[6][i]=i%2===0;g[i][6]=i%2===0;}
  g[S-8][8]=true;
  let rng=12345;
  const next=()=>{rng=(rng*1664525+1013904223)&0xFFFFFFFF;return(rng>>>0)/4294967296;};
  for(let r=0;r<S;r++) for(let c=0;c<S;c++){
    const inTL=r<9&&c<9,inTR=r<9&&c>=S-8,inBL=r>=S-8&&c<9,onT=r===6||c===6;
    if(!inTL&&!inTR&&!inBL&&!onT&&!g[r][c]) g[r][c]=next()>0.45;
  }
  const rects=[];
  for(let r=0;r<S;r++) for(let c=0;c<S;c++)
    if(g[r][c]) rects.push(React.createElement('rect',{key:r+'-'+c,x:c*PX,y:r*PX,width:PX,height:PX,fill:'#1A1035'}));
  return React.createElement('svg',{width:W,height:W,viewBox:`0 0 ${W} ${W}`,style:{display:'block',borderRadius:6,flexShrink:0}},
    React.createElement('rect',{width:W,height:W,fill:'#fff'}), ...rects);
}

function DownloadQRBtn() {
  const [open, setOpen] = React.useState(false);
  const [pos, setPos] = React.useState({ top: 0, left: 0 });
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  const trigRef = React.useRef(null);
  let leaveTimer = React.useRef(null);

  const enter = () => {
    clearTimeout(leaveTimer.current);
    if (trigRef.current) {
      const r = trigRef.current.getBoundingClientRect();
      setPos({ top: r.bottom + 8, left: r.left + r.width / 2 });
    }
    setOpen(true);
  };
  const leave = () => { leaveTimer.current = setTimeout(() => setOpen(false), 180); };

  return (
    <div className="pc-qr-wrap" onMouseEnter={enter} onMouseLeave={leave}>
      <button className="pc-qr-trigger" ref={trigRef} aria-label={isAR ? 'حمّل التطبيق' : 'Download app'}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="6" y="6" width="1" height="1" fill="currentColor"/><rect x="17" y="6" width="1" height="1" fill="currentColor"/><rect x="6" y="17" width="1" height="1" fill="currentColor"/><path d="M14 14h3v3M17 14v3M14 17h3"/></svg>
        <span>{isAR ? 'حمّل التطبيق' : 'Download app'}</span>
      </button>
      {open && ReactDOM.createPortal(
        <div
          className="pc-qr-pop"
          style={{ top: pos.top, left: pos.left, transform: 'translateX(-50%)' }}
          onMouseEnter={enter}
          onMouseLeave={leave}
        >
          <p className="pc-qr-pop-title">{isAR ? 'امسح عشان تحمّل بيربل كارد' : 'Scan to download Purple Cards'}</p>
          <div className="pc-qr-canvas"><QRCodeSVG/></div>
          <div className="pc-qr-stores">
            <span>App Store</span>
            <span className="pc-qr-dot">·</span>
            <span>Google Play</span>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

/* ── Notifications ── */
const PC_NOTIFICATIONS = [
  { id:'n1', type:'points', read:false, grad:'linear-gradient(135deg,#8A2FE8,#BD66FF)',
    title_en:'You earned +45 PP from your PlayStation purchase', title_ar:'كسبت +45 نقطة من شرائك من PlayStation',
    ago_en:'2h ago', ago_ar:'قبل ساعتين' },
  { id:'n2', type:'tier', read:false, grad:'linear-gradient(135deg,#FFD66B,#E8920E)',
    title_en:'22,800 PP to go — Platinum is within reach', title_ar:'باقي 22,800 نقطة للوصول لبلاتيني',
    ago_en:'5h ago', ago_ar:'قبل 5 ساعات' },
  { id:'n3', type:'reward', read:false, grad:'linear-gradient(135deg,#16C5D9,#0EA5B5)',
    title_en:'New reward unlocked: SAR 50 voucher is ready to claim', title_ar:'مكافأة جديدة: قسيمة 50 ريال جاهزة للاستبدال',
    ago_en:'1d ago', ago_ar:'قبل يوم' },
  { id:'n4', type:'streak', read:true, grad:'linear-gradient(135deg,#F97316,#E8320E)',
    title_en:'6-month streak going strong — keep it alive!', title_ar:'ستريكك 6 شهور متواصلة — لا تكسره!',
    ago_en:'1d ago', ago_ar:'قبل يوم' },
  { id:'n5', type:'offer', read:true, grad:'linear-gradient(135deg,#A855F7,#6C12DC)',
    title_en:'Exclusive Gold offer ends tonight', title_ar:'عرض ذهبي حصري ينتهي الليلة',
    ago_en:'2d ago', ago_ar:'قبل يومين' },
  { id:'n6', type:'order', read:true, grad:'linear-gradient(135deg,#15B886,#0E9B6E)',
    title_en:'Your order #PC-2481 has shipped', title_ar:'تم شحن طلبك ‎#PC-2481',
    ago_en:'3d ago', ago_ar:'قبل 3 أيام' },
];

function NotifIcon({ type }) {
  const paths = {
    points: <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 18.9 5.9 22l1.2-6.5L2.3 9.4l6.6-.9z" fill="currentColor" stroke="none"/>,
    tier:   <path d="M4 8l4.5 3.5L12 5l3.5 6.5L20 8l-1.6 10.5H5.6z" fill="currentColor" stroke="none"/>,
    reward: <g><rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M12 9v11M3 9h18M12 9S9.5 4 7.5 5.2 10.5 9 12 9zM12 9s2.5-5 4.5-3.8S13.5 9 12 9z"/></g>,
    streak: <path d="M12 2.5c1.2 3.6 4.8 5 4.8 8.8a4.8 4.8 0 0 1-9.6 0c0-1.8.9-2.9 1.9-3.9.9 1.8 1.9 2 2.9 0z" fill="currentColor" stroke="none"/>,
    offer:  <g><path d="M20 11.5 12.5 4H4v8.5L11.5 20a1.6 1.6 0 0 0 2.3 0l6.2-6.2a1.6 1.6 0 0 0 0-2.3z"/><circle cx="8" cy="8" r="1.4" fill="currentColor"/></g>,
    order:  <g><path d="M3 8l9-4 9 4-9 4-9-4z"/><path d="M3 8v8l9 4 9-4V8"/><path d="M12 12v8"/></g>,
  }[type];
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths}</svg>;
}

const PcNotifStore = (() => {
  let items = PC_NOTIFICATIONS.map(n => ({ ...n }));
  const subs = new Set();
  const emit = () => subs.forEach(f => f());
  return {
    get: () => items,
    unread: () => items.filter(n => !n.read).length,
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    push(n) { items = [{ id: 'live-' + Date.now(), read: false, ago_en: 'Just now', ago_ar: 'الآن', ...n }, ...items]; emit(); },
    readOne(id) { items = items.map(n => (n.id === id ? { ...n, read: true } : n)); emit(); },
    markAll() { items = items.map(n => ({ ...n, read: true })); emit(); },
    remove(id) { items = items.filter(n => n.id !== id); emit(); },
    clearAll() { items = []; emit(); },
  };
})();
if (typeof window !== 'undefined') {
  window.PcNotifStore = PcNotifStore;
  window.addEventListener('pc:notify', (e) => PcNotifStore.push((e && e.detail) || {}));
}

function useNotifStore() {
  const [, force] = React.useState(0);
  React.useEffect(() => PcNotifStore.subscribe(() => force(n => n + 1)), []);
  return PcNotifStore;
}

function NotificationBell({ onViewAll }) {
  const { lang } = useLang();
  const isAR = lang === 'ar';
  const [open, setOpen] = React.useState(false);
  const [pos, setPos] = React.useState(null);
  const store = useNotifStore();
  const items = store.get();
  const btnRef = React.useRef(null);
  const unread = store.unread();

  const toggle = () => {
    const r = btnRef.current && btnRef.current.getBoundingClientRect();
    if (r) setPos({ top: r.bottom + 10, right: Math.max(10, window.innerWidth - r.right), left: Math.max(10, r.left) });
    setOpen(o => !o);
  };
  React.useEffect(() => {
    if (!open) return;
    const onDoc = (e) => { if (!e.target.closest('.pc-notif-pop') && !e.target.closest('.pc-notif-btn')) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    const onScroll = (e) => { if (e.target && e.target.closest && e.target.closest('.pc-notif-pop')) return; setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, true);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); window.removeEventListener('scroll', onScroll, true); };
  }, [open]);

  return (
    <div className="pc-notif-wrap">
      <button ref={btnRef} className={"pc-iconbtn pc-notif-btn" + (open ? ' on' : '')}
        onClick={toggle} aria-label={isAR ? 'الإشعارات' : 'Notifications'} title={isAR ? 'الإشعارات' : 'Notifications'}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>
        {unread > 0 && <span className="cnt">{unread}</span>}
      </button>
      {open && pos && ReactDOM.createPortal(
        <div className="pc-notif-pop" style={isAR ? { top: pos.top, left: pos.left } : { top: pos.top, right: pos.right }}>
          <div className="pc-notif-head">
            <b>{isAR ? 'الإشعارات' : 'Notifications'}{unread > 0 && <span className="pc-notif-count">{unread}</span>}</b>
            {unread > 0 && <button className="pc-notif-markall" onClick={() => store.markAll()}>{isAR ? 'تعليم الكل كمقروء' : 'Mark all read'}</button>}
          </div>
          {items.length === 0 ? (
            <div className="pc-notif-pop-empty">{isAR ? 'لا توجد إشعارات' : 'No notifications'}</div>
          ) : (
            <div className="pc-notif-list">
              {items.map(n => (
                <button key={n.id} className={"pc-notif-item" + (n.read ? '' : ' unread')} onClick={() => store.readOne(n.id)}>
                  <span className="pc-notif-ico" style={{ background: n.grad }}><NotifIcon type={n.type}/></span>
                  <span className="pc-notif-txt">
                    <span className="pc-notif-title">{isAR ? n.title_ar : n.title_en}</span>
                    <span className="pc-notif-time">{isAR ? n.ago_ar : n.ago_en}</span>
                  </span>
                  {!n.read && <span className="pc-notif-dot"></span>}
                </button>
              ))}
            </div>
          )}
          <button className="pc-notif-foot" onClick={() => { setOpen(false); onViewAll && onViewAll(); }}>{isAR ? 'عرض كل الإشعارات' : 'View all notifications'}</button>
        </div>,
        document.body
      )}
    </div>
  );
}

function CurrencyMenu() {
  const { currency, setCurrency } = useCurrency();
  const { lang } = useLang();
  const isAR = lang === 'ar';
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);
  const OPTS = ['sar', 'usd', 'kwd'].map(id => ({ id, ...(window.PC_CURRENCIES[id]) }));
  const symbolFor = (id) => id === 'sar'
    ? <Riyal className="pc-riyal-btn"/>
    : <span className="pc-cur-dollar">{id === 'usd' ? '$' : 'KD'}</span>;
  return (
    <div className="pc-cur-wrap" ref={ref}>
      <button className={"pc-iconbtn pc-switch-pill pc-cur-pill" + (open ? ' on' : '')} aria-label="Currency" onClick={() => setOpen(o => !o)}>
        {symbolFor(currency)}
        <svg className="pc-cur-chev" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>
      </button>
      {open && (
        <div className="pc-cur-menu">
          {OPTS.map(o => (
            <button key={o.id} className={"pc-cur-opt" + (o.id === currency ? ' on' : '')} onClick={() => { setCurrency(o.id); setOpen(false); }}>
              <span className="pc-cur-opt-sym">{symbolFor(o.id)}</span>
              <span className="pc-cur-opt-txt"><b>{o.code}</b><small>{isAR ? o.name_ar : o.name}</small></span>
              {o.id === currency && <span className="pc-cur-opt-check"><Icon name="check" size={14} sw={3}/></span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SettingsMenu() {
  const { lang, setLang } = useLang();
  const { currency, setCurrency } = useCurrency();
  const { dark, toggleDark } = useTheme();
  const isAR = lang === 'ar';
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (window.lucide) window.lucide.createIcons();
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);
  const CURS = ['sar', 'usd', 'kwd'].map(id => ({ id, ...(window.PC_CURRENCIES[id]) }));
  const curSym = (id) => id === 'sar' ? <Riyal className="pc-riyal-btn"/> : <span className="pc-cur-dollar">{id === 'usd' ? '$' : 'KD'}</span>;
  return (
    <div className="pc-settings-menu" ref={ref}>
      <button className={"pc-iconbtn pc-settings-btn" + (open ? ' on' : '')} onClick={() => setOpen(o => !o)}
        aria-label={isAR ? 'الإعدادات' : 'Settings'} title={isAR ? 'الإعدادات' : 'Settings'}>
        <Icon name="settings-2" size={18}/>
      </button>
      {open && (
        <div className="pc-settings-pop">
          <div className="pc-settings-row">
            <span className="pc-settings-lbl">{isAR ? 'اللغة' : 'Language'}</span>
            <div className="pc-settings-seg">
              <button className={"pc-settings-segbtn" + (!isAR ? ' on' : '')} onClick={() => setLang('en')}>EN</button>
              <button className={"pc-settings-segbtn" + (isAR ? ' on' : '')} onClick={() => setLang('ar')}>AR</button>
            </div>
          </div>
          <div className="pc-settings-row">
            <span className="pc-settings-lbl">{isAR ? 'العملة' : 'Currency'}</span>
            <div className="pc-settings-seg">
              {CURS.map(c => (
                <button key={c.id} className={"pc-settings-segbtn" + (c.id === currency ? ' on' : '')} onClick={() => setCurrency(c.id)}>
                  {c.code}
                </button>
              ))}
            </div>
          </div>
          <div className="pc-settings-row">
            <span className="pc-settings-lbl">{isAR ? 'الوضع الليلي' : 'Dark mode'}</span>
            <button className={"pc-settings-switch" + (dark ? ' on' : '')} onClick={toggleDark} role="switch" aria-checked={dark}>
              <span className="pc-settings-switch-knob"><Icon name={dark ? 'moon' : 'sun'} size={11} sw={2}/></span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ProfileMenu({ onProfile, onLogout }) {
  const { lang } = useLang();
  const isAR = lang === 'ar';
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  React.useEffect(() => { if (window.lucide) window.lucide.createIcons(); }, [open]);
  React.useEffect(() => {
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);
  const items = [
    { id: 'orders',   icon: 'shopping-bag', en: 'My Orders',  ar: 'طلباتي' },
    { id: 'rewards',  icon: 'gift',         en: 'My Rewards', ar: 'مكافآتي' },
    { id: 'settings', icon: 'settings-2',   en: 'Settings',   ar: 'الإعدادات' },
  ];
  return (
    <div className="pc-profmenu-wrap" ref={ref}>
      <button key="profile" className={"pc-pillbtn pc-profile-pill" + (open ? ' on' : '')} onClick={() => setOpen(o => !o)}>
        <span className="pc-profile-avatar">{(isAR ? PC_MEMBER.name_ar : PC_MEMBER.name).charAt(0)}</span>
        <span className="pc-cta-txt">{isAR ? PC_MEMBER.name_ar : PC_MEMBER.name}</span>
        <i data-lucide="chevron-down" className="pc-profmenu-chev"></i>
      </button>
      {open && (
        <div className="pc-profmenu-pop">
          {items.map(it => (
            <button key={it.id} className="pc-profmenu-item" onClick={() => { setOpen(false); onProfile && onProfile(it.id); }}>
              <i data-lucide={it.icon}></i>{isAR ? it.ar : it.en}
            </button>
          ))}
          <div className="pc-profmenu-sep"></div>
          <button className="pc-profmenu-item pc-profmenu-logout" onClick={() => { setOpen(false); onLogout && onLogout(); }}>
            <i data-lucide="log-out"></i>{isAR ? 'تسجيل الخروج' : 'Log out'}
          </button>
        </div>
      )}
    </div>
  );
}

function Header({ cartCount, currency, onCurrency, onCart, onLogo, onSearch, onSignIn, onOpenLoyalty, isSignedIn, onProfile, onWishlist, onLogout, onViewAllNotifs }) {
  const { lang, setLang, t } = useLang();
  const { dark, toggleDark } = useTheme();
  const isAR = lang === 'ar';
  return (
    <header className="pc-header">
      <div className="pc-wrap">
        <div className="pc-header-in">
          <div className="pc-logo" onClick={onLogo}>
            <img className="pc-logo-full" src={dark ? 'media/embedded-009.png' : 'media/embedded-010.png'} alt="Purple Cards"/>
          </div>
          <div className="pc-search" onClick={onSearch} role="button" tabIndex={0}
               aria-label={t('search')}
               onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSearch && onSearch(); } }}>
            <Icon name="search" size={18}/>
            <input placeholder={t('search')} readOnly tabIndex={-1} aria-hidden="true"/>
          </div>
          <div className="pc-hicons">
            <PointsPill onOpen={onOpenLoyalty} isSignedIn={isSignedIn} onSignIn={onSignIn}/>
            <div className="pc-hprefs">
            <CurrencyMenu/>
            <button
              className={"pc-iconbtn pc-switch-pill" + (isAR ? " pc-switch-on" : "")}
              title={isAR ? "Switch to English" : "التبديل إلى العربية"}
              onClick={() => setLang(isAR ? 'en' : 'ar')}
              aria-label="Toggle language"
            >
              <Icon name="languages" size={16}/><span>{isAR ? 'AR' : 'EN'}</span>
            </button>
            <button
              className="pc-iconbtn pc-theme-toggle"
              title={dark ? 'Light mode' : 'Dark mode'}
              onClick={toggleDark}
              aria-label="Toggle dark mode"
            >
              {dark
                ? <Icon name="sun" size={18} sw={2}/>
                : <Icon name="moon" size={18} sw={2}/>}
            </button>
            </div>
            <SettingsMenu/>
            <span className="pc-divider"></span>
            <button className="pc-iconbtn pc-hide-mobile" title={t('wishlist')} aria-label={t('wishlist')} onClick={onWishlist}><Icon name="heart"/></button>
            <button className="pc-iconbtn pc-hide-mobile" title={t('cart')} onClick={onCart}>
              <Icon name="shopping-bag"/>
              {cartCount > 0 && <span className="cnt">{cartCount}</span>}
            </button>
            {isSignedIn && <NotificationBell onViewAll={onViewAllNotifs}/>}
            {isSignedIn ? (
              <ProfileMenu onProfile={onProfile} onLogout={onLogout}/>
            ) : (
              <button key="signin" className="pc-pillbtn pc-cta" onClick={onSignIn}>
                <Icon name="user" size={16}/><span className="pc-cta-txt">{t('signIn')}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function NavBar({ activeIdx, onPick, onPickCat, onView }) {
  const { t } = useLang();
  const items = t('nav');
  return (
    <div className="pc-wrap">
      <nav className="pc-nav">
        {items.map((n, i) => (
          i === 1 && window.MegaMenu && onPickCat
            ? <MegaMenu key={i} label={n} active={activeIdx === i} onActivate={() => onPick(i)} onPickCat={onPickCat} onView={onView}/>
            : <button key={i} className={"pc-navlink" + (activeIdx === i ? " on" : "")} onClick={() => onPick(i)}>{n}</button>
        ))}
        <div className="pc-nav-qr"><DownloadQRBtn/></div>
      </nav>
    </div>
  );
}

// Phone mockup SVG — larger, dark-frame, matches reference screenshot
function PhoneMockup2() {
  return (
    <svg width="200" height="360" viewBox="0 0 200 360" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="196" height="356" rx="32" fill="#1A1525" stroke="rgba(255,255,255,.15)" strokeWidth="2"/>
      <rect x="8" y="20" width="184" height="320" rx="20" fill="#F2EFF9"/>
      {/* notch pill */}
      <rect x="74" y="10" width="52" height="8" rx="4" fill="#0D0B15"/>
      {/* app header gradient */}
      <rect x="8" y="20" width="184" height="56" rx="0" fill="url(#ph2Grad)"/>
      <rect x="8" y="20" width="184" height="20" rx="20" fill="url(#ph2Grad)"/>
      <circle cx="32" cy="48" r="12" fill="rgba(255,255,255,.18)"/>
      <rect x="52" y="42" width="68" height="6" rx="3" fill="rgba(255,255,255,.85)"/>
      <rect x="52" y="52" width="44" height="4" rx="2" fill="rgba(255,255,255,.5)"/>
      {/* card grid row 1 */}
      <rect x="14" y="86" width="80" height="96" rx="14" fill="url(#ph2c1)"/>
      <rect x="106" y="86" width="80" height="96" rx="14" fill="url(#ph2c2)"/>
      <rect x="20" y="152" width="28" height="5" rx="2.5" fill="rgba(255,255,255,.85)"/>
      <rect x="112" y="152" width="28" height="5" rx="2.5" fill="rgba(255,255,255,.85)"/>
      <rect x="20" y="161" width="44" height="7" rx="3.5" fill="rgba(255,255,255,.7)"/>
      <rect x="112" y="161" width="44" height="7" rx="3.5" fill="rgba(255,255,255,.7)"/>
      {/* list row */}
      <rect x="14" y="194" width="172" height="52" rx="12" fill="white" stroke="#E5E1ED" strokeWidth="1"/>
      <rect x="24" y="205" width="30" height="30" rx="8" fill="url(#ph2c3)"/>
      <rect x="64" y="209" width="70" height="6" rx="3" fill="#1B1A22"/>
      <rect x="64" y="220" width="46" height="5" rx="2.5" fill="#98949F"/>
      <rect x="152" y="208" width="26" height="13" rx="6.5" fill="url(#ph2Grad)"/>
      {/* CTA button */}
      <rect x="24" y="258" width="152" height="40" rx="20" fill="url(#ph2Grad)"/>
      <rect x="62" y="273" width="76" height="9" rx="4.5" fill="rgba(255,255,255,.92)"/>
      {/* bottom bar */}
      <rect x="78" y="326" width="44" height="5" rx="2.5" fill="rgba(0,0,0,.12)"/>
      <defs>
        <linearGradient id="ph2Grad" x1="8" y1="20" x2="192" y2="20" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A738F9"/><stop offset="1" stopColor="#6C12DC"/>
        </linearGradient>
        <linearGradient id="ph2c1" x1="14" y1="86" x2="94" y2="182" gradientUnits="userSpaceOnUse">
          <stop stopColor="#BD66FF"/><stop offset="1" stopColor="#7518D6"/>
        </linearGradient>
        <linearGradient id="ph2c2" x1="106" y1="86" x2="186" y2="182" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFB02E"/><stop offset="1" stopColor="#E8820E"/>
        </linearGradient>
        <linearGradient id="ph2c3" x1="24" y1="205" x2="54" y2="235" gradientUnits="userSpaceOnUse">
          <stop stopColor="#27E0F2"/><stop offset="1" stopColor="#0A6671"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

// Coin SVG decoration
function Coin({ size=28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <circle cx="14" cy="14" r="13" fill="url(#coinG)" stroke="rgba(255,255,255,.3)" strokeWidth="1"/>
      <text x="14" y="19" textAnchor="middle" fontSize="13" fontWeight="bold" fill="rgba(255,255,255,.9)">$</text>
      <defs><linearGradient id="coinG" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse"><stop stopColor="#F5C842"/><stop offset="1" stopColor="#E8820E"/></linearGradient></defs>
    </svg>
  );
}

function AppDownloadCTA() {
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  const titleLines = t('appCtaTitle').split('\n');
  return (
    <div className="pc-app-cta-wrap">
      <div className="pc-app-cta" style={isAR ? {direction:'rtl'} : {}}>
        {/* Left: white copy side */}
        <div className="pc-app-copy" style={isAR ? {textAlign:'right'} : {}}>
          <span className="pc-overline" style={{color:'var(--violet-600)'}}>{t('appCtaBadge')}</span>
          <h2 className="pc-app-cta-title">
            {titleLines.map((l,i)=><span key={i}>{l}{i<titleLines.length-1&&<br/>}</span>)}
          </h2>
          <p className="pc-app-cta-sub">{t('appCtaSub')}</p>
          <div className="pc-app-btns" style={isAR ? {flexDirection:'row-reverse'} : {}}>
            <button className="pc-app-btn-dark">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98l-.09.06c-.22.14-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.77M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
              <span><small>{t('appStore').split('\n')[0]}</small><b>{t('appStore').split('\n')[1]}</b></span>
            </button>
            <button className="pc-app-btn-dark">
              <svg width="20" height="22" viewBox="0 0 24 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1.22 0.27C0.77 0.54 0.5 1.03 0.5 1.62V24.38C0.5 24.97 0.77 25.46 1.22 25.73L1.34 25.84L13.44 13.13V12.87L1.34 0.16L1.22 0.27Z" fill="url(#gp_a)"/>
                <path d="M17.5 17.27L13.44 13.13V12.87L17.5 8.73L17.63 8.81L22.5 11.61C23.86 12.39 23.86 13.61 22.5 14.39L17.63 17.19L17.5 17.27Z" fill="url(#gp_b)"/>
                <path d="M17.63 17.19L13.44 13L1.22 25.73C1.67 26.12 2.38 26.17 3.17 25.72L17.63 17.19Z" fill="url(#gp_c)"/>
                <path d="M17.63 8.81L3.17 0.28C2.38-0.17 1.67-0.12 1.22 0.27L13.44 13L17.63 8.81Z" fill="url(#gp_d)"/>
                <defs>
                  <linearGradient id="gp_a" x1="12.42" y1="1.37" x2="-3.79" y2="13" gradientUnits="userSpaceOnUse"><stop stopColor="#00A0FF"/><stop offset=".007" stopColor="#00A1FF"/><stop offset=".26" stopColor="#00BEFF"/><stop offset=".512" stopColor="#00D2FF"/><stop offset=".76" stopColor="#00DFFF"/><stop offset="1" stopColor="#00E3FF"/></linearGradient>
                  <linearGradient id="gp_b" x1="24.41" y1="13" x2="0.18" y2="13" gradientUnits="userSpaceOnUse"><stop stopColor="#FFE000"/><stop offset=".409" stopColor="#FFBD00"/><stop offset=".775" stopColor="#FFA500"/><stop offset="1" stopColor="#FF9C00"/></linearGradient>
                  <linearGradient id="gp_c" x1="15.49" y1="15.57" x2="-7.04" y2="40.63" gradientUnits="userSpaceOnUse"><stop stopColor="#FF3A44"/><stop offset="1" stopColor="#C31162"/></linearGradient>
                  <linearGradient id="gp_d" x1="-2.11" y1="-8.72" x2="8.71" y2="3.43" gradientUnits="userSpaceOnUse"><stop stopColor="#32A071"/><stop offset=".069" stopColor="#2DA771"/><stop offset=".476" stopColor="#15CF74"/><stop offset=".801" stopColor="#06E775"/><stop offset="1" stopColor="#00F076"/></linearGradient>
                </defs>
              </svg>
              <span><small>{t('playStore').split('\n')[0]}</small><b>{t('playStore').split('\n')[1]}</b></span>
            </button>
          </div>
        </div>
        {/* Right: purple visual side — clean, Apple-like composition */}
        <div className="pc-app-scene">
          <div className="pc-app-glow"></div>
          {/* 3D orbit: gift cards + coins circle the phone on a tilted ring */}
          <div className="pc-o3">
            <div className="pc-o3-ring"></div>
            <div className="pc-o3-ring pc-o3-ring2"></div>
            <div className="pc-o3-spin">
              <div className="pc-o3-pos" style={{transform:'rotateZ(0deg) translateX(150px)'}}>
                <div className="pc-o3-bill pc-o3-card pc-o3-card-violet" style={{animationDelay:'0s'}}><i></i></div>
              </div>
              <div className="pc-o3-pos" style={{transform:'rotateZ(140deg) translateX(150px)'}}>
                <div className="pc-o3-bill pc-o3-card pc-o3-card-gold" style={{animationDelay:'-6.22s'}}><i></i></div>
              </div>
              <div className="pc-o3-pos" style={{transform:'rotateZ(250deg) translateX(150px)'}}>
                <div className="pc-o3-bill pc-o3-card pc-o3-card-teal" style={{animationDelay:'-11.11s'}}><i></i></div>
              </div>
              <div className="pc-o3-pos" style={{transform:'rotateZ(60deg) translateX(150px)'}}>
                <div className="pc-o3-bill pc-o3-coin" style={{animationDelay:'-2.67s'}}>P</div>
              </div>
              <div className="pc-o3-pos" style={{transform:'rotateZ(305deg) translateX(150px)'}}>
                <div className="pc-o3-bill pc-o3-coin pc-o3-coin-sm" style={{animationDelay:'-13.56s'}}>P</div>
              </div>
            </div>
          </div>
          {/* Mascot presents the phone */}
          <img src="media/embedded-011.png" className="pc-app-mascot" alt="Purple Cards mascot"/>
          {/* Phone — gently tilted, hero of the scene */}
          <div className="pc-app-phone"><PhoneMockup2/></div>
          {/* Frosted-glass feature chips */}
          <div className="pc-app-chip pc-app-chip1">
            <span className="pc-app-chip-ic"><Icon name="zap" size={14} sw={2.4}/></span>
            <span className="pc-app-chip-txt">
              <b>{isAR ? 'توصيل فوري' : 'Instant delivery'}</b>
              <small>{isAR ? 'الكود يوصلك في ثواني' : 'Your code in seconds'}</small>
            </span>
          </div>
          <div className="pc-app-chip pc-app-chip2">
            <span className="pc-app-chip-ic"><Icon name="lock" size={14} sw={2.4}/></span>
            <span className="pc-app-chip-txt">
              <b>{isAR ? 'دفع آمن' : 'Secure pay'}</b>
              <small>Apple Pay · mada · STC</small>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function FooterGroup({ title, links }) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className={"pc-footer-group" + (open ? " open" : "")}>
      <h4>{title}</h4>
      <button className="pc-footer-acc" onClick={() => setOpen(o => !o)} aria-expanded={open}>
        <span>{title}</span>
        <Icon name="chevron-down" size={18} sw={2.2}/>
      </button>
      <div className="pc-footer-group-links">
        {links.map((l, i) => <a key={i}>{l}</a>)}
      </div>
    </div>
  );
}

function Footer() {
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  return (
    <footer className="pc-footer">
      {/* Giant faded watermark */}
      {isAR
        ? <div className="pc-footer-wm pc-footer-wm-ar" aria-hidden="true" style={{fontFamily:'Tajawal, sans-serif', fontSize:'clamp(160px, 22vw, 320px)'}}>بيرل كارد</div>
        : <div className="pc-footer-wm" aria-hidden="true">purple cards</div>
      }
      {/* Grid mesh overlay */}
      <div className="pc-footer-mesh" aria-hidden="true"></div>

      <div className="pc-footer-inner">
        <div className="pc-wrap">
          {/* Logo row */}
          <div className="pc-footer-logo-row">
            <img src="media/embedded-009.png" style={{height:56,width:'auto',opacity:.92,objectFit:'contain'}} alt="Purple Cards"/>
          </div>
          {/* Link columns */}
          <div className="pc-footer-cols">
            <FooterGroup title={t('shopCol')} links={t('shopLinks')}/>
            <FooterGroup title={t('supportCol')} links={t('supportLinks')}/>
            <FooterGroup title={t('companyCol')} links={t('companyLinks')}/>
            <div>
              <h4>{t('appCtaBadge')}</h4>
              <div className="pc-footer-store-btns">
                <button className="pc-footer-store-btn">
                  <svg width="18" height="20" viewBox="0 0 24 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1.22 0.27C0.77 0.54 0.5 1.03 0.5 1.62V24.38C0.5 24.97 0.77 25.46 1.22 25.73L1.34 25.84L13.44 13.13V12.87L1.34 0.16L1.22 0.27Z" fill="url(#fgp2_a)"/>
                    <path d="M17.5 17.27L13.44 13.13V12.87L17.5 8.73L17.63 8.81L22.5 11.61C23.86 12.39 23.86 13.61 22.5 14.39L17.63 17.19L17.5 17.27Z" fill="url(#fgp2_b)"/>
                    <path d="M17.63 17.19L13.44 13L1.22 25.73C1.67 26.12 2.38 26.17 3.17 25.72L17.63 17.19Z" fill="url(#fgp2_c)"/>
                    <path d="M17.63 8.81L3.17 0.28C2.38-0.17 1.67-0.12 1.22 0.27L13.44 13L17.63 8.81Z" fill="url(#fgp2_d)"/>
                    <defs>
                      <linearGradient id="fgp2_a" x1="12.42" y1="1.37" x2="-3.79" y2="13" gradientUnits="userSpaceOnUse"><stop stopColor="#00A0FF"/><stop offset="1" stopColor="#00E3FF"/></linearGradient>
                      <linearGradient id="fgp2_b" x1="24.41" y1="13" x2="0.18" y2="13" gradientUnits="userSpaceOnUse"><stop stopColor="#FFE000"/><stop offset="1" stopColor="#FF9C00"/></linearGradient>
                      <linearGradient id="fgp2_c" x1="15.49" y1="15.57" x2="-7.04" y2="40.63" gradientUnits="userSpaceOnUse"><stop stopColor="#FF3A44"/><stop offset="1" stopColor="#C31162"/></linearGradient>
                      <linearGradient id="fgp2_d" x1="-2.11" y1="-8.72" x2="8.71" y2="3.43" gradientUnits="userSpaceOnUse"><stop stopColor="#32A071"/><stop offset="1" stopColor="#00F076"/></linearGradient>
                    </defs>
                  </svg>
                  <span><small>{t('playStore').split('\n')[0]}</small><b>{t('playStore').split('\n')[1]}</b></span>
                </button>
                <button className="pc-footer-store-btn">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98l-.09.06c-.22.14-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.77M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
                  <span><small>{t('appStore').split('\n')[0]}</small><b>{t('appStore').split('\n')[1]}</b></span>
                </button>
              </div>
            </div>
            <div>
              <h4>{t('socialLabel')}</h4>
              <div className="pc-social">
                <a className="pc-social-btn" aria-label="X / Twitter"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.858L1.254 2.25H8.08l4.261 5.638 5.903-5.638Zm-1.161 17.52h1.833L7.084 4.126H5.117Z"/></svg></a>
                <a className="pc-social-btn" aria-label="Instagram"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="5"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a>
                <a className="pc-social-btn" aria-label="TikTok"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.32 6.32 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.75a4.85 4.85 0 0 1-1.01-.06z"/></svg></a>
                <a className="pc-social-btn" aria-label="Snapchat"><svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M12.02 2.2c1.86.01 3.6.86 4.53 2.47.5.87.53 1.86.5 2.85-.02.53-.06 1.06-.08 1.6.4.19.87.1 1.28-.4.2-.1.44-.17.66-.1.35.1.58.48.5.84-.07.35-.36.57-.63.76-.4.28-.85.48-1.28.72-.2.11-.34.3-.3.55.34 1.6 1.35 3.05 2.8 3.83.3.16.66.28.83.6.14.28.03.63-.21.82-.45.36-1.05.44-1.6.55-.2.04-.28.22-.32.4-.5.24-.09.5-.26.69-.24.26-.62.24-.94.2-.62-.07-1.25-.17-1.86.02-.55.17-.95.62-1.42.94-.66.45-1.5.62-2.28.5-.72-.11-1.35-.5-1.94-.9-.4-.28-.83-.5-1.32-.53-.55-.04-1.1.08-1.65.11-.31.02-.68 0-.9-.25-.16-.19-.2-.45-.25-.69-.04-.18-.12-.36-.32-.4-.55-.11-1.15-.19-1.6-.55-.24-.19-.35-.54-.21-.82.17-.32.53-.44.83-.6 1.45-.78 2.46-2.23 2.8-3.83.04-.25-.1-.44-.3-.55-.43-.24-.88-.44-1.28-.72-.27-.19-.56-.41-.63-.76-.08-.36.15-.74.5-.84.22-.7.46 0 .66.1.41.5.88.59 1.28.4-.02-.54-.06-1.07-.08-1.6-.03-.99 0-1.98.5-2.85C8.4 3.06 10.15 2.21 12.02 2.2Z"/></svg></a>
              </div>
            </div>
          </div>
          {/* Bottom bar */}
          <div className="pc-footer-bottom">
            <span className="pc-footer-copy">{t('copyright')}</span>
            <div className="pc-payment-pills">
              <span className="pc-payment-pill pc-pp-img"><img src="media/embedded-012.png" alt="STC Pay"/></span>
              <span className="pc-payment-pill pc-pp-img"><img src="media/embedded-013.webp" alt="Apple Pay"/></span>
              <span className="pc-payment-pill pc-pp-img"><img src="media/embedded-014.png" alt="mada"/></span>
              <span className="pc-payment-pill pc-pp-img"><img src="media/embedded-015.png" alt="Visa & Mastercard"/></span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function Toast({ msg }) {
  if (!msg) return null;
  return <div className="pc-toast"><Icon name="check-circle-2" size={18}/>{msg}</div>;
}

const NOTIF_TYPE_LABEL = {
  points: { en: 'Points',  ar: 'نقاط' },
  tier:   { en: 'Tier',    ar: 'المرتبة' },
  reward: { en: 'Rewards', ar: 'مكافآت' },
  streak: { en: 'Streak',  ar: 'ستريك' },
  offer:  { en: 'Offers',  ar: 'عروض' },
  order:  { en: 'Orders',  ar: 'طلبات' },
};
const notifBucket = (n) => {
  const s = (n.ago_en || '').toLowerCase();
  if (s.includes('now') || s.includes('m ago') || s.includes('h ago')) return 'today';
  if (/\b[1-6]d/.test(s) || s.includes('day')) return 'week';
  return 'earlier';
};

function NotificationsScreen({ onBack, onOpenLoyalty, onOpenRewards, onOrders }) {
  const { lang } = useLang();
  const isAR = lang === 'ar';
  const store = useNotifStore();
  const [filter, setFilter] = React.useState('all');
  React.useEffect(() => { if (window.lucide) window.lucide.createIcons(); });

  const all = store.get();
  const unread = store.unread();
  const shown = filter === 'unread' ? all.filter(n => !n.read) : all;

  const groups = [
    { key: 'today',   label: isAR ? 'اليوم' : 'Today' },
    { key: 'week',    label: isAR ? 'هذا الأسبوع' : 'This week' },
    { key: 'earlier', label: isAR ? 'أقدم' : 'Earlier' },
  ].map(g => ({ ...g, items: shown.filter(n => notifBucket(n) === g.key) })).filter(g => g.items.length);

  const routeFor = (n) => {
    store.readOne(n.id);
    if (n.type === 'tier') return onOpenLoyalty && onOpenLoyalty();
    if (n.type === 'reward' || n.type === 'offer') return onOpenRewards && onOpenRewards();
    if (n.type === 'order') return onOrders && onOrders();
    if (n.type === 'points' || n.type === 'streak') return onOpenLoyalty && onOpenLoyalty();
  };

  return (
    <main className="pc-wrap pc-notifpage" id="pc-main" style={{ paddingBottom: 96, minHeight: '60vh' }}>
      <section className="pc-sec">
        <div className="pc-sec-head">
          <div>
            <span className="ovl">{isAR ? 'حسابك' : 'Your account'}</span>
            <h2>{isAR ? 'الإشعارات' : 'Notifications'}</h2>
          </div>
          <button className="pc-seeall" onClick={onBack}>
            <Icon name={isAR ? 'chevron-left' : 'chevron-right'} size={15} sw={2.4}/>{isAR ? 'رجوع' : 'Back'}
          </button>
        </div>

        <div className="pc-notifpage-bar">
          <div className="pc-notifpage-filters">
            <button className={"pc-notiffilter" + (filter === 'all' ? ' on' : '')} onClick={() => setFilter('all')}>
              {isAR ? 'الكل' : 'All'}<span className="pc-notiffilter-cnt">{all.length}</span>
            </button>
            <button className={"pc-notiffilter" + (filter === 'unread' ? ' on' : '')} onClick={() => setFilter('unread')}>
              {isAR ? 'غير المقروءة' : 'Unread'}<span className="pc-notiffilter-cnt">{unread}</span>
            </button>
          </div>
          {unread > 0 && (
            <button className="pc-notifpage-markall" onClick={() => store.markAll()}>
              <Icon name="check-check" size={15} sw={2.2}/>{isAR ? 'تعليم الكل كمقروء' : 'Mark all read'}
            </button>
          )}
        </div>

        {groups.length === 0 ? (
          <div className="pc-notifpage-empty">
            <div className="pc-notifpage-empty-ico"><Icon name="bell-off" size={30} sw={1.8}/></div>
            <h3>{filter === 'unread' ? (isAR ? 'كل شيء مقروء' : "You're all caught up") : (isAR ? 'لا توجد إشعارات' : 'No notifications yet')}</h3>
            <p>{filter === 'unread' ? (isAR ? 'لا توجد إشعارات غير مقروءة.' : 'No unread notifications right now.') : (isAR ? 'إشعاراتك عن النقاط والمكافآت والطلبات ستظهر هنا.' : 'Updates about your points, rewards and orders will show up here.')}</p>
          </div>
        ) : (
          <div className="pc-notifpage-groups">
            {groups.map(g => (
              <div className="pc-notifpage-group" key={g.key}>
                <div className="pc-notifpage-grouphead">{g.label}<span>{g.items.length}</span></div>
                <div className="pc-notifpage-list">
                  {g.items.map(n => (
                    <div key={n.id} className={"pc-notifcard" + (n.read ? '' : ' unread')} onClick={() => routeFor(n)} role="button" tabIndex={0}
                      onKeyDown={e => { if (e.key === 'Enter') routeFor(n); }}>
                      <span className="pc-notifcard-ico" style={{ background: n.grad }}><NotifIcon type={n.type}/></span>
                      <div className="pc-notifcard-body">
                        <div className="pc-notifcard-top">
                          <span className="pc-notifcard-tag">{isAR ? (NOTIF_TYPE_LABEL[n.type] || {}).ar : (NOTIF_TYPE_LABEL[n.type] || {}).en}</span>
                          <span className="pc-notifcard-time">{isAR ? n.ago_ar : n.ago_en}</span>
                        </div>
                        <p className="pc-notifcard-title">{isAR ? n.title_ar : n.title_en}</p>
                      </div>
                      {!n.read && <span className="pc-notifcard-dot" aria-label={isAR ? 'غير مقروء' : 'unread'}></span>}
                      <button className="pc-notifcard-x" aria-label={isAR ? 'حذف' : 'Dismiss'} onClick={(e) => { e.stopPropagation(); store.remove(n.id); }}>
                        <Icon name="x" size={15} sw={2.2}/>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {all.length > 0 && (
              <button className="pc-notifpage-clear" onClick={() => store.clearAll()}>{isAR ? 'مسح كل الإشعارات' : 'Clear all notifications'}</button>
            )}
          </div>
        )}
      </section>
    </main>
  );
}

Object.assign(window, { Icon, Header, NavBar, Footer, Toast, AppDownloadCTA, NotificationsScreen });
