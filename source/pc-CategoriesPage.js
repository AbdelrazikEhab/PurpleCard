// Purple Cards — Browse / Categories page: brands grouped by category,
// sticky filter sidebar, live search, one-tap quick-buy. (bilingual)
const { useState: useCS, useMemo: useCM } = React;

function BrandCard({ b, onView, onQuick }) {
  const { lang, t } = useLang();
  const name = lang === 'ar' ? b.name_ar : b.name;
  const fmt = v => <Money value={v} cur={b.cur}/>;
  const hasRealDisc = !!(b.originalPrice && b.originalPrice !== b.price && !(b.regions && b.regions.length) && !(b.currencies && b.currencies.length));
  const tagLabel = hasRealDisc ? null : (b.tag === 'new' ? t('newTag') : b.tag === 'popular' ? t('popularTag') : null);
  const tagIcon  = hasRealDisc ? <Icon name="percent" size={11} sw={2.8}/> : null;
  const tagKind  = hasRealDisc ? 'sale' : (b.tag || null);
  return (
    <div className="cb-card" role="button" tabIndex={0} onClick={() => onView(b)}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onView(b); } }}>
      <div className="cb-art" style={{ background: b.grad }}>
        {(tagIcon || tagLabel) && <span className={"cb-tag cb-tag-" + tagKind} style={tagIcon ? {background:'var(--accent-coral)',color:'#fff',display:'inline-flex',alignItems:'center',padding:'4px 8px',top:10,right:10,left:'auto'} : {}}>{tagIcon || tagLabel}</span>}
        {(function() {
          const LL = window.LogoOrLetter;
          return LL
            ? <LL id={b.id} letter={b.letter} size={76} className="cb-letter"/>
            : <span className="cb-letter">{b.letter}</span>;
        })()}
        <button className="cb-quick" onClick={e => { e.stopPropagation(); onQuick(b); }} aria-label={t('quickBuy')}>
          <Icon name="zap" size={13} sw={2.4}/>{t('quickBuy')}
        </button>
      </div>
      <div className="cb-body">
        <span className="cb-name">{name}</span>
      </div>
    </div>
  );
}

function CategoriesPage({ initialCat = 'all', onBack, onView, onQuick }) {
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  const [activeCat, setActiveCat] = useCS(initialCat);
  const [query, setQuery]         = useCS('');
  const [sort, setSort]           = useCS('popular');
  const [saleOnly, setSaleOnly]   = useCS(false);
  const [newOnly, setNewOnly]     = useCS(false);

  // counts per category (respect search + quick filters, ignore active cat)
  const base = useCM(() => {
    const q = query.trim().toLowerCase();
    return PC_CAT_BRANDS.filter(b => {
      if (saleOnly && !(b.originalPrice && b.originalPrice !== b.price && !(b.regions && b.regions.length) && !(b.currencies && b.currencies.length))) return false;
      if (newOnly && b.tag !== 'new') return false;
      if (q && !(b.name.toLowerCase().includes(q) || (b.name_ar || '').includes(q))) return false;
      return true;
    });
  }, [query, saleOnly, newOnly]);

  const counts = useCM(() => {
    const m = {};
    base.forEach(b => { m[b.cat] = (m[b.cat] || 0) + 1; });
    return m;
  }, [base]);

  const sortFn = useCM(() => {
    const pop = b => (b.tag === 'popular' ? 0 : b.tag === 'new' ? 1 : 2);
    return {
      popular:  (a, b) => pop(a) - pop(b),
      priceLow: (a, b) => Math.min(...a.amts) - Math.min(...b.amts),
      priceHigh:(a, b) => Math.min(...b.amts) - Math.min(...a.amts),
      az:       (a, b) => (isAR ? a.name_ar.localeCompare(b.name_ar) : a.name.localeCompare(b.name)),
    }[sort];
  }, [sort, isAR]);

  const shown = useCM(() => {
    const list = activeCat === 'all' ? base : base.filter(b => b.cat === activeCat);
    return [...list].sort(sortFn);
  }, [base, activeCat, sortFn]);

  // group by category for the "all" view
  const groups = useCM(() => {
    if (activeCat !== 'all') return null;
    return PC_CATEGORIES
      .map(c => ({ cat: c, items: shown.filter(b => b.cat === c.id) }))
      .filter(g => g.items.length);
  }, [shown, activeCat]);

  const total = shown.length;
  const activeCatObj = PC_CATEGORIES.find(c => c.id === activeCat);
  const anyFilter = saleOnly || newOnly || query.trim() || activeCat !== 'all';

  const clearAll = () => { setActiveCat('all'); setQuery(''); setSaleOnly(false); setNewOnly(false); setSort('popular'); };

  const sortOpts = [
    ['popular',  t('sortPopular')],
    ['priceLow', t('sortPriceLow')],
    ['priceHigh',t('sortPriceHigh')],
    ['az',       t('sortAZ')],
  ];

  return (
    <div className="pc-wrap cb-page">
      {/* breadcrumb */}
      <div className="sc-breadcrumb">
        <button className="sc-back" onClick={onBack}>
          <Icon name={isAR ? 'arrow-right' : 'arrow-left'} size={18}/>{t('backToHome')}
        </button>
        <span className="sc-crumb-sep">/</span>
        <span className="sc-crumb sc-crumb-active">{t('browseTitle')}</span>
      </div>

      {/* page header + search */}
      <div className="cb-head">
        <div className="cb-head-text">
          <span className="pc-overline">{t('shopBy')}</span>
          <h1 className="cb-title">{activeCat === 'all' ? t('browseTitle') : (isAR ? activeCatObj.name_ar : activeCatObj.name)}</h1>
          <p className="cb-sub">{t('browseSub')}</p>
        </div>
        <label className="cb-search">
          <Icon name="search" size={19}/>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={t('browseSearchPH')}
            aria-label={t('browseSearchPH')}
          />
          {query && <button className="cb-search-x" onClick={() => setQuery('')} aria-label="Clear"><Icon name="x" size={15}/></button>}
        </label>
      </div>

      {/* main 2-col layout */}
      <div className="cb-layout">

        {/* ── sticky sidebar ── */}
        <aside className="cb-side">
          <div className="cb-side-block">
            <div className="cb-side-h">{t('allCategories')}</div>
            <nav className="cb-catlist">
              <button className={"cb-catrow" + (activeCat === 'all' ? ' on' : '')} onClick={() => setActiveCat('all')}>
                <span className="cb-catrow-ico cb-catrow-all"><Icon name="layout-grid" size={15} sw={2.2}/></span>
                <span className="cb-catrow-name">{t('allCategories')}</span>
                <span className="cb-catrow-count">{base.length}</span>
              </button>
              {PC_CATEGORIES.map(c => (
                <button
                  key={c.id}
                  className={"cb-catrow" + (activeCat === c.id ? ' on' : '') + (!counts[c.id] ? ' cb-catrow-empty' : '')}
                  onClick={() => setActiveCat(c.id)}
                  disabled={!counts[c.id]}
                >
                  <span className="cb-catrow-ico" style={{ background: c.grad }}>{c.emoji}</span>
                  <span className="cb-catrow-name">{isAR ? c.name_ar : c.name}</span>
                  <span className="cb-catrow-count">{counts[c.id] || 0}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="cb-side-block">
            <div className="cb-side-h">{t('quickFilters')}</div>
            <button className={"cb-toggle" + (saleOnly ? ' on' : '')} onClick={() => setSaleOnly(v => !v)}>
              <span className="cb-toggle-dot"><Icon name="badge-percent" size={14} sw={2.2}/></span>
              <span>{t('onSale')}</span>
              <span className="cb-toggle-check"><Icon name="check" size={13} sw={3}/></span>
            </button>
            <button className={"cb-toggle" + (newOnly ? ' on' : '')} onClick={() => setNewOnly(v => !v)}>
              <span className="cb-toggle-dot"><Icon name="sparkles" size={14} sw={2.2}/></span>
              <span>{t('newArrivals')}</span>
              <span className="cb-toggle-check"><Icon name="check" size={13} sw={3}/></span>
            </button>
          </div>

          {anyFilter && (
            <button className="cb-clear" onClick={clearAll}>
              <Icon name="rotate-ccw" size={14} sw={2.2}/>{t('clearAll')}
            </button>
          )}
        </aside>

        {/* ── results ── */}
        <main className="cb-main">
          {/* results bar: count + sort */}
          <div className="cb-resbar">
            <span className="cb-count">
              <b>{total}</b> {total === 1 ? t('brandWord') : t('brandsWord')}
            </span>
            <div className="cb-sort">
              <span className="cb-sort-lbl">{t('sortLabel')}</span>
              <div className="cb-sort-select">
                <select value={sort} onChange={e => setSort(e.target.value)} aria-label={t('sortLabel')}>
                  {sortOpts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                <Icon name="chevron-down" size={15}/>
              </div>
            </div>
          </div>

          {/* empty state */}
          {total === 0 && (
            <div className="cb-empty">
              <img src="media/embedded-007.png" alt=""/>
              <p className="cb-empty-title">{t('noResults')}</p>
              <p className="cb-empty-sub">{t('noResultsSub')}</p>
              <button className="cb-clear cb-clear-center" onClick={clearAll}>
                <Icon name="rotate-ccw" size={14} sw={2.2}/>{t('clearAll')}
              </button>
            </div>
          )}

          {/* grouped (all) view */}
          {total > 0 && activeCat === 'all' && groups.map(g => (
            <section className="cb-group" key={g.cat.id}>
              <div className="cb-group-head">
                <div className="cb-group-title">
                  <span className="cb-group-emoji" style={{ background: g.cat.grad }}>{g.cat.emoji}</span>
                  <h2>{isAR ? g.cat.name_ar : g.cat.name}</h2>
                  <span className="cb-group-count">{g.items.length}</span>
                </div>
                <button className="cb-group-all" onClick={() => setActiveCat(g.cat.id)}>
                  {t('viewCategory')}<Icon name={isAR ? 'arrow-left' : 'arrow-right'} size={15}/>
                </button>
              </div>
              <div className="cb-grid">
                {g.items.map(b => <BrandCard key={b.id} b={b} onView={onView} onQuick={onQuick}/>)}
              </div>
            </section>
          ))}

          {/* single-category view */}
          {total > 0 && activeCat !== 'all' && (
            <div className="cb-grid">
              {shown.map(b => <BrandCard key={b.id} b={b} onView={onView} onQuick={onQuick}/>)}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

Object.assign(window, { CategoriesPage, BrandCard });
