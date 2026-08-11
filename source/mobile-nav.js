// Purple Cards — mobile navigation: bottom tab bar + full-screen search sheet.
// Shown only on phone/tablet widths (CSS-gated). Wires into the App screen state.
const { useState: useMN, useMemo: useMNMemo, useEffect: useMNE, useRef: useMNRef } = React;

/* ============================================================
   BOTTOM TAB BAR  (app-like primary nav, ≤820px)
   ============================================================ */
function MobileTabBar({ screen, searchOpen, cartCount, onHome, onBrowse, onSearch, onRewards, onCart, onProfile, isSignedIn }) {
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  // Shopping only — everything personal lives in the drawer.
  const tabs = [
    { id: 'home',    icon: 'home',         label: t('mtabHome'),    active: !searchOpen && screen === 'home',    onClick: onHome },
    { id: 'browse',  icon: 'layout-grid',  label: t('mtabBrowse'),  active: !searchOpen && screen === 'browse',  onClick: onBrowse },
    { id: 'rewards', icon: 'gift',         label: isAR ? 'المكافآت' : 'Rewards', active: !searchOpen && screen === 'loyalty', onClick: onRewards },
    { id: 'cart',    icon: 'shopping-bag', label: t('mtabCart'),    active: false,                               onClick: onCart, badge: cartCount },
  ];
  return (
    <nav className="pc-tabbar" role="navigation" aria-label="Primary">
      {tabs.map(tab => (
        <button
          key={tab.id}
          className={'pc-tab' + (tab.active ? ' on' : '') + (tab.center ? ' pc-tab-center' : '')}
          onClick={tab.onClick}
          aria-label={tab.label}
          aria-current={tab.active ? 'page' : undefined}
        >
          <span className="pc-tab-ico">
            <Icon name={tab.icon} size={tab.center ? 22 : 21} sw={2.1}/>
            {tab.badge > 0 && <span className="pc-tab-badge">{tab.badge > 9 ? '9+' : tab.badge}</span>}
          </span>
          <span className="pc-tab-label">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}

/* ============================================================
   SEARCH SHEET  (full-screen live search, all viewports)
   ============================================================ */
const PC_RECENT_KEY = 'pc-recent-searches';
function pcRecentSearches() { try { return JSON.parse(localStorage.getItem(PC_RECENT_KEY) || '[]'); } catch (e) { return []; } }
function pcAddRecentSearch(term) {
  term = term.trim();
  if (!term) return;
  try {
    let list = pcRecentSearches().filter(t => t.toLowerCase() !== term.toLowerCase());
    list.unshift(term);
    localStorage.setItem(PC_RECENT_KEY, JSON.stringify(list.slice(0, 8)));
  } catch (e) {}
}
function pcClearRecentSearches() { try { localStorage.removeItem(PC_RECENT_KEY); } catch (e) {} }

const PC_TRENDING = [
  { en: 'PUBG Mobile', ar: 'ببجي موبايل' },
  { en: 'Free Fire',   ar: 'فري فاير' },
  { en: 'PlayStation', ar: 'بلايستيشن' },
  { en: 'iTunes',      ar: 'آيتيونز' },
  { en: 'Netflix',     ar: 'نتفلكس' },
  { en: 'STC',         ar: 'إس تي سي' },
];

function pcSearchIndex() {
  // Merge storefront products + full brand catalog, de-duped by brandId/name.
  const seen = new Set();
  const out = [];
  const push = (p, kind) => {
    const key = (p.brandId || p.id) + '|' + p.name;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ ...p, _kind: kind });
  };
  (window.PC_PRODUCTS || []).forEach(p => push(p, 'product'));
  (window.PC_CAT_BRANDS || []).forEach(p => push(p, 'brand'));
  return out;
}

function SearchSheet({ open, onClose, onPick, onCategory }) {
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  const [q, setQ] = useMN('');
  const PAGE = 24;
  const [shown, setShown] = useMN(PAGE);
  const inputRef = useMNRef(null);
  const index = useMNMemo(pcSearchIndex, []);
  const cats = window.PC_CATEGORIES || [];

  useMNE(() => {
    if (open) {
      setQ('');
      const id = setTimeout(() => { if (inputRef.current) inputRef.current.focus(); }, 120);
      return () => clearTimeout(id);
    }
  }, [open]);

  // Lock body scroll while the sheet is open.
  useMNE(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  const results = useMNMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    return index.filter(p => {
      const hay = [p.name, p.name_ar, p.catName, p.catName_ar, p.brandId, p.letter]
        .filter(Boolean).join(' ').toLowerCase();
      return hay.includes(term);
    });
  }, [q, index]);

  // reset the visible count whenever the query changes
  useMNE(() => { setShown(PAGE); }, [q]);

  const [recents, setRecents] = useMN(() => pcRecentSearches());
  useMNE(() => { if (open) setRecents(pcRecentSearches()); }, [open]);
  // commit a search term to "recent" 500ms after typing stops, once it has real results
  useMNE(() => {
    const term = q.trim();
    if (!term || results.length === 0) return;
    const id = setTimeout(() => pcAddRecentSearch(term), 600);
    return () => clearTimeout(id);
  }, [q, results.length]);

  const buyAgain = useMNMemo(() => {
    const orders = (window.PcOrders && window.PcOrders.list()) || [];
    const seen = new Set(); const out = [];
    orders.forEach(o => (o.items || []).forEach(it => {
      const key = it.brandId || it.id;
      if (!key || seen.has(key)) return;
      seen.add(key); out.push(it);
    }));
    return out.slice(0, 6);
  }, [open]);

  if (!open) return null;

  const hasTerm = q.trim().length > 0;

  return (
    <div className="pc-search-sheet" role="dialog" aria-modal="true" aria-label={t('mtabSearch')}>
      {/* sticky search bar */}
      <div className="pc-ss-head">
        <button className="pc-ss-back" onClick={onClose} aria-label={t('close')}>
          <Icon name={isAR ? 'arrow-right' : 'arrow-left'} size={22}/>
        </button>
        <div className="pc-ss-field">
          <Icon name="search" size={18}/>
          <input
            ref={inputRef}
            className="pc-ss-input"
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder={t('search')}
            dir={isAR ? 'rtl' : 'ltr'}
          />
          {hasTerm && (
            <button className="pc-ss-clear" onClick={() => { setQ(''); inputRef.current && inputRef.current.focus(); }} aria-label={t('close')}>
              <Icon name="x" size={16}/>
            </button>
          )}
        </div>
      </div>

      <div className="pc-ss-body">
        {!hasTerm && (
          <div className="pc-ss-suggest">
            {recents.length > 0 && (
              <div className="pc-ss-chipblock">
                <div className="pc-ss-section-lbl" style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                  <span>{isAR ? 'عمليات بحث أخيرة' : 'Recent searches'}</span>
                  <button className="pc-ss-clearlink" onClick={() => { pcClearRecentSearches(); setRecents([]); }}>{isAR ? 'مسح' : 'Clear'}</button>
                </div>
                <div className="pc-ss-chips">
                  {recents.map((r, i) => (
                    <button key={i} className="pc-ss-chip" onClick={() => setQ(r)}>
                      <Icon name="clock" size={13} sw={2.2}/>{r}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pc-ss-chipblock">
              <div className="pc-ss-section-lbl">{isAR ? 'الأكثر بحثاً' : 'Trending now'}</div>
              <div className="pc-ss-chips">
                {PC_TRENDING.map((tr, i) => (
                  <button key={i} className="pc-ss-chip pc-ss-chip-trend" onClick={() => setQ(isAR ? tr.ar : tr.en)}>
                    <Icon name="trending-up" size={13} sw={2.2}/>{isAR ? tr.ar : tr.en}
                  </button>
                ))}
              </div>
            </div>

            {buyAgain.length > 0 && (
              <div className="pc-ss-chipblock">
                <div className="pc-ss-section-lbl">{isAR ? 'اطلب مرة ثانية' : 'Buy again'}</div>
                <div className="pc-ss-buyagain">
                  {buyAgain.map((it, i) => (
                    <button key={i} className="pc-ss-result" onClick={() => onPick(it)}>
                      <span className="pc-ss-thumb" style={{ background: it.grad }}>
                        <LogoOrLetter id={it.brandId || it.id} letter={it.letter} size={30}/>
                      </span>
                      <span className="pc-ss-result-txt">
                        <b>{isAR ? (it.name_ar || it.name) : (it.name || it.name_ar)}</b>
                      </span>
                      <Icon name={isAR ? 'chevron-left' : 'chevron-right'} size={16}/>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pc-ss-chipblock">
              <div className="pc-ss-section-lbl">{t('searchBrowseCats')}</div>
              <div className="pc-ss-cat-grid">
                {cats.map(c => (
                  <button key={c.id} className="pc-ss-cat" onClick={() => onCategory(c.id)}>
                    <span className="pc-ss-cat-ico" style={{ background: c.grad }}>
                      <Icon name={c.icon} size={18}/>
                    </span>
                    <span className="pc-ss-cat-name">{isAR ? c.name_ar : c.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {hasTerm && results.length > 0 && (
          <div className="pc-ss-results">
            <div className="pc-ss-section-lbl">{results.length} {t('searchResults')}</div>
            {results.slice(0, shown).map((p, i) => (
              <button key={p._kind + (p.brandId || p.id) + i} className="pc-ss-result" onClick={() => onPick(p)}>
                <span className="pc-ss-thumb" style={{ background: p.grad }}>
                  <LogoOrLetter id={p.brandId || p.id} letter={p.letter} size={30}/>
                </span>
                <span className="pc-ss-result-txt">
                  <b>{isAR ? p.name_ar : p.name}</b>
                  <small>{isAR ? (p.catName_ar || '') : (p.catName || '')}</small>
                </span>
                <span className="pc-ss-result-price">
                  {t('searchFrom')} <Money value={p.price} cur={p.cur || '$'}/>
                </span>
              </button>
            ))}
            {results.length > shown && (
              <button className="pc-ss-more" onClick={() => setShown(s => s + PAGE)}>
                {t('showMore')} ({results.length - shown})
              </button>
            )}
          </div>
        )}

        {hasTerm && results.length === 0 && (
          <div className="pc-ss-empty">
            <img src="media/embedded-101.png" alt=""/>
            <p className="pc-ss-empty-title">{t('searchNoneTitle')}</p>
            <p className="pc-ss-empty-sub">{t('searchNoneSub')}</p>
          </div>
        )}
      </div>
    </div>
  );
}

Object.assign(window, { MobileTabBar, SearchSheet });
