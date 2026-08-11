// Purple Cards — Product Detail, Checkout, Order Success screens
const { useState: useSS, useEffect: useSE } = React;

/* ============================================================
   PRODUCT DETAIL SCREEN
   ============================================================ */
function RegionPicker({ regions, selected, onPick, lang }) {
  const isAR = lang === 'ar';
  return (
    <div className="sc-region-scroll">
      {regions.map(r => {
        const active = selected && selected.id === r.id;
        return (
          <button key={r.id} className={'sc-region-card' + (active ? ' on' : '')} onClick={() => onPick(r)}>
            <span className="sc-region-flag">
              {r.flagSvg
                ? <span dangerouslySetInnerHTML={{__html: r.flagSvg}} style={{display:'flex',alignItems:'center',justifyContent:'center'}}/>
                : r.flag}
            </span>
            <span className="sc-region-label">{isAR ? r.label : r.labelEn}</span>
            {active && <span className="sc-region-check"><Icon name="check" size={9} sw={3}/></span>}
          </button>
        );
      })}
    </div>
  );
}

function coinFmt(n) { return Number(n).toLocaleString('en-US'); }

function CoinSelector({ value, onChange, lang }) {
  const { t } = useLang();
  const packs = PC_COIN_PACKAGES, CUS = PC_COIN_CUSTOM;

  const [mode, setModeS] = useSS('pack');
  const defPack = (() => { const i = packs.findIndex(p => p.tag === 'best'); return i < 0 ? 3 : i; })();
  const [packIdx, setPackIdx] = useSS(defPack);
  const [coins,   setCoins]   = useSS(30000); // merged type/slide value
  const setMode = m => setModeS(m);

  // log scale maps the huge 500 – 10,000,000 range onto the slider smoothly
  const LMIN = Math.log(CUS.min), LMAX = Math.log(CUS.max);
  const clampCoins = c => Math.max(CUS.min, Math.min(CUS.max, c));
  const posFromCoins = c => (Math.log(clampCoins(c)) - LMIN) / (LMAX - LMIN);
  const coinsFromPos = t01 => {
    const raw = Math.exp(LMIN + t01 * (LMAX - LMIN));
    return clampCoins(Math.round(raw / CUS.step) * CUS.step);
  };

  const flexValid = coins >= CUS.min && coins <= CUS.max;
  const flexErr = coins > 0 && coins < CUS.min ? t('coinBelowMin')
                : coins > CUS.max ? t('coinAboveMax') : null;

  // "nice" rounding step scaled to the current amount, so the 5 quick chips
  // are always the closest round numbers around wherever the slider/typed value is.
  const niceStep = c => {
    if (c < 5000)        return 500;
    if (c < 20000)       return 1000;
    if (c < 50000)       return 2000;
    if (c < 100000)      return 5000;
    if (c < 500000)      return 10000;
    if (c < 1000000)     return 50000;
    if (c < 5000000)     return 200000;
    return 1000000;
  };
  const nearbyChips = (() => {
    const step = niceStep(coins || CUS.min);
    const center = Math.round((coins || CUS.min) / step) * step;
    const raw = [center - 2*step, center - step, center, center + step, center + 2*step];
    const inRange = raw.filter(v => v >= CUS.min && v <= CUS.max);
    // keep exactly 5 by sliding the window against the range edges
    while (inRange.length < 5 && inRange[0] - step >= CUS.min) inRange.unshift(inRange[0] - step);
    while (inRange.length < 5 && inRange[inRange.length-1] + step <= CUS.max) inRange.push(inRange[inRange.length-1] + step);
    return [...new Set(inRange)].slice(0, 5);
  })();

  const cur = (() => {
    if (mode === 'pack') { const p = packs[packIdx]; return { coins:p.coins, price:p.price, mode }; }
    if (!flexValid) return null;
    return { coins, price: pcCoinPrice(coins, CUS.premium), mode };
  })();

  useSE(() => { onChange(cur); }, [mode, packIdx, coins]);

  const TABS = [
    { id:'pack', icon:'layout-grid',        label:t('coinModePack')   },
    { id:'flex', icon:'sliders-horizontal', label:t('coinModeSlider') },
  ];
  const tagLabel = tag => tag === 'best' ? t('coinTagBest') : tag === 'popular' ? t('coinTagPopular') : tag === 'value' ? t('coinTagValue') : '';
  const sliderPos = Math.round(posFromCoins(coins) * 1000);
  const flexPrice = flexValid ? pcCoinPrice(coins, CUS.premium) : null;

  const onType = e => {
    // normalize Arabic-Indic (0-9) and Persian (۰-۹) digits to ASCII first
    const norm = e.target.value.replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660))
                               .replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0));
    const digits = norm.replace(/\D/g, '');
    setCoins(digits ? Math.min(CUS.max, parseInt(digits, 10)) : 0);
  };

  return (
    <div className="sc-coin">
      {/* segmented mode switcher */}
      <div className="sc-coin-tabs" role="tablist" data-mode={mode}>
        {TABS.map(tab => (
          <button key={tab.id} role="tab" aria-selected={mode === tab.id}
            className={"sc-coin-tab" + (mode === tab.id ? " on" : "")}
            onClick={() => setMode(tab.id)}>
            <Icon name={tab.icon} size={15} sw={2.2}/>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ── Packages ── */}
      {mode === 'pack' && (
        <div className="sc-coin-panel">
          <div className="sc-coin-grid">
            {packs.map((p, i) => (
              <button key={i} className={"sc-coin-card" + (packIdx === i ? " on" : "")} onClick={() => setPackIdx(i)}>
                {p.tag && <span className={"sc-coin-tag sc-coin-tag-" + p.tag}>{tagLabel(p.tag)}</span>}
                <span className="sc-coin-card-amt">{coinFmt(p.coins)}</span>
                <span className="sc-coin-card-unit">{t('coinsUnit')}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Your pick (type OR slide, one value) ── */}
      {mode === 'flex' && (
        <div className="sc-coin-panel">
          <div className={"sc-coin-readout" + (flexErr ? " err" : "")}>
            <div className="sc-coin-readout-l">
              <span className="sc-coin-readout-label">{t('coinYouGet')}</span>
              <div className="sc-coin-entry">
                <span className="sc-coin-entry-value">
                  <input className="sc-coin-entry-input" inputMode="numeric" autoComplete="off"
                    value={coins ? coinFmt(coins) : ''} placeholder="0" onChange={onType}
                    style={{ width: ((coins ? coinFmt(coins) : '0').length) + 'ch' }}
                    aria-label={t('coinYouGet')}/>
                  <span className="sc-coin-entry-caret" aria-hidden="true"></span>
                </span>
                <span className="sc-coin-entry-unit">{t('coinsUnit')}</span>
              </div>
            </div>
          </div>

          <input type="range" className="sc-coin-range" min={0} max={1000} step={1}
            value={sliderPos} onChange={e => setCoins(coinsFromPos(+e.target.value / 1000))}
            style={{ '--pct': (sliderPos / 10) + '%' }}/>

          <div className="sc-coin-chips">
            {nearbyChips.map(v => (
              <button key={v} className={"sc-coin-chip" + (coins === v ? " on" : "")} onClick={() => setCoins(v)}>
                {coinFmt(v)}
              </button>
            ))}
          </div>

          {flexErr && <span className="sc-coin-rule err">{flexErr}</span>}
        </div>
      )}
    </div>
  );
}

function ProductDetailScreen({ product, onBack, onBuyNow, onAddToCart, isSignedIn, onSignIn }) {
  const { lang, t } = useLang();
  const { dark } = useTheme();
  const [isFav, toggleFav] = useFav(product.id);
  const isCoins = !!product.coins;
  const [coinSel, setCoinSel] = useSS(null);
  const hasRegions    = !!(product.regions    && product.regions.length);
  const hasCurrencies = !!(product.currencies && product.currencies.length);
  const hasPicker     = hasRegions || hasCurrencies;
  const pickerItems   = hasRegions ? product.regions : hasCurrencies ? product.currencies : [];
  const lsKey = `pc-picker-${product.id}`;
  const [pickerSel, setPickerSel] = useSS(() => {
    if (!hasPicker) return null;
    try { return JSON.parse(localStorage.getItem(lsKey)); } catch(e) { return null; }
  });
  const effAmts     = hasPicker ? (pickerSel ? pickerSel.amts     : []) : product.amts;
  const effPrice    = hasPicker ? (pickerSel ? pickerSel.price    : null) : product.price;
  const effCur      = hasPicker ? (pickerSel ? pickerSel.cur      : product.cur) : product.cur;
  const effAmtLabels = (pickerSel ? (pickerSel.amtLabels || null) : null)
    || (lang === 'ar' ? (product.amtLabels_ar || product.amtLabels) : product.amtLabels) || null;
  const [amt, setAmt] = useSS(hasPicker ? (pickerSel ? pickerSel.price : null) : product.price);
  const [qty, setQty] = useSS(1);
  const [amtsOpen, setAmtsOpen] = useSS(false);
  const isAR = lang === 'ar';
  const fmt = v => <Money value={v} cur={effCur}/>;
  const pickItem = r => {
    setPickerSel(r);
    setAmt(r.price);
    try { localStorage.setItem(lsKey, JSON.stringify(r)); } catch(e) {}
  };
  const name    = lang === 'ar' ? product.name_ar    : product.name;
  const catName = lang === 'ar' ? product.catName_ar : product.catName;
  const desc    = pcProductDesc(product, lang);
  const redeemSteps = pcRedeemSteps(product, lang);
  const related = PC_PRODUCTS.filter(p => p.id !== product.id).slice(0, 4);

  // SEO: reflect the product in the document title while this page is open
  useSE(() => {
    const prev = document.title;
    document.title = name + ' — Purple Cards';
    return () => { document.title = prev; };
  }, [name]);

  return (
    <div className="sc-page">
      {/* breadcrumb */}
      <div className="sc-breadcrumb">
        <button className="sc-back" onClick={onBack}>
          <Icon name={isAR ? 'arrow-right' : 'arrow-left'} size={18}/>
          {t('backToHome')}
        </button>
        <span className="sc-crumb-sep">/</span>
        <span className="sc-crumb">{catName}</span>
        <span className="sc-crumb-sep">/</span>
        <span className="sc-crumb sc-crumb-active">{name}</span>
      </div>

      {/* main grid */}
      <div className="sc-pdp-grid">
        {/* left: art panel */}
        <div className="sc-pdp-art" style={{background: product.grad}}>
          {hasRegions && pickerSel && (
            <span className="sc-pdp-region-flag" aria-label={isAR ? pickerSel.label : pickerSel.labelEn}>
              {pickerSel.flagSvg
                ? <span dangerouslySetInnerHTML={{__html: pickerSel.flagSvg}} style={{display:'flex',alignItems:'center',justifyContent:'center',width:'100%',height:'100%'}}/>
                : pickerSel.flag}
            </span>
          )}
          <LogoOrLetter id={product.brandId || product.id} letter={product.letter} size={140}/>
          <button className={"pc-fav-btn sc-pdp-fav" + (isFav ? " on" : "")}
            onClick={toggleFav} aria-pressed={isFav}
            aria-label={isFav ? t('removeFromWishlist') : t('addToWishlist')}
            title={isFav ? t('removeFromWishlist') : t('addToWishlist')}>
            <Icon name="heart" size={20} sw={2.2}/>
          </button>
          <div className="sc-pdp-art-glow"></div>
        </div>

        {/* right: info */}
        <div className="sc-pdp-info">
          <div className="sc-pdp-meta">
            <div style={{display:'flex',alignItems:'center',gap:9,flexWrap:'wrap'}}>
              <span className="pc-overline">{catName}</span>
            </div>
            <h1 className="sc-pdp-title">{name}</h1>
            <div className="sc-pdp-stock"><StockTag stock={product.stock}/></div>
          </div>

          {/* description */}
          <p className="sc-pdp-desc">{desc}</p>

          {/* trust strip */}
          <div className="sc-trust-strip">
            <span><Icon name="zap" size={15}/>{t('instantDelivery')}</span>
            <span><Icon name="shield-check" size={15}/>{t('securePayment')}</span>
            <span><Icon name="headphones" size={15}/>{t('support247')}</span>
          </div>

          {/* picker: region (iTunes) or currency (Yalla Ludo) */}
          {hasPicker && (
            <div className="sc-region-wrap">
              <div className="sc-field-label">{hasCurrencies ? t('chooseCurrency') : t('chooseStore')}</div>
              <RegionPicker regions={pickerItems} selected={pickerSel} onPick={pickItem} lang={lang}/>
            </div>
          )}

          {/* amount selector */}
          {isCoins ? (
            <div>
              <div className="sc-field-label">{t('chooseAmount')}</div>
              <CoinSelector value={coinSel} onChange={sel => { setCoinSel(sel); setAmt(sel ? sel.price : null); }} lang={lang}/>
              <div className="sc-price-block sc-price-nodiscount" style={{marginTop:20}}>
                <span className="sc-price-now-plain">{coinSel ? fmt(coinSel.price * qty) : '—'}</span>
              </div>
            </div>
          ) : hasPicker && !pickerSel ? (
            <div className="sc-region-empty">
              <span className="sc-region-empty-flag">{hasCurrencies ? '💰' : '🏪'}</span>
              <span className="sc-region-empty-txt">{t(hasCurrencies ? 'chooseCurrencyFirst' : 'chooseStoreFirst')}</span>
              <span className="sc-region-empty-sub">{t(hasCurrencies ? 'chooseCurrencyFirstSub' : 'chooseStoreFirstSub')}</span>
            </div>
          ) : (<>
          <div className="sc-field-label">{t('chooseAmount')}</div>
          {(() => {
            const hasDisc = !pickerSel && !!(product.originalPrice && product.price !== product.originalPrice);
            const discAmt = hasDisc
              ? (effAmts.includes(product.price) ? product.price : product.originalPrice)
              : null;
            const origDenomPrice = hasDisc
              ? (discAmt === product.price ? product.originalPrice : discAmt)
              : null;

            return (
              <>
                {(() => {
                  const many = effAmts.length > 8;
                  const popular = (pickerSel && pickerSel.popular) || [];
                  // collapsed view leads with the most-bought denominations, then the
                  // lowest ones — and always keeps the current selection visible.
                  const ordered = many
                    ? [...popular.filter(a => effAmts.includes(a)), ...effAmts.filter(a => !popular.includes(a))]
                    : effAmts;
                  let shown = many && !amtsOpen ? ordered.slice(0, 8) : ordered;
                  if (many && !amtsOpen && amt && !shown.includes(amt)) shown = [...shown.slice(0, 7), amt];
                  return (
                    <>
                      {many && !amtsOpen && <div className="sc-amt-hint">{t('popularAmounts')}</div>}
                      <div className={'sc-amt-grid' + (many ? ' many' : '') + (effAmtLabels ? ' named' : '')}>
                        {shown.map(a => {
                          const qLabel = effAmtLabels && effAmtLabels[a];
                          return (
                          <button key={a} className={"sc-amt-btn"+(amt===a?" on":"")} onClick={()=>setAmt(a)}
                            style={{position:'relative'}}>
                            {qLabel ? (
                              <span className="sc-amt-named">
                                <b>{pickerSel && pickerSel.flag ? pickerSel.flag + ' ' : ''}{qLabel}</b>
                                <small>{fmt(a)}</small>
                              </span>
                            ) : fmt(a)}
                            {discAmt && a === discAmt && (
                              <span style={{
                                position:'absolute', top:-7, right:-7,
                                background:'var(--accent-coral)', color:'#fff',
                                fontSize:9, fontWeight:800, padding:'2px 6px',
                                borderRadius:99, lineHeight:1.4,
                                boxShadow:'0 1px 4px rgba(0,0,0,.18)',
                                pointerEvents:'none',
                              }}><Icon name="percent" size={9} sw={2.8}/></span>
                            )}
                          </button>
                          );
                        })}
                      </div>
                      {many && (
                        <button type="button" className="sc-amt-more" onClick={()=>setAmtsOpen(!amtsOpen)}>
                          {amtsOpen ? t('showLessAmounts') : `${t('showAllAmounts')} (${effAmts.length})`}
                          <Icon name={amtsOpen ? 'chevron-up' : 'chevron-down'} size={15} sw={2.4}/>
                        </button>
                      )}
                    </>
                  );
                })()}

                {/* price display */}
                {(() => {
                  if (discAmt && amt === discAmt) {
                    const origTotal = origDenomPrice * qty;
                    const discTotal = product.price * qty;
                    return (
                      <div style={{display:'flex', alignItems:'center', gap:10, margin:'6px 0 14px'}}>
                        <span className="pc-price-old" style={{fontSize:15, color:'var(--fg-3)', fontWeight:500}}>{fmt(origTotal)}</span>
                        <span style={{fontSize:30, color:'var(--accent-coral)', fontWeight:800, fontFamily:'var(--font-display)', lineHeight:1}}>{fmt(discTotal)}</span>
                      </div>
                    );
                  }
                  return (
                    <div className="sc-price-block sc-price-nodiscount">
                      <span className="sc-price-now-plain">{fmt(amt * qty)}</span>
                    </div>
                  );
                })()}
              </>
            );
          })()}
          </>)}

          {/* qty + total */}
          <div className="sc-qty-row">
            <span className="sc-field-label" style={{margin:0}}>{t('quantity')}</span>
            <div className="pc-qty">
              <button onClick={()=>setQty(Math.max(1,qty-1))}>−</button>
              <b style={{fontFamily:'var(--font-display)',fontSize:16,minWidth:22,textAlign:'center'}}>{qty}</b>
              <button onClick={()=>setQty(qty+1)}>+</button>
            </div>
          </div>

          {/* CTAs */}
          <div className="sc-pdp-ctas">
            <button className="pc-btn-block" disabled={(hasPicker && !pickerSel) || (isCoins && !coinSel)} onClick={()=>onBuyNow({...product,amt,qty,coins:coinSel?.coins,line:amt*qty,cur:effCur})}>
              <span style={{display:'inline-flex',alignItems:'center',gap:8}}><Icon name="zap" size={18}/>{t('buyNow')}{amt ? <> · {fmt(amt*qty)}</> : ''}</span>
            </button>
            <button className="pc-btn-block ghost" disabled={(hasPicker && !pickerSel) || (isCoins && !coinSel)} onClick={()=>{onAddToCart({...product,amt,qty,coins:coinSel?.coins,line:amt*qty,cur:effCur});}}>
              <span style={{display:'inline-flex',alignItems:'center',gap:8}}><Icon name="shopping-bag" size={18}/>{t('addToCart')}</span>
            </button>
          </div>

          {/* Purple Points earn preview */}
          {(() => {
            const lineUSD = pcToUSD(amt || 0, effCur) * qty;
            if (!lineUSD) return null;
            if (isSignedIn) {
              const g = pcEarnPreview(lineUSD, PC_MEMBER);
              return (
                <div className="sc-earn" style={{marginTop:16}}>
                  <div className="sc-earn-aura"></div>
                  <div className="sc-earn-head">
                    <span className="sc-earn-coin"><Icon name="sparkles" size={16}/></span>
                    <span className="sc-earn-headline">{isAR ? 'مع هذا المنتج تكسب تقريباً' : 'Buy this and earn about'}</span>
                  </div>
                  <div className="sc-earn-dual">
                    <span className="loy-dual-xp"><span className="pc-xp-ico"></span>+{window.pcN(g.xp)} XP</span>
                    <span className="loy-dual-pp"><Icon name="wallet" size={13}/>+{window.pcN(g.pp)} {isAR ? 'نقطة' : 'PP'}</span>
                  </div>
                </div>
              );
            }
            const gg = pcGuestEarnPreview(lineUSD);
            return (
              <div className="sc-earn sc-earn-guest sc-earn-row" style={{marginTop:16}}>
                <div className="sc-earn-aura"></div>
                <button type="button" className="sc-earn-signin" onClick={() => onSignIn && onSignIn()}>{isAR ? 'تسجيل الدخول' : 'Sign in'}</button>
                <div className="sc-earn-text">
                  <div className="sc-earn-head">
                    <span className="sc-earn-coin"><Icon name="sparkles" size={14}/></span>
                    <span className="sc-earn-headline">{isAR
                      ? <>تكسب <b>+{window.pcN(gg.xp)} XP</b> و<b>+{window.pcN(gg.pp)} نقطة</b></>
                      : <>Earn <b>+{window.pcN(gg.xp)} XP</b> and <b>+{window.pcN(gg.pp)} points</b></>}</span>
                  </div>
                  <div className="sc-earn-sub">{isAR ? 'XP ترفع مستواك، والنقاط تستبدلها بمكافآت' : 'XP raises your level, points unlock rewards'}</div>
                </div>
              </div>
            );
          })()}

          {/* how to redeem */}
          <RedeemDropdown title={t('howToRedeem')} steps={redeemSteps}/>
        </div>{/* /sc-pdp-info */}
      </div>{/* /sc-pdp-grid */}

      {/* related products */}
      <section className="pc-sec">
        <div className="pc-sec-head">
          <div><h2 style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:22,margin:0}}>{t('relatedProducts')}</h2></div>
        </div>
        <div className="sc-related-grid">
          {related.map(p=>(
            <div className="pc-pcard" key={p.id} onClick={()=>onAddToCart({...p,amt:p.price,qty:1,line:p.price})}>
              <div className="art" style={{background:p.grad}}>
                {p.badge&&<span className="bdg bdg-disc" style={{display:'inline-flex',alignItems:'center',background:'var(--accent-coral)',color:'#fff'}}><Icon name="percent" size={11} sw={2.8}/></span>}
                <LogoOrLetter id={p.brandId || p.id} letter={p.letter} size={82}/>
              </div>
              <div className="pbody">
                <div className="cat">{lang==='ar'?p.catName_ar:p.catName}</div>
                <div className="name">{lang==='ar'?p.name_ar:p.name}</div>
                <div className="pfoot">
                  <span className="price"><Money value={p.price} cur={p.cur}/></span>
                  <span className="buy">{t('buy')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ============================================================
   CHECKOUT SCREEN — single-page smart checkout
   ============================================================ */

function detectCardType(num) {
  const n = (num || '').replace(/\s/g, '');
  if (/^4/.test(n)) return 'visa';
  if (/^(5[1-5]|2[2-7])/.test(n)) return 'mc';
  if (/^(440795|440647|421141|588845|968208|493428|539931|558848|557606)/.test(n)) return 'mada';
  return null;
}

function fmtCardNum(val) {
  const d = (val || '').replace(/\D/g, '').slice(0, 16);
  return d.match(/.{1,4}/g)?.join(' ') || d;
}

function fmtExpiry(val) {
  const d = (val || '').replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
}

function RedeemDropdown({ title, steps, cardClass }) {
  const [open, setOpen] = useSS(false);
  return (
    <div className={cardClass || 'sc-redeem-box'}>
      <button onClick={()=>setOpen(o=>!o)} style={{width:'100%',background:'none',border:'none',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'space-between',padding:0,fontFamily:'inherit'}}>
        <span className="sc-box-title" style={{margin:0,display:'flex',alignItems:'center',gap:7}}><Icon name="book-open" size={16}/>{title}</span>
        <span style={{color:'var(--fg-2)',display:'flex',flexShrink:0,transition:'transform .2s',transform:open?'rotate(180deg)':'rotate(0deg)'}}><Icon name="chevron-down" size={18} sw={2.5}/></span>
      </button>
      {open && <div className="sc-steps" style={{marginTop:14}}>
        {steps.map((s,i)=>(
          <div className="sc-step" key={i}>
            <span className="sc-step-num">{i+1}</span>
            <span className="sc-step-txt">{s}</span>
          </div>
        ))}
      </div>}
    </div>
  );
}


function CardTypeChip({ type }) {
  if (type === 'visa') return <span className="sc-ctype sc-ctype-visa">VISA</span>;
  if (type === 'mc') return (
    <span className="sc-ctype sc-ctype-mc">
      <svg viewBox="0 0 32 20" width="28" height="18" style={{display:'block'}}>
        <circle cx="11" cy="10" r="10" fill="#EB001B"/>
        <circle cx="21" cy="10" r="10" fill="#F79E1B"/>
        <path d="M16 2.5a10 10 0 0 1 0 15A10 10 0 0 1 16 2.5z" fill="#FF5F00"/>
      </svg>
    </span>
  );
  if (type === 'mada') return <span className="sc-ctype sc-ctype-mada">mada</span>;
  return <span className="sc-ctype-blank"><Icon name="credit-card" size={16} sw={1.5}/></span>;
}

function ProcessingStep({ label, delay }) {
  const [done, setDone] = useSS(false);
  useSE(() => {
    const id = setTimeout(() => setDone(true), delay + 400);
    return () => clearTimeout(id);
  }, []);
  return (
    <div className={"sc-pstep" + (done ? " sc-pstep-done" : "")}>
      <span className="sc-pstep-icon">
        {done
          ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          : <span className="sc-pstep-spinner"></span>
        }
      </span>
      <span>{label}</span>
    </div>
  );
}

const PAY_TABS_LIST = [
  { id:'card',     labelKey:'payTabCard',  subKey:'payTabCardSub'  },
  { id:'applepay', labelKey:'payTabApple', subKey:'payTabAppleSub' },
  { id:'stcpay',   labelKey:'payTabStc',   subKey:'payTabStcSub'   },
];

function CheckoutScreen({ items, onBack, onSuccess, isSignedIn = true, onSignIn }) {
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  const guestMode = !isSignedIn;

  const [email,        setEmail]        = useSS('');
  const [payTab,       setPayTab]       = useSS('card');
  const [cardNum,      setCardNum]      = useSS('');
  const [cardName,     setCardName]     = useSS('');
  const [expiry,       setExpiry]       = useSS('');
  const [cvv,          setCvv]          = useSS('');
  const [showCvv,      setShowCvv]      = useSS(false);
  const [saveCard,     setSaveCard]     = useSS(false);
  const [promo,        setPromo]        = useSS('');
  const [promoOpen,    setPromoOpen]    = useSS(false);
  const [promoApplied, setPromoApplied] = useSS(false);
  const [placing,      setPlacing]      = useSS(false);
  // N2 mock: stakeholder preview of the guest earn-hook (visual only; member data untouched)
  const [guestPreview, setGuestPreview] = useSS(() => localStorage.getItem('pc-guest-preview') === '1');
  const toggleGuest = () => setGuestPreview(g => { localStorage.setItem('pc-guest-preview', g ? '0' : '1'); return !g; });
  // editable line quantities (checkout summary)
  const [lines, setLines] = useSS(items.map(it => ({ ...it, qty: it.qty || 1 })));
  const setLineQty = (i, d) => setLines(ls => ls.map((it, idx) => idx === i ? { ...it, qty: Math.max(1, (it.qty || 1) + d) } : it));
  const removeLine = (i) => setLines(ls => ls.filter((_, idx) => idx !== i));
  const clearAll = () => onBack();

  const total      = lines.reduce((s, i) => s + pcToUSD(i.amt, i.cur) * (i.qty || 1), 0);
  const discount   = promoApplied ? total * 0.10 : 0;
  const finalTotal = total - discount;
  // Rewards from this order: XP is flat (1 per SAR), Purple Points use the tier multiplier.
  const ppTier     = pcTierById(PC_MEMBER.tierId);
  const gain       = pcEarnPreview(finalTotal, PC_MEMBER);
  const ppEarn     = gain.pp;
  const xpEarn     = gain.xp;
  const ppAfter    = PC_MEMBER.balance + ppEarn;
  const xpAfter    = pcXp(PC_MEMBER) + xpEarn;
  const lvlAfter   = pcLevelInfo({ ...PC_MEMBER, xp: xpAfter, tierId: pcTierByPoints(xpAfter).id });
  const ctype      = detectCardType(cardNum);

  const isCardValid = cardNum.replace(/\s/g,'').length === 16
    && cardName.trim().length > 1
    && expiry.length === 5
    && cvv.length >= 3;

  const canPay = email.includes('@') && (
    payTab === 'applepay' || payTab === 'stcpay' || isCardValid
  );

  const place = () => {
    setPlacing(true);
    setTimeout(() => {
      // real order event — missions & bonuses verify against this, never against button clicks
      window.dispatchEvent(new CustomEvent('pc:order-placed', { detail: {
        sar: Math.round(finalTotal),
        brands: lines.map(l => String(l.brandId || l.id || '').toLowerCase()),
        cats: lines.map(l => String(l.cat || l.catName || '').toLowerCase()),
      }}));
      onSuccess();
    }, 2200);
  };

  return (
    <div className="sc-page">
      <div className="sc-breadcrumb">
        <button className="sc-back" onClick={onBack}>
          <Icon name={isAR ? 'arrow-right' : 'arrow-left'} size={18}/>{t('backToHome')}
        </button>
        <span className="sc-crumb-sep">/</span>
        <span className="sc-crumb sc-crumb-active">{t('checkoutTitle')}</span>
      </div>

      <div className="sc-checkout-grid">

        {/* ── LEFT col: form ── */}
        <div className="sc-checkout-form">

          {/* 1 · Email */}
          <div className="sc-card">
            <h3 className="sc-card-title"><Icon name="mail" size={17}/>{t('emailDelivery')}</h3>
            <p className="sc-card-hint">{t('emailDeliveryHint')}</p>
            <input
              className={"sc-input" + (email && !email.includes('@') ? ' sc-input-err' : '')}
              type="email" placeholder="you@email.com"
              value={email} onChange={e => setEmail(e.target.value)}
              autoComplete="email"
            />
            {email && !email.includes('@') && (
              <span className="sc-err-txt"><Icon name="alert-circle" size={12}/>{t('invalidEmail')}</span>
            )}
          </div>

          {/* 2 · Payment method */}
          <div className="sc-card" style={{marginTop:14}}>
            <h3 className="sc-card-title"><Icon name="credit-card" size={17}/>{t('paymentMethod')}</h3>

            {/* tabs */}
            <div className="sc-ptabs">
              {PAY_TABS_LIST.map(tab => (
                <button key={tab.id} className={"sc-ptab" + (payTab === tab.id ? ' on' : '')} onClick={() => setPayTab(tab.id)}>
                  <span className="sc-ptab-icon">
                    {tab.id === 'card'     && <Icon name="credit-card" size={20} sw={1.6}/>}
                    {tab.id === 'applepay' && (
                      <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.22.14-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.77zM13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
                    )}
                    {tab.id === 'stcpay'   && <span className="sc-ptab-stc-lbl">STC</span>}
                  </span>
                  <span className="sc-ptab-text">
                    <b>{t(tab.labelKey)}</b>
                    <small>{t(tab.subKey)}</small>
                  </span>
                  {payTab === tab.id && (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{position:'absolute',top:8,right:8,color:'var(--violet-600)'}}>
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
                    </svg>
                  )}
                </button>
              ))}
            </div>

            {/* ── card form ── */}
            {payTab === 'card' && (
              <div className="sc-card-form">

                {/* card number */}
                <div className="sc-field">
                  <label className="sc-label">{t('cardNumber')}</label>
                  <div className="sc-input-trail">
                    <input
                      className="sc-input"
                      type="text" inputMode="numeric"
                      placeholder="1234  5678  9012  3456"
                      value={cardNum}
                      onChange={e => setCardNum(fmtCardNum(e.target.value))}
                      autoComplete="cc-number" maxLength={19}
                    />
                    <span className="sc-trail-end"><CardTypeChip type={ctype}/></span>
                  </div>
                </div>

                {/* cardholder name */}
                <div className="sc-field">
                  <label className="sc-label">{t('cardholderName')}</label>
                  <input
                    className="sc-input"
                    type="text" placeholder={t('cardNamePlaceholder')}
                    value={cardName} onChange={e => setCardName(e.target.value)}
                    autoComplete="cc-name"
                  />
                </div>

                {/* expiry + cvv */}
                <div className="sc-field-2col">
                  <div className="sc-field">
                    <label className="sc-label">{t('expiryDate')}</label>
                    <input
                      className="sc-input"
                      type="text" inputMode="numeric"
                      placeholder="MM / YY"
                      value={expiry} onChange={e => setExpiry(fmtExpiry(e.target.value))}
                      autoComplete="cc-exp" maxLength={5}
                    />
                  </div>
                  <div className="sc-field">
                    <label className="sc-label" style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                      <span>{t('cvvLabel')}</span>
                      <button type="button" className="sc-cvv-toggle" onClick={() => setShowCvv(v => !v)}>
                        <Icon name={showCvv ? 'eye-off' : 'eye'} size={12}/> {showCvv ? t('hide') : t('show')}
                      </button>
                    </label>
                    <div className="sc-input-trail">
                      <input
                        className="sc-input"
                        type={showCvv ? 'text' : 'password'}
                        inputMode="numeric" placeholder="•••"
                        value={cvv} onChange={e => setCvv(e.target.value.replace(/\D/g,'').slice(0,4))}
                        autoComplete="cc-csc" maxLength={4}
                      />
                      <span className="sc-trail-end">
                        <svg viewBox="0 0 36 24" width="30" height="20" fill="none" style={{opacity:.35,display:'block'}}>
                          <rect x="1" y="1" width="34" height="22" rx="4" stroke="currentColor" strokeWidth="1.2"/>
                          <rect x="1" y="7" width="34" height="5" fill="currentColor" opacity=".4"/>
                          <rect x="22" y="14" width="10" height="4" rx="2" fill="currentColor" opacity=".7"/>
                        </svg>
                      </span>
                    </div>
                    <span className="sc-hint-txt">{t('cvvHint')}</span>
                  </div>
                </div>

                {/* accepted cards */}
                <div className="sc-accepted">
                  <span className="sc-accepted-lbl">{t('acceptedLabel')}</span>
                  <span className="sc-card-chip sc-chip-visa">VISA</span>
                  <span className="sc-card-chip sc-chip-mc">
                    <svg viewBox="0 0 32 20" width="26" height="16">
                      <circle cx="11" cy="10" r="10" fill="#EB001B"/>
                      <circle cx="21" cy="10" r="10" fill="#F79E1B"/>
                      <path d="M16 2.5a10 10 0 0 1 0 15A10 10 0 0 1 16 2.5z" fill="#FF5F00"/>
                    </svg>
                  </span>
                  <span className="sc-card-chip sc-chip-mada">mada</span>
                  <span className="sc-card-chip sc-chip-amex">AMEX</span>
                </div>

                {/* save card */}
                <label className="sc-save-row">
                  <input type="checkbox" checked={saveCard} onChange={e => setSaveCard(e.target.checked)}/>
                  <span>{t('saveCard')}</span>
                </label>

                {/* 3DS note */}
                <div className="sc-3ds-note">
                  <Icon name="shield-check" size={13}/>
                  {t('threeDsNote')}
                </div>
              </div>
            )}

            {/* ── Apple Pay panel ── */}
            {payTab === 'applepay' && (
              <div className="sc-wallet-panel">
                <div className="sc-wallet-logo sc-wl-apple">
                  <svg viewBox="0 0 24 24" fill="currentColor" width="38" height="38"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.22.14-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.77zM13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
                </div>
                <div className="sc-wallet-body">
                  <b className="sc-wallet-name">Apple Pay</b>
                  <p>{t('applePayBody')}</p>
                  <div className="sc-wallet-chips"><span>{t('chipFaceId')}</span><span>{t('chipTouchId')}</span><span>{t('chipInstant')}</span></div>
                </div>
              </div>
            )}

            {/* ── STC Pay panel ── */}
            {payTab === 'stcpay' && (
              <div className="sc-wallet-panel">
                <div className="sc-wallet-logo sc-wl-stc"><span>STC</span></div>
                <div className="sc-wallet-body">
                  <b className="sc-wallet-name">STC Pay</b>
                  <p>{t('stcPayBody')}</p>
                  <div className="sc-wallet-chips"><span>{t('chipOtp')}</span><span>{t('chipInstant')}</span></div>
                </div>
              </div>
            )}
          </div>

          {/* 3 · Promo code — collapsible */}
          <div className="sc-promo-well" style={{marginTop:14}}>
            <button className="sc-promo-trigger" onClick={() => setPromoOpen(o => !o)}>
              <Icon name="tag" size={15}/>
              <span>{t('havePromo')}</span>
              <Icon name={promoOpen ? 'chevron-up' : 'chevron-down'} size={15}/>
            </button>
            {promoOpen && (
              <div className="sc-promo-body">
                <div className="sc-promo-row">
                  <input className="sc-input" placeholder={t('promoPlaceholder')} value={promo} onChange={e => setPromo(e.target.value)} style={{flex:1}}/>
                  <button className="sc-promo-btn" onClick={() => { if(promo.trim()) setPromoApplied(true); }}>{t('applyPromo')}</button>
                </div>
                {promoApplied && <div className="sc-promo-success"><Icon name="check-circle-2" size={14}/>{t('promoApplied')}</div>}
              </div>
            )}
          </div>

          {/* 4 · Pay button */}
          <button
            className="pc-btn-block sc-paynow-btn"
            style={{marginTop:20}}
            onClick={place}
            disabled={!canPay || placing}
          >
            <span className="sc-paynow-inner"><Icon name="lock" size={18}/>{t('payNow')} · <Money value={finalTotal} cur="$"/></span>
          </button>

          {/* Full-screen processing overlay — eliminates white flash */}
          {placing && (
            <div className="sc-processing-overlay">
              <div className="sc-processing-card">
                <div className="sc-processing-rings">
                  <div className="sc-pr-ring sc-pr-ring-1"></div>
                  <div className="sc-pr-ring sc-pr-ring-2"></div>
                  <div className="sc-pr-ring sc-pr-ring-3"></div>
                  <div className="sc-pr-icon"><Icon name="lock" size={28}/></div>
                </div>
                <p className="sc-processing-title">{t('processingPayment')}</p>
                <ProcessingStep label={t('procEncrypt')} delay={0}/>
                <ProcessingStep label={t('procBank')} delay={700}/>
                <ProcessingStep label={t('procConfirm')} delay={1500}/>
              </div>
            </div>
          )}

          {/* trust bar */}
          <div className="sc-trust-bar">
            <span><Icon name="lock" size={12}/> {t('tbSsl')}</span>
            <span className="sc-tb-dot"></span>
            <span>{t('tbPci')}</span>
            <span className="sc-tb-dot"></span>
            <span><Icon name="shield-check" size={12}/> {t('tb3ds')}</span>
            <span className="sc-tb-dot"></span>
            <span>{t('tbMoneyback')}</span>
          </div>
        </div>

        {/* ── RIGHT col: order summary ── */}
        <div className="sc-order-summary">
          <h3 className="sc-card-title" style={{marginBottom:16,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <span style={{display:'flex',alignItems:'center',gap:8}}><Icon name="shopping-bag" size={18}/>{t('orderSummary')}</span>
            {lines.length > 0 && <button type="button" className="sc-summary-clear" onClick={clearAll}>{t('cancelOrder')}</button>}
          </h3>
          {lines.length === 0 && <div className="sc-summary-empty">{t('emptyCart')}</div>}
          {lines.map((it, i) => (
            <div className="sc-summary-line" key={i}>
              <div className="sc-summary-thumb" style={{background:it.grad}}>{it.letter}</div>
              <div className="sc-summary-info">
                <b>{lang==='ar' ? it.name_ar : it.name}</b>
                <span><Money value={it.amt} cur={it.cur}/> × {it.qty||1}</span>
                <div className="pc-qty sc-summary-qty">
                  <button type="button" onClick={() => setLineQty(i, -1)} aria-label="−">−</button>
                  <b>{it.qty||1}</b>
                  <button type="button" onClick={() => setLineQty(i, 1)} aria-label="+">+</button>
                </div>
              </div>
              <div className="sc-summary-right">
                <b><Money value={pcToUSD(it.amt, it.cur)*(it.qty||1)} cur="$"/></b>
                <button type="button" className="sc-summary-remove" onClick={() => removeLine(i)} aria-label={t('remove')}><Icon name="trash-2" size={15}/></button>
              </div>
            </div>
          ))}
          <div className="sc-summary-divider"></div>
          <div className="sc-summary-row"><span>{t('subtotal')}</span><span><Money value={total} cur="$"/></span></div>
          {promoApplied && <div className="sc-summary-row" style={{color:'var(--success)'}}><span>{t('promoLine')}</span><span>−<Money value={discount} cur="$"/></span></div>}
          <div className="sc-summary-row" style={{color:'var(--success)'}}><span>{t('serviceFee')}</span><span><Money value={0} cur="$"/></span></div>
          <div className="sc-summary-divider"></div>
          <div className="sc-summary-row sc-summary-total"><span>{t('total')}</span><span><Money value={finalTotal} cur="$"/></span></div>

          {/* Purple Points earn preview — member view, or guest sign-in hook (real guest OR admin preview) */}
          {!(guestMode || guestPreview) ? (
          <div className="sc-earn">
            <div className="sc-earn-aura" aria-hidden="true"></div>
            <div className="sc-earn-head">
              <span className="sc-earn-coin"><Icon name="sparkles" size={16}/></span>
              <span className="sc-earn-headline">{isAR ? 'رح تكسب تقريباً' : "You'll earn about"}</span>
            </div>
            <div className="sc-earn-dual">
              <span className="loy-dual-xp"><span className="pc-xp-ico"></span>+{window.pcN(xpEarn)} XP</span>
              <span className="loy-dual-pp"><Icon name="wallet" size={13}/>+{window.pcN(ppEarn)} {isAR ? 'نقطة' : 'PP'}</span>
            </div>
            <div className="sc-earn-sub">{isAR
              ? `تتأكد بعد ما يكتمل طلبك · معدل ${ppTier.mult}×`
              : `Confirmed once your order completes · ${ppTier.mult}× rate`}</div>
            <div className="sc-earn-flow">
              <div className="sc-earn-cell"><small>{t('earnCurrent')}</small><b>{window.pcN(PC_MEMBER.balance)}</b></div>
              <Icon name={isAR ? 'arrow-left' : 'arrow-right'} size={16}/>
              <div className="sc-earn-cell"><small>{t('earnAfter')}</small><b className="up">{window.pcN(ppAfter)}</b></div>
            </div>
            <div className="sc-earn-bar"><span style={{width: Math.round(lvlAfter.pct*100)+'%'}}></span></div>
            <div className="sc-earn-prog">{lvlAfter.maxed
              ? (isAR ? 'أعلى مستوى · أقوى معدل' : 'Top level · best rate')
              : (isAR ? `${window.pcN(lvlAfter.toNext)} XP للمستوى ${lvlAfter.globalLevel + 1}` : `${window.pcN(lvlAfter.toNext)} XP to Level ${lvlAfter.globalLevel + 1}`)}</div>
          </div>
          ) : (
          <div className="sc-earn sc-earn-guest">
            <div className="sc-earn-aura" aria-hidden="true"></div>
            <div className="sc-earn-head">
              <span className="sc-earn-coin"><Icon name="star" size={16}/></span>
              <span className="sc-earn-headline">{isAR
                ? <>سجّل دخول واكسب <b>+{window.pcN(Math.round(finalTotal))} XP</b> و<b>+{window.pcN(Math.round(finalTotal * PC_EARN_RATE))} نقطة</b> على هذا الطلب</>
                : <>Sign in to earn <b>+{window.pcN(Math.round(finalTotal))} XP</b> and <b>+{window.pcN(Math.round(finalTotal * PC_EARN_RATE))} points</b> on this order</>}</span>
            </div>
            <div className="sc-earn-sub">{isAR ? 'انضم لولاء بيربل مجاناً — XP ترفع مستواك وكل 200 نقطة = 1 ريال' : 'Join Purple Loyalty free — XP raises your level, 200 points = SAR 1'}</div>
            <button type="button" className="sc-earn-signin" onClick={() => onSignIn && onSignIn()}>{isAR ? 'تسجيل الدخول' : 'Sign in'}</button>
          </div>
          )}
          <button type="button" className="sc-guest-toggle" onClick={toggleGuest}>
            <Icon name="eye" size={13}/>{(guestMode || guestPreview)
              ? (isAR ? 'معاينة: زائر' : 'Preview: guest')
              : (isAR ? 'معاينة كزائر (للعرض فقط)' : 'Preview as guest (demo only)')}
          </button>

          {/* what happens next */}
          <div className="sc-whats-next">
            <div className="sc-wn-title"><Icon name="zap" size={14}/>{t('whatsNext')}</div>
            <div className="sc-wn-item"><span className="sc-wn-num">1</span>{t('wn1')}</div>
            <div className="sc-wn-item"><span className="sc-wn-num">2</span>{t('wn2')}</div>
            <div className="sc-wn-item"><span className="sc-wn-num">3</span>{t('wn3')}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   ORDER SUCCESS SCREEN
   ============================================================ */
function pcGenCode(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const next = () => { h = (h * 1103515245 + 12345) >>> 0; return (h >>> 16); }; // high bits avoid LCG low-bit periodicity
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const seg = () => Array.from({ length: 4 }, () => chars[next() % chars.length]).join('');
  return `PCX-${seg()}-${seg()}-${seg()}`;
}

function OrderCodeCard({ item, code, lang, steps, showHow }) {
  const [copied, setCopied] = useSS(false);
  const [howOpen, setHowOpen] = useSS(false);
  const copy = () => {
    try { navigator.clipboard.writeText(code); } catch(e) {}
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const name = lang === 'ar' ? (item.name_ar || item.name) : (item.name || item.name_ar);
  return (
    <div className="sc-code-section">
      <div className="sc-code-item-head">
        <span className="sc-code-item-art" style={{ background: item.grad || 'var(--grad-brand)' }}>
          <LogoOrLetter id={item.brandId || item.id} letter={item.letter} size={20}/>
        </span>
        <span className="sc-code-item-name">
          {name}
          {item.coins ? ` · ${Number(item.coins).toLocaleString('en-US')} ${lang === 'ar' ? 'كوين' : 'coins'}` : ''}
          {item.qty > 1 ? ` ×${item.qty}` : ''}
        </span>
      </div>
      <div className="sc-code-box">
        <code className="sc-code">{code}</code>
        <div className="sc-code-actions">
          <button className="sc-copy-btn" onClick={copy}>
            <Icon name={copied ? "check" : "copy"} size={16}/>
            {copied ? (lang === 'ar' ? 'انتسخ' : 'Copied') : (lang === 'ar' ? 'نسخ' : 'Copy')}
          </button>
        </div>
      </div>
      {showHow && (
        <button className={"sc-how-link" + (howOpen ? " on" : "")} onClick={() => setHowOpen(o => !o)} aria-expanded={howOpen}>
          {lang === 'ar' ? 'كيف تستخدمه؟' : 'How to use it?'}
          <Icon name="chevron-down" size={14} sw={2.5} className="sc-how-chev"/>
        </button>
      )}
      {showHow && howOpen && (
        <div className="sc-steps sc-code-steps">
          {steps.map((s, i) => (
            <div className="sc-step" key={i}>
              <span className="sc-step-num">{i + 1}</span>
              <span className="sc-step-txt">{s}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function OrderSuccessScreen({ items, onBuyAgain, onBrowse }) {
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  const list = items && items.length ? items : [];
  // tier-up detection: did this order's points push the member into a new tier?
  const [tierUp] = useSS(() => {
    const totalUSD = list.reduce((s, i) => s + pcToUSD(i.amt, i.cur) * (i.qty || 1), 0);
    const before = pcTierById(PC_MEMBER.tierId);
    const after = pcTierByPoints(pcXp(PC_MEMBER) + Math.round(totalUSD * PC_XP_RATE));
    return after.id !== before.id ? after : null;
  });
  // What this order awarded, and where it leaves the level track.
  const gain     = pcEarnPreview(totalUSD, PC_MEMBER);
  const xpAfter  = pcXp(PC_MEMBER) + gain.xp;
  const lvlAfter = pcLevelInfo({ ...PC_MEMBER, xp: xpAfter, tierId: pcTierByPoints(xpAfter).id });
  useSE(() => {
    if (tierUp && window.pcConfettiBig) window.pcConfettiBig();
    window.lucide && window.lucide.createIcons();
  }, [tierUp]);
  // tier-up = an event: push an in-app notification + (mock) email, once
  const [showTierModal, setShowTierModal] = useSS(!!tierUp);
  useSE(() => {
    if (!tierUp) return;
    window.dispatchEvent(new CustomEvent('pc:notify', { detail: {
      type: 'tier', grad: tierUp.grad,
      title_en: `Congrats! You reached ${tierUp.name} tier — now earning ${tierUp.mult}× points`,
      title_ar: `مبروك! وصلت مرتبة ${tierUp.name_ar} — الآن تكسب ${tierUp.mult}× نقاط`,
    }}));
  }, [tierUp]);
  const [ref] = useSS(() => '#PC-' + new Date().toISOString().slice(0,10).replace(/-/g,'') + '-' + (1000 + Math.floor(Math.random()*9000)));
  const [codes] = useSS(() => list.map((it, i) => pcGenCode((it.id ?? it.brandId ?? it.name ?? 'x') + '-' + i + '-' + Date.now())));

  // per-item redemption steps; only split per-card when the order spans >1 distinct method
  const stepsFor = it => pcRedeemSteps(it, lang);
  const distinctMethods = new Set(list.map(it => JSON.stringify(stepsFor(it))));
  const multiMethod = distinctMethods.size > 1;
  const singleSteps = list.length ? stepsFor(list[0]) : [t('redeemStep1'), t('redeemStep2'), t('redeemStep3')];

  return (
    <div className="sc-page sc-success-page">
      {tierUp && showTierModal && ReactDOM.createPortal(
        <div className="sc-tierup-modal-scrim" onClick={() => setShowTierModal(false)}>
          <div className="sc-tierup-modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
            <div className="sc-tierup-hero" style={{ background: tierUp.grad }}>
              <span className="sc-tierup-hero-glow" aria-hidden="true"></span>
              <span className="sc-tierup-hero-shine" aria-hidden="true"></span>
              <span className="sc-tierup-spark s1" aria-hidden="true">✦</span>
              <span className="sc-tierup-spark s2" aria-hidden="true">✦</span>
              <span className="sc-tierup-spark s3" aria-hidden="true">✧</span>
              <span className="sc-tierup-spark s4" aria-hidden="true">✧</span>
              <button className="sc-tierup-modal-x" onClick={() => setShowTierModal(false)} aria-label={isAR ? 'إغلاق' : 'Close'}><Icon name="x" size={18}/></button>
              <span className="sc-tierup-hero-ring"><i data-lucide={tierUp.icon}></i></span>
              <p className="sc-tierup-modal-kicker">{isAR ? 'ترقية مرتبة' : 'Tier unlocked'}</p>
              <h2 className="sc-tierup-modal-title">{isAR ? `وصلت مرتبة ${tierUp.name_ar}` : `You reached ${tierUp.name}`}</h2>
            </div>
            <div className="sc-tierup-mult">
              <b style={{ backgroundImage: tierUp.grad }}>{tierUp.mult}×</b><span>{isAR ? 'نقاط بيربل على كل شراء' : 'Purple Points per purchase'}</span>
            </div>
            <div className="sc-tierup-body">
              <ul className="sc-tierup-modal-perks">
                {(tierUp.perks || []).slice(0, 3).map((p, i) => (
                  <li key={i} style={{ animationDelay: (0.3 + i * 0.12) + 's' }}><span className="sc-tierup-perk-check"><Icon name="check" size={12} sw={3.5}/></span>{isAR ? p.ar : p.en}</li>
                ))}
              </ul>
              <div className="sc-tierup-modal-email"><Icon name="mail-check" size={14}/>{isAR ? 'أرسلنا تفاصيل مستواك الجديد على بريدك' : 'We emailed your new tier details'}</div>
              <button className="pc-btn-block" onClick={() => setShowTierModal(false)}>{isAR ? 'رائع، تابع' : 'Awesome, continue'}</button>
            </div>
          </div>
        </div>,
        document.body
      )}
      <div className="sc-success-wrap">
        {/* mascot */}
        <div className="sc-success-mascot">
          <img src="media/embedded-006.png" alt="Purple Cards mascot"/>
        </div>

        {/* headline */}
        <div className="sc-success-glow"></div>
        <div className="sc-success-content">
          <div className="sc-success-check"><Icon name="check" size={28} sw={3}/></div>
          <h1 className="sc-success-title">{t('successTitle')} 🎉</h1>
          <p className="sc-success-sub">{t('successSub')}</p>
          <p className="sc-success-ref"><Icon name="hash" size={13}/>{t('orderRef')}: <b>{ref}</b></p>

          <div className="sc-success-earned" role="status">
            <div className="sc-earn-dual">
              <span className="loy-dual-xp"><span className="pc-xp-ico"></span>+{window.pcN(gain.xp)} XP</span>
              <span className="loy-dual-pp"><Icon name="wallet" size={13}/>+{window.pcN(gain.pp)} {isAR ? 'نقطة' : 'PP'}</span>
            </div>
            <small>{lvlAfter.maxed
              ? (isAR ? 'أعلى مستوى · تكسب بأقوى معدل 💎' : 'Top level · earning at the best rate 💎')
              : (isAR ? `${window.pcN(lvlAfter.toNext)} XP للمستوى ${lvlAfter.globalLevel + 1} · +${window.pcN(pcLevelReward(lvlAfter.globalLevel + 1))} نقطة` : `${window.pcN(lvlAfter.toNext)} XP until Level ${lvlAfter.globalLevel + 1} · +${window.pcN(pcLevelReward(lvlAfter.globalLevel + 1))} points`)}</small>
          </div>

          {tierUp && (
            <div className="sc-tierup-banner" role="status">
              <span className="sc-tierup-icon" style={{ background: tierUp.grad }}><i data-lucide={tierUp.icon}></i></span>
              <span className="sc-tierup-txt">
                <b>{isAR ? `مبروك! وصلت مرتبة ${tierUp.name_ar} 🎉` : `Congrats! You reached ${tierUp.name} tier 🎉`}</b>
                <small>{isAR ? `معدل نقاطك الجديد ${tierUp.mult}×` : `Your new points rate is ${tierUp.mult}×`}</small>
              </span>
            </div>
          )}

          {/* one code per purchased item */}
          <div className="sc-code-label">{list.length > 1 ? (lang === 'ar' ? 'أكوادك' : 'Your codes') : t('yourCode')}</div>
          <div className="sc-code-list">
            {list.map((it, i) => (
              <OrderCodeCard key={i} item={it} code={codes[i]} lang={lang} steps={stepsFor(it)} showHow={multiMethod}/>
            ))}
          </div>

          {/* shared how-to-use — only when all items redeem the same way */}
          {!multiMethod && (
            <RedeemDropdown title={t('howToUse')} steps={singleSteps} cardClass="sc-how-card"/>
          )}

          {/* CTAs */}
          <div className="sc-success-ctas">
            <button className="pc-btn-block" onClick={onBuyAgain}>
              <span style={{display:'inline-flex',alignItems:'center',gap:8}}><Icon name="refresh-cw" size={16}/>{t('buyAgain')}</span>
            </button>
            <button className="pc-btn-block ghost" onClick={onBrowse}>
              <span style={{display:'inline-flex',alignItems:'center',gap:8}}><Icon name="grid" size={16}/>{t('browseMore')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { ProductDetailScreen, CheckoutScreen, OrderSuccessScreen });
