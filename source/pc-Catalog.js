// Purple Cards — Hero, Categories, Product grid (bilingual)
const { useState: useStateS } = React;

// ── Favourites store (persisted, shared across all cards) ──────────
const PC_FAV_KEY = 'pc-favourites';
const PcFavs = {
  _subs: new Set(),
  _read() { try { return new Set(JSON.parse(localStorage.getItem(PC_FAV_KEY) || '[]')); } catch (e) { return new Set(); } },
  _write(set) { try { localStorage.setItem(PC_FAV_KEY, JSON.stringify([...set])); } catch (e) {} this._subs.forEach(fn => fn()); },
  has(id) { return this._read().has(id); },
  toggle(id) { const s = this._read(); s.has(id) ? s.delete(id) : s.add(id); this._write(s); },
  subscribe(fn) { this._subs.add(fn); return () => this._subs.delete(fn); },
};
function useFav(id) {
  const [, force] = useStateS(0);
  React.useEffect(() => PcFavs.subscribe(() => force(n => n + 1)), []);
  return [PcFavs.has(id), () => PcFavs.toggle(id)];
}

// ── Orders store (persisted) — powers the "order again" strip ──────
const PC_ORDERS_KEY = 'pc-orders';
const PcOrders = {
  _subs: new Set(),
  _read() { try { return JSON.parse(localStorage.getItem(PC_ORDERS_KEY) || '[]'); } catch (e) { return []; } },
  _write(list) { try { localStorage.setItem(PC_ORDERS_KEY, JSON.stringify(list)); } catch (e) {} this._subs.forEach(fn => fn()); },
  list() { return this._read(); },
  add(order) { const list = this._read(); list.unshift({ id: 'ord-' + Date.now(), ts: Date.now(), ...order }); this._write(list.slice(0, 20)); },
  subscribe(fn) { this._subs.add(fn); return () => this._subs.delete(fn); },
  // Flatten recent line items, most-recent first, deduped by product+amount
  recentItems(limit = 8) {
    const seen = new Set(), out = [];
    for (const o of this._read()) {
      for (const it of (o.items || [])) {
        const key = (it.id || it.name) + ':' + (it.coins || it.amt || it.line);
        if (seen.has(key)) continue;
        seen.add(key); out.push(it);
        if (out.length >= limit) return out;
      }
    }
    return out;
  },
};
// Seed one sample order the first time so the flow is visible end-to-end
(function seedOrders() {
  try {
    if (localStorage.getItem(PC_ORDERS_KEY)) return;
    const P = (typeof PC_PRODUCTS !== 'undefined') ? PC_PRODUCTS : [];
    const pick = (idOrCat) => P.find(x => x.id === idOrCat) || P.find(x => x.cat === idOrCat);
    const pubg = pick('voicechat-games') || pick(1) || P[0];
    const psn  = P.find(x => x.brandId === 'psn') || P.find(x => /psn|playstation/i.test((x.name||'')+(x.brandId||''))) || P[1] || P[0];
    if (!pubg) return;
    const mk = (p, amt) => ({ id: p.id, name: p.name, name_ar: p.name_ar, brandId: p.brandId, letter: p.letter, grad: p.grad, cat: p.cat, catName: p.catName, catName_ar: p.catName_ar, amt: amt, qty: 1, line: amt, cur: 'sar' });
    localStorage.setItem(PC_ORDERS_KEY, JSON.stringify([
      { id: 'ord-seed-1', ts: Date.now() - 86400000 * 2, items: [ mk(pubg, pubg.price || 33.75), ...(psn && psn !== pubg ? [mk(psn, psn.price || 93.75)] : []) ] },
    ]));
  } catch (e) {}
})();
function useOrders() {
  const [, force] = useStateS(0);
  React.useEffect(() => PcOrders.subscribe(() => force(n => n + 1)), []);
  return PcOrders.recentItems();
}

function ReorderStrip({ onReorder }) {
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  const items = useOrders();
  if (!items.length) return null;
  return (
    <section className="pc-sec pc-reorder-sec">
      <div className="pc-reorder-strip">
        <span className="pc-reorder-label"><Icon name="rotate-ccw" size={14} sw={2.4}/>{isAR ? 'طلباتك الأخيرة' : 'Recent orders'}</span>
        <div className="pc-reorder-row">
          {items.map((it, i) => {
            const name = isAR ? (it.name_ar || it.name) : (it.name || it.name_ar);
            return (
              <button className="pc-reorder-chip" key={i} onClick={() => onReorder(it)} title={name} aria-label={t('reorderCta') + ' — ' + name}>
                <span className="pc-reorder-ico" style={{background: it.grad}}>
                  <LogoOrLetter id={it.brandId || it.id} letter={it.letter} size={22}/>
                </span>
                <span className="pc-reorder-name">{name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// Renders a brand logo in a white pill on the gradient, with graceful letter fallback
function LogoOrLetter({ id, letter, size = 76, className }) {
  const [ok, setOk] = useStateS(true);
  const url = window.PC_LOGOS && window.PC_LOGOS[id];
  if (!url || !ok) {
    return <span className={className || 'ico'}>{letter}</span>;
  }
  const opts  = (window.PC_LOGO_OPTS && window.PC_LOGO_OPTS[id]) || {};
  if (opts.full) {
    return (
      <img
        src={url}
        style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }}
        onError={() => setOk(false)}
        alt=""
        draggable="false"
      />
    );
  }
  const blend = opts.blend || 'normal';
  const scale = opts.scale || 1;
  const inner = Math.round(size * 0.72 * scale);
  return (
    <img
      src={url}
      width={inner} height={inner}
      style={{
        objectFit: 'contain',
        display: 'block',
        mixBlendMode: blend,
        filter: 'drop-shadow(0 6px 18px rgba(0,0,0,0.32))',
      }}
      onError={() => setOk(false)}
      alt=""
      draggable="false"
    />
  );
}

function Categories({ onPick }) {
  const { lang, t } = useLang();
  return (
    <section className="pc-sec pc-sec-cats">
      <div className="pc-cats-scroll">
        <div className="pc-cats-row">
          {PC_CATEGORIES.map(c => (
            <div className="pc-cat" key={c.id} role="button" tabIndex={0} onClick={() => onPick(c)} onKeyDown={e=>(e.key==='Enter'||e.key===' ')&&onPick(c)}>
              <div className="pc-cat-circle" style={{'--cat-grad': c.grad}}>
                <span className="pc-cat-emoji">{c.emoji}</span>
              </div>
              <span className="pc-cat-label">{lang === 'ar' ? c.name_ar : c.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function StockTag({ stock }) {
  const { t } = useLang();
  const map = {
    in:  [t('inStock'),  'var(--success)'],
    low: [t('lowStock'), 'var(--accent-gold)'],
    out: [t('soldOut'),  'var(--accent-coral)'],
  };
  const [label, color] = map[stock] || map.in;
  return (
    <span style={{display:'inline-flex',alignItems:'center',gap:6,fontSize:11.5,fontWeight:600,color:'var(--fg-2)'}}>
      <span style={{width:7,height:7,borderRadius:'50%',background:color}}></span>{label}
    </span>
  );
}

function ProductCard({ p, onOpen, onQuick }) {
  const { lang, t } = useLang();
  const [isFav, toggleFav] = useFav(p.id);
  const name    = lang === 'ar' ? p.name_ar    : p.name;
  const catName = lang === 'ar' ? p.catName_ar : p.catName;
  const fmt = v => <Money value={v} cur={p.cur}/>;
  const hasDiscount = !!p.originalPrice;
  return (
    <div className="pc-pcard" onClick={() => onOpen(p)} role="button" tabIndex={0}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(p); } }}>
      <div className="art" style={{background: p.grad}}>
        {(p.originalPrice && p.originalPrice !== p.price && !(p.regions && p.regions.length) && !(p.currencies && p.currencies.length)) && <span className="bdg bdg-disc bdg-tr" aria-label="Discount"><Icon name="percent" size={11} sw={2.8}/></span>}
        <LogoOrLetter id={p.brandId || p.id} letter={p.letter} size={82} className="ico"/>
        <button className="pc-pcard-quick" onClick={e => { e.stopPropagation(); onQuick(p); }} aria-label={t('quickBuy')}>
          <Icon name="zap" size={13} sw={2.4}/>{t('quickBuy')}
        </button>
      </div>
      <div className="pbody">
        <div className="cat">{catName}</div>
        <div className="name">{name}</div>
        <div className="pfoot">
          <div>
            {hasDiscount && (
              <div className="price-row">
                <span className="price-old">{fmt(p.originalPrice)}</span>
              </div>
            )}
            <span className="price" style={hasDiscount ? {color:'var(--accent-coral)'} : {}}>{fmt(p.price)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductGrid({ products, filterCat, setFilterCat, onOpen, onQuick }) {
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  const shown = filterCat === 'all'
    ? products
    : products.filter(p => p.cat === filterCat);
  return (
    <section className="pc-sec">
      <div className="pc-sec-head">
        <div><span className="ovl">{t('trendingNow')}</span><h2>{t('bestSellers')}</h2></div>
        <button className="pc-seeall">{t('seeAll')}</button>
      </div>
      <div className="pc-chips">
        <button className={"pc-chip" + (filterCat === 'all' ? " on" : "")} onClick={() => setFilterCat('all')}>{t('all')}</button>
        {PC_CATEGORIES.map(c => (
          <button key={c.id} className={"pc-chip" + (filterCat === c.id ? " on" : "")} onClick={() => setFilterCat(c.id)}>
            {lang === 'ar' ? c.name_ar : c.name}
          </button>
        ))}
      </div>
      <div className="pc-grid">
        {shown.map(p => <ProductCard key={p.id} p={p} onOpen={onOpen} onQuick={onQuick}/>)}
      </div>
    </section>
  );
}

function FavouritesPage({ onBack, onOpen, onQuick, onShop }) {  const { lang, t } = useLang();
  const [, force] = useStateS(0);
  React.useEffect(() => PcFavs.subscribe(() => force(n => n + 1)), []);
  const isAR = lang === 'ar';
  const favs = PC_PRODUCTS.filter(p => PcFavs.has(p.id));
  const favBrands = (typeof PC_BRANDS !== 'undefined' ? PC_BRANDS : []).filter(b => PcFavs.has(b.id) && !favs.some(p => p.id === b.id));
  const isEmpty = favs.length === 0 && favBrands.length === 0;
  return (
    <main className="pc-wrap" id="pc-main" style={{paddingBottom: 96, minHeight: '52vh'}}>
      <section className="pc-sec">
        <div className="pc-sec-head">
          <div>
            <span className="ovl">{isAR ? 'قائمتك' : 'Your list'}</span>
            <h2>{t('wishlist')}</h2>
          </div>
          <button className="pc-seeall" onClick={onBack}>
            <Icon name={isAR ? 'chevron-left' : 'chevron-right'} size={15} sw={2.4}/>{isAR ? 'رجوع' : 'Back'}
          </button>
        </div>
        {isEmpty ? (
          <div className="pc-fav-empty">
            <div className="pc-fav-empty-ico"><Icon name="heart" size={30} sw={2}/></div>
            <h3>{isAR ? 'قائمة المفضلة فارغة' : 'No favourites yet'}</h3>
            <p>{isAR ? 'اضغط على القلب في أي منتج لحفظه هنا.' : 'Tap the heart on any product to save it here.'}</p>
            <button className="pc-pillbtn pc-cta" onClick={onShop}>{isAR ? 'تصفّح المنتجات' : 'Browse products'}</button>
          </div>
        ) : (
          <>
            {favs.length > 0 && (
              <div className="pc-grid">
                {favs.map(p => <ProductCard key={p.id} p={p} onOpen={onOpen} onQuick={onQuick}/>)}
              </div>
            )}
            {favBrands.length > 0 && (
              <div className="pc-brands-grid" style={{marginTop: favs.length ? 24 : 0}}>
                {favBrands.map(b => {
                  const prod = PC_PRODUCTS.find(x => x.brandId === b.id) || (typeof PC_CAT_BRANDS !== 'undefined' && PC_CAT_BRANDS.find(x => x.id === b.id));
                  return <BrandTile key={b.id} b={{...b, _onBrand: () => (prod ? onOpen(prod) : onShop()), _onQuick: prod ? () => onQuick(prod) : undefined}}/>;
                })}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}

function BrandTile({ b }) {
  const { lang, t } = useLang();
  const [isFav, toggleFav] = useFav(b.id);
  return (
    <button type="button" className="pc-brand-card" onClick={() => b._onBrand && b._onBrand(b)} aria-label={lang === 'ar' ? b.name_ar : b.name}>
      <div className="pc-brand-img" style={{background: b.grad}}>
        <LogoOrLetter id={b.id} letter={b.letter} size={54} className="pc-brand-letter"/>
        {b._onQuick && (
          <span className="pc-brand-quick"
            role="button" tabIndex={0}
            onClick={e => { e.stopPropagation(); b._onQuick(b); }}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); b._onQuick(b); } }}
            aria-label={t('quickBuy')}>
            <Icon name="zap" size={13} sw={2.4}/><span className="pc-quick-txt">{t('quickBuy')}</span>
          </span>
        )}
      </div>
      <span className="pc-brand-name">{lang === 'ar' ? b.name_ar : b.name}</span>
    </button>
  );
}

function Brands({ onBrand, onSeeAll, onQuick }) {
  const { lang, t } = useLang();
  return (
    <section className="pc-sec">
      <div className="pc-sec-head">
        <div><span className="ovl">{t('brandsLabel')}</span><h2>{t('brandsTitle')}</h2></div>
        <button className="pc-seeall" onClick={onSeeAll}>{t('seeAll')}</button>
      </div>
      <div className="pc-brands-grid">
        {PC_BRANDS.map(b => (
          <BrandTile key={b.id} b={{...b, _onBrand: onBrand, _onQuick: onQuick}}/>
        ))}
      </div>
    </section>
  );
}

Object.assign(window, { Categories, ProductCard, ProductGrid, StockTag, Brands, BrandTile, FavouritesPage, ReorderStrip, PcOrders, LogoOrLetter });
