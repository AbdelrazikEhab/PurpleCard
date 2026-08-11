// Purple Cards — desktop "All Categories" mega-menu.
// Two panels: category list (left) → top brand logo grid (right), swapping on hover.
// Opens with the first category pre-selected so the panel is never blank.
const { useState: useMMS, useRef: useMMR, useEffect: useMME } = React;

function MegaMenu({ onPickCat, onView, label, active, onActivate }) {
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  const [open, setOpen] = useMMS(false);
  const [hoverCat, setHoverCat] = useMMS(PC_CATEGORIES[0].id);
  const wrapRef = useMMR(null);
  const timer = useMMR(null);

  useMME(() => {
    if (!open) return;
    const onDown = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  useMME(() => () => clearTimeout(timer.current), []);

  // top brands for the hovered category — popular first, then new, capped at 15
  const rank = b => (b.tag === 'popular' ? 0 : b.tag === 'new' ? 1 : 2);
  const brands = PC_CAT_BRANDS.filter(b => b.cat === hoverCat).sort((a, b) => rank(a) - rank(b));
  const catObj = PC_CATEGORIES.find(c => c.id === hoverCat);
  const totalInCat = PC_CAT_BRANDS.filter(b => b.cat === hoverCat).length;

  const hoverIn = (id) => { clearTimeout(timer.current); timer.current = setTimeout(() => setHoverCat(id), 60); };

  return (
    <div className="mm-wrap" ref={wrapRef} onMouseLeave={() => setOpen(false)}>
      <button
        className={'pc-navlink mm-trigger' + (open ? ' open' : '') + (active ? ' on' : '')}
        onClick={() => { setOpen(false); (onActivate || (() => {}))(); }}
        onMouseEnter={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); }
          if (e.key === 'Escape') setOpen(false);
        }}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <Icon name="layout-grid" size={16} sw={2.2}/>
        <span>{label || t('allCategories')}</span>
        <span className="mm-chev"><Icon name="chevron-down" size={14} sw={2.4}/></span>
      </button>

      {open && (
        <div className="mm-panel" role="menu">
          <div className="mm-cats">
            {PC_CATEGORIES.map(c => (
              <button
                key={c.id}
                className={'mm-catrow' + (hoverCat === c.id ? ' on' : '')}
                onMouseEnter={() => hoverIn(c.id)}
                onFocus={() => setHoverCat(c.id)}
                onClick={() => { setOpen(false); onPickCat(c.id); }}
              >
                <span className="mm-catrow-ico" style={{ background: c.grad }}>{c.emoji}</span>
                <span className="mm-catrow-name">{isAR ? c.name_ar : c.name}</span>
                <Icon name={isAR ? 'chevron-left' : 'chevron-right'} size={15} sw={2.2} className="mm-catrow-chev"/>
              </button>
            ))}
          </div>

          <div className="mm-brands">
            <div className="mm-brands-head">
              <span className="mm-brands-title">{isAR ? catObj.name_ar : catObj.name}</span>
              <button className="mm-brands-all" onClick={() => { setOpen(false); onPickCat(hoverCat); }}>
                {t('viewCategory')}<Icon name={isAR ? 'arrow-left' : 'arrow-right'} size={14} sw={2.2}/>
              </button>
            </div>
            <div className="mm-grid">
              {brands.map(b => (
                <button key={b.id} className="mm-brand" onClick={() => { setOpen(false); onView(b); }}>
                  <span className="mm-brand-art" style={{ background: b.grad }}>
                    {(function () {
                      const LL = window.LogoOrLetter;
                      return LL ? <LL id={b.id} letter={b.letter} size={38}/> : <span>{b.letter}</span>;
                    })()}
                  </span>
                  <span className="mm-brand-name">{isAR ? b.name_ar : b.name}</span>
                </button>
              ))}
            </div>
            {totalInCat > 0 && (
              <button className="mm-more" onClick={() => { setOpen(false); onPickCat(hoverCat); }}>
                {isAR ? `تصفّح كل ${totalInCat} علامات` : `Browse all ${totalInCat} brands`}
                <Icon name={isAR ? 'arrow-left' : 'arrow-right'} size={15} sw={2.2}/>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { MegaMenu });
