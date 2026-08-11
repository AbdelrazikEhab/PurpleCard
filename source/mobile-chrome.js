// Purple Cards — mobile chrome: top app bar (hamburger · logo · notifications),
// persistent search bar, and the left/start-side account drawer.
// Shown only ≤820px (CSS-gated). Desktop keeps the full .pc-header.
const { useState: useMC, useEffect: useMCE, useLayoutEffect: useMCLE, useRef: useMCRef } = React;

/* ============================================================
   ACCOUNT DRAWER — everything personal lives here.
   Direction-aware: slides from the start edge (left LTR / right RTL).
   ============================================================ */
function MobileDrawer({ open, onClose, isSignedIn, onSignIn, onOrders, onRewards, onProfile, onSettings, onHelp, onLogout, onPickCat, onAllCats, onView }) {
  const [catsOpen, setCatsOpen] = useMC(true);
  const [openCat, setOpenCat] = useMC(null);
  const { lang, setLang } = useLang();
  const { dark, toggleDark } = useTheme();
  const { currency, setCurrency } = useCurrency();
  const isAR = lang === 'ar';
  const panelRef = useMCRef(null);
  const [drag, setDrag] = useMC(0);
  const startX = useMCRef(null);

  // live-refresh the balance when loyalty mutates the member
  const [, bump] = useMC(0);
  useMCE(() => {
    const h = () => bump(n => n + 1);
    window.addEventListener('pc:member-updated', h);
    return () => window.removeEventListener('pc:member-updated', h);
  }, []);

  useMCLE(() => { if (window.lucide) window.lucide.createIcons(); });

  // Esc to close + body scroll lock + focus the panel
  useMCE(() => {
    if (!open) return;
    setDrag(0);
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const id = setTimeout(() => { if (panelRef.current) panelRef.current.focus(); }, 60);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
      clearTimeout(id);
    };
  }, [open, onClose]);

  if (!open) return null;

  // swipe left to dismiss (drawer always docks physical-left)
  const onTouchStart = (e) => { startX.current = e.touches[0].clientX; };
  const onTouchMove = (e) => {
    if (startX.current == null) return;
    const dx = e.touches[0].clientX - startX.current;
    setDrag(Math.min(0, dx));
  };
  const onTouchEnd = () => {
    if (Math.abs(drag) > 90) onClose(); else setDrag(0);
    startX.current = null;
  };

  const m = window.PC_MEMBER || {};
  const name = isAR ? (m.name_ar || m.name) : m.name;
  const tier = window.pcTierById ? pcTierById(m.tierId) : null;
  const go = (fn) => () => { onClose(); fn && fn(); };

  const links = [
    { id: 'orders',   icon: 'package',        en: 'Orders',          ar: 'طلباتي',        fn: onOrders },
    { id: 'rewards',  icon: 'gift',           en: 'Rewards',         ar: 'مكافآتي',       fn: onRewards },
    { id: 'profile',  icon: 'user-round',     en: 'Profile',         ar: 'ملفي الشخصي',   fn: onProfile },
  ];
  const links2 = [
    { id: 'settings', icon: 'settings',       en: 'Settings',        ar: 'الإعدادات',     fn: onSettings },
    { id: 'help',     icon: 'life-buoy',      en: 'Help & Support',  ar: 'المساعدة والدعم', fn: onHelp },
  ];

  return ReactDOM.createPortal(
    <div className="pc-dw-root" dir={isAR ? 'rtl' : 'ltr'}>
      <div className="pc-dw-scrim" onClick={onClose}></div>
      <aside
        ref={panelRef}
        tabIndex={-1}
        className="pc-dw"
        role="dialog"
        aria-modal="true"
        aria-label={isAR ? 'قائمة الحساب' : 'Account menu'}
        style={drag ? { transform: `translateX(${drag}px)`, transition: 'none' } : undefined}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div className="pc-dw-head">
          <button className="pc-dw-x" onClick={onClose} aria-label={isAR ? 'إغلاق' : 'Close'}>
            <Icon name="x" size={20} sw={2.2}/>
          </button>
        </div>

        {isSignedIn ? (
          <>
            <button className="pc-dw-id" onClick={go(onProfile)}>
              <span className="pc-dw-av">{(name || '?').charAt(0)}</span>
              <span className="pc-dw-id-txt">
                <b>{name}</b>
                {tier && <small style={{ background: tier.grad }}>{isAR ? tier.name_ar : tier.name}</small>}
              </span>
              <Icon name={isAR ? 'chevron-left' : 'chevron-right'} size={18} sw={2.2}/>
            </button>

            <button className="pc-dw-bal" onClick={go(onRewards)}>
              <span className="pc-dw-bal-star"><Icon name="star" size={18} sw={2.2}/></span>
              <span className="pc-dw-bal-txt">
                <b>{window.pcN ? pcN(m.balance) : m.balance}</b>
                <small>{isAR ? 'نقطة بيربل' : 'Purple Points'}</small>
              </span>
              <span className="pc-dw-bal-go">{isAR ? 'استبدل' : 'Redeem'}</span>
            </button>
          </>
        ) : (
          <button className="pc-dw-guestrow" onClick={go(onSignIn)}>
            <span className="pc-dw-guestrow-ic">
              <Icon name="star" size={17} sw={2}/>
            </span>
            <span className="pc-dw-guestrow-txt">
              <b>{isAR ? 'سجّل الدخول' : 'Sign in'}</b>
              <small>{isAR ? 'تابع طلباتك واكسب نقاط' : 'Track orders · earn points'}</small>
            </span>
            <i data-lucide={isAR ? 'chevron-left' : 'chevron-right'} className="pc-dw-guestrow-chev"></i>
          </button>
        )}

        <nav className="pc-dw-nav">
          {onPickCat && (
            <div className="pc-dw-cats">
              <div className={'pc-dw-cathead-row' + (catsOpen ? ' open' : '')}>
                <button className="pc-dw-item pc-dw-cathead" onClick={() => setCatsOpen(v => !v)} aria-expanded={catsOpen}>
                  <Icon name="grid-2x2" size={21} sw={1.9}/>
                  <span>{isAR ? 'جميع الاقسام' : 'All Categories'}</span>
                  <span className="pc-dw-catchev"><Icon name="chevron-down" size={17} sw={2}/></span>
                </button>
                <button className="pc-dw-seeall" onClick={go(onAllCats || (() => onPickCat(null)))}>
                  {isAR ? 'عرض الكل' : 'See All'}
                </button>
              </div>
              {catsOpen && (
                <div className="pc-dw-catlist">
                  {(window.PC_CATEGORIES || []).map(c => {
                    const isOn = openCat === c.id;
                    const all = (window.PC_CAT_BRANDS || []).filter(b => b.cat === c.id);
                    const rank = b => (b.tag === 'popular' ? 0 : b.tag === 'new' ? 1 : 2);
                    const shown = [...all].sort((a, b) => rank(a) - rank(b)).slice(0, 10);
                    return (
                      <div key={c.id} className="pc-dw-catgrp">
                        <button className={'pc-dw-cat' + (isOn ? ' on' : '')} onClick={() => setOpenCat(isOn ? null : c.id)} aria-expanded={isOn}>
                          <span className="pc-dw-cat-ico"><Icon name={c.icon || 'tag'} size={21} sw={1.9}/></span>
                          <span className="pc-dw-cat-name">{isAR ? c.name_ar : c.name}</span>
                          <span className="pc-dw-cat-chev"><Icon name="chevron-down" size={16} sw={2}/></span>
                        </button>
                        {isOn && (
                          <div className="pc-dw-prods">
                            {shown.map(b => (
                              <button key={b.id} className="pc-dw-prod" onClick={go(() => onView && onView(b))}>
                                <span className="pc-dw-prod-art" style={{ background: b.grad }}>
                                  {(function () {
                                    const LL = window.LogoOrLetter;
                                    return LL ? <LL id={b.id} letter={b.letter} size={22}/> : <span>{b.letter}</span>;
                                  })()}
                                </span>
                                <span className="pc-dw-prod-name">{isAR ? b.name_ar : b.name}</span>
                              </button>
                            ))}
                            <button className="pc-dw-prodlink" onClick={go(() => onPickCat(c.id))}>
                              {all.length > shown.length
                                ? (isAR ? `كل المنتجات (${all.length})` : `Show all products (${all.length})`)
                                : (isAR ? 'اعرض الفئة كاملة' : 'Open category page')}
                              <Icon name={isAR ? 'arrow-left' : 'arrow-right'} size={15} sw={2.2}/>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
          <div className="pc-dw-sep"></div>
          {isSignedIn && links.map(l => (
            <button key={l.id} className="pc-dw-item" onClick={go(l.fn)}>
              <Icon name={l.icon} size={21} sw={1.9}/><span>{isAR ? l.ar : l.en}</span>
              <Icon name={isAR ? 'chevron-left' : 'chevron-right'} size={17} sw={2}/>
            </button>
          ))}
          {isSignedIn && <div className="pc-dw-sep"></div>}
          {links2.map(l => (
            <button key={l.id} className="pc-dw-item" onClick={go(l.fn)}>
              <Icon name={l.icon} size={21} sw={1.9}/><span>{isAR ? l.ar : l.en}</span>
              <Icon name={isAR ? 'chevron-left' : 'chevron-right'} size={17} sw={2}/>
            </button>
          ))}

        </nav>

        {isSignedIn && (
          <>
            <div className="pc-dw-sep"></div>
            <button className="pc-dw-logout" onClick={go(onLogout)}>
              <Icon name="log-out" size={21} sw={1.9}/><span>{isAR ? 'تسجيل الخروج' : 'Logout'}</span>
            </button>
          </>
        )}
      </aside>
    </div>,
    document.body
  );
}

/* ============================================================
   TOP APP BAR + PERSISTENT SEARCH
   ============================================================ */
function MobileAppBar({ onMenu, onLogo, onSearch, onNotifs, isSignedIn }) {
  const { lang, t } = useLang();
  const { dark } = useTheme();
  const isAR = lang === 'ar';
  const [shrunk, setShrunk] = useMC(false);
  const store = window.PcNotifStore;
  const [, bump] = useMC(0);

  useMCE(() => (store ? store.subscribe(() => bump(n => n + 1)) : undefined), [store]);
  useMCE(() => {
    let raf = 0, lastY = 0, dir = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastY;
        if (Math.abs(delta) < 5) { raf = 0; return; }
        if (delta > 0) dir = 1; else if (delta < 0) dir = -1;
        setShrunk(y > 80 && dir > 0);
        lastY = y;
        raf = 0;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf); };
  }, []);

  const unread = isSignedIn && store ? store.unread() : 0;

  return (
    <div className={'pc-mbar' + (shrunk ? ' hide' : '')}>
      <div className="pc-mbar-top">
        <button className="pc-mbar-btn" onClick={onMenu} aria-label={isAR ? 'القائمة' : 'Menu'}>
          <Icon name="menu" size={24} sw={2.1}/>
        </button>
        <button className="pc-mbar-logo" onClick={onLogo} aria-label="Purple Cards">
          <img src={dark ? 'media/embedded-102.png' : 'media/embedded-103.png'} alt="Purple Cards"/>
        </button>
        <button className="pc-mbar-btn" onClick={onNotifs} aria-label={isAR ? 'الإشعارات' : 'Notifications'}>
          <Icon name="bell" size={22} sw={2}/>
          {unread > 0 && <span className="pc-mbar-badge">{unread > 9 ? '9+' : unread}</span>}
        </button>
      </div>
      <div className="pc-mbar-search">
        <button className="pc-mbar-field" onClick={onSearch}>
          <Icon name="search" size={20} sw={2.1}/>
          <span>{t('search')}</span>
        </button>
      </div>
    </div>
  );
}

Object.assign(window, { MobileDrawer, MobileAppBar });
