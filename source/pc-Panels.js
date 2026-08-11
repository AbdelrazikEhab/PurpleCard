// Purple Cards — Product modal, Cart drawer, Checkout success, Sign-in (bilingual)
const { useState: useStateP } = React;

function ProductModal({ p, onClose, onAdd, onBuyNow, isSignedIn, onSignIn }) {
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  const hasRegions    = !!(p && p.regions    && p.regions.length);
  const hasCurrencies = !!(p && p.currencies && p.currencies.length);
  const hasPicker     = hasRegions || hasCurrencies;
  const pickerItems   = hasRegions ? p.regions : hasCurrencies ? p.currencies : [];
  const lsKey = p ? `pc-picker-${p.id}` : '';
  const [pickerSel, setPickerSel] = useStateP(() => {
    if (!hasPicker) return null;
    try { return JSON.parse(localStorage.getItem(lsKey)); } catch(e) { return null; }
  });
  const [amt, setAmt] = useStateP(hasPicker ? (pickerSel ? pickerSel.price : null) : (p ? p.price : null));
  const [qty, setQty] = useStateP(1);
  const [amtsOpen, setAmtsOpen] = useStateP(false);
  if (!p) return null;
  const effAmts = hasPicker ? (pickerSel ? pickerSel.amts : []) : p.amts;
  const effCur  = hasPicker ? (pickerSel ? pickerSel.cur  : p.cur) : p.cur;
  const effAmtLabels = (pickerSel ? (pickerSel.amtLabels || null) : null)
    || (lang === 'ar' ? (p.amtLabels_ar || p.amtLabels) : p.amtLabels) || null;
  const fmt = v => <Money value={v} cur={effCur}/>;
  const pickItem = r => {
    setPickerSel(r);
    setAmt(r.price);
    try { localStorage.setItem(lsKey, JSON.stringify(r)); } catch(e) {}
  };
  const name    = lang === 'ar' ? p.name_ar    : p.name;
  const catName = lang === 'ar' ? p.catName_ar : p.catName;
  return (
    <>
      <div className="pc-scrim" onClick={onClose}></div>
      <div className="pc-modal">
        <div className="pc-modal-card" onClick={e => e.stopPropagation()}>
          <div style={{padding:'22px 24px 0',display:'flex',alignItems:'flex-start',gap:20}}>
            <button className="pc-x" style={{order:2,flexShrink:0}} onClick={onClose}><Icon name="x" size={18}/></button>
            <div style={{flex:1,order:1,textAlign:'start',paddingTop:4}}>
              <div className="pc-overline">{catName}</div>
              <h3 style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:24,margin:'6px 0 10px',lineHeight:1.2}}>{name}</h3>
              <StockTag stock={p.stock}/>
            </div>
            <div style={{width:300,order:0,flexShrink:0,aspectRatio:'16/11',background:p.grad,borderRadius:20,display:'grid',placeItems:'center',overflow:'hidden',boxShadow:'inset 0 1px 0 rgba(255,255,255,.25), 0 10px 24px -12px rgba(60,20,110,.4)',position:'relative'}}>
              {hasRegions && pickerSel && (
                <span className="sc-pdp-region-flag" aria-label={isAR ? pickerSel.label : pickerSel.labelEn}>
                  {pickerSel.flagSvg
                    ? <span dangerouslySetInnerHTML={{__html: pickerSel.flagSvg}} style={{display:'flex',alignItems:'center',justifyContent:'center',width:'100%',height:'100%'}}/>
                    : pickerSel.flag}
                </span>
              )}
              <LogoOrLetter id={p.brandId || p.id} letter={p.letter} size={120}/>
            </div>
          </div>
          <div style={{padding:'20px 24px 0'}}>
            {hasPicker && (
              <div className="sc-region-wrap" style={{marginBottom:20}}>
                <div className="sc-field-label">{hasCurrencies ? t('chooseCurrency') : t('chooseStore')}</div>
                <RegionPicker regions={pickerItems} selected={pickerSel} onPick={pickItem} lang={lang}/>
              </div>
            )}
            {hasPicker && !pickerSel ? (
              <div className="sc-region-empty">
                <span className="sc-region-empty-flag">{hasCurrencies ? '💰' : '🏪'}</span>
                <span className="sc-region-empty-txt">{t(hasCurrencies ? 'chooseCurrencyFirst' : 'chooseStoreFirst')}</span>
                <span className="sc-region-empty-sub">{t(hasCurrencies ? 'chooseCurrencyFirstSub' : 'chooseStoreFirstSub')}</span>
              </div>
            ) : (<>
            <div style={{marginBottom:10,fontSize:12.5,fontWeight:700,color:'var(--fg-2)'}}>{t('chooseAmount')}</div>
            {(() => {
              const many = effAmts.length > 8;
              const popular = (pickerSel && pickerSel.popular) || [];
              const ordered = many
                ? [...popular.filter(a => effAmts.includes(a)), ...effAmts.filter(a => !popular.includes(a))]
                : effAmts;
              let shown = many && !amtsOpen ? ordered.slice(0, 8) : ordered;
              if (many && !amtsOpen && amt && !shown.includes(amt)) shown = [...shown.slice(0, 7), amt];
              return (
                <>
                  {many && !amtsOpen && <div className="pc-amt-hint">{t('popularAmounts')}</div>}
                  <div className={'pc-amts' + (many ? ' many' : '') + (many && amtsOpen ? ' open' : '') + (effAmtLabels ? ' named' : '')}>
                    {shown.map(a => {
                      const qLabel = effAmtLabels && effAmtLabels[a];
                      return (
                        <button key={a} className={"pc-amt" + (amt === a ? " on" : "")} onClick={() => setAmt(a)}>
                          {qLabel ? (
                            <span className="sc-amt-named">
                              <b>{pickerSel && pickerSel.flag ? pickerSel.flag + ' ' : ''}{qLabel}</b>
                              <small>{fmt(a)}</small>
                            </span>
                          ) : fmt(a)}
                        </button>
                      );
                    })}
                  </div>
                  {many && (
                    <button type="button" className="sc-amt-more" onClick={() => setAmtsOpen(!amtsOpen)}>
                      {amtsOpen ? t('showLessAmounts') : `${t('showAllAmounts')} (${effAmts.length})`}
                      <Icon name={amtsOpen ? 'chevron-up' : 'chevron-down'} size={15} sw={2.4}/>
                    </button>
                  )}
                </>
              );
            })()}
            <div style={{display:'flex',alignItems:'flex-end',justifyContent:'space-between',marginTop:22,gap:24}}>
              <div>
                <div style={{fontSize:12,fontWeight:700,color:'var(--fg-3)',marginBottom:6}}>{t('total')}</div>
                <div style={{fontFamily:'var(--font-display)',fontWeight:800,fontSize:26,lineHeight:1}}>{amt ? fmt(amt * qty) : '—'}</div>
              </div>
              <div style={{textAlign:'end'}}>
                <div style={{fontSize:12,fontWeight:700,color:'var(--fg-3)',marginBottom:6}}>{t('quantity')}</div>
                <div className="pc-qty">
                  <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
                  <b style={{fontFamily:'var(--font-display)',fontSize:16,minWidth:18,textAlign:'center'}}>{qty}</b>
                  <button onClick={() => setQty(qty + 1)}>+</button>
                </div>
              </div>
            </div>
            </>)}
          </div>
          {!isSignedIn && (
            <div style={{padding:'14px 24px 0'}}>
              <button onClick={onSignIn} style={{width:'100%',display:'flex',alignItems:'center',gap:10,background:'var(--violet-50)',border:'1px solid var(--violet-100)',borderRadius:12,padding:'11px 14px',cursor:'pointer',textAlign:'start',fontFamily:'inherit'}}>
                <span style={{width:30,height:30,borderRadius:8,flexShrink:0,display:'grid',placeItems:'center',background:'var(--grad-brand)',color:'#fff'}}><Icon name="star" size={15}/></span>
                <span style={{flex:1,fontSize:12.5,fontWeight:700,color:'var(--violet-700)',lineHeight:1.35}}>
                  {lang==='ar' ? <>اكسب <b>+{Math.round(pcToUSD(amt||0,effCur)*qty*PC_EARN_RATE)} نقطة</b> مع هذا المنتج · سجّل مجاناً</> : <>Earn <b>+{Math.round(pcToUSD(amt||0,effCur)*qty*PC_EARN_RATE)} points</b> on this · sign up free</>}
                </span>
                <Icon name={lang==='ar'?'chevron-left':'chevron-right'} size={16}/>
              </button>
            </div>
          )}
          <div style={{padding:'20px 24px 22px',display:'flex',gap:12,alignItems:'stretch'}}>
            <button className="pc-btn-block" style={{flex:'1 1 58%'}} disabled={hasPicker && !pickerSel} onClick={() => onBuyNow({...p, amt, qty, cur: effCur, line: amt * qty})}>
              <span style={{display:'inline-flex',alignItems:'center',gap:8,justifyContent:'center'}}>
                <Icon name="zap" size={18}/> {t('buyNow')}{amt ? <> · {fmt(amt * qty)}</> : ''}
              </span>
            </button>
            <button className="pc-btn-block ghost" style={{flex:'1 1 42%'}} disabled={hasPicker && !pickerSel} onClick={() => onAdd({...p, amt, qty, cur: effCur, line: amt * qty})}>
              <span style={{display:'inline-flex',alignItems:'center',gap:8,justifyContent:'center'}}>
                <Icon name="shopping-bag" size={18}/> {t('addToCart')}
              </span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function CartDrawer({ items, onClose, onCheckout, onQty, onRemove, onReorder, isSignedIn }) {
  const { lang, t } = useLang();
  const isAR = lang === 'ar';
  const totalUSD = items.reduce((s, i) => s + pcToUSD(i.amt, i.cur) * i.qty, 0);
  const recent = (typeof PcOrders !== 'undefined' ? PcOrders.recentItems(6) : [])
    .filter(r => !items.some(it => (it.id === r.id) && ((it.coins || it.amt) === (r.coins || r.amt))));
  return (
    <>
      <div className="pc-scrim" onClick={onClose}></div>
      <aside className="pc-drawer">
        <div className="pc-drawer-head">
          <h3>{t('yourCart')}</h3>
          <button className="pc-x" onClick={onClose}><Icon name="x" size={18}/></button>
        </div>
        <div className="pc-drawer-body">
          {items.length === 0 ? (
            <div className="pc-empty">
              <img src="media/embedded-003.png" style={{width:140,height:160,objectFit:'contain',objectPosition:'center bottom',margin:'0 auto 12px',display:'block'}}/>
              <p style={{fontWeight:600}}>{t('emptyCart')}</p>
            </div>
          ) : items.map((it, idx) => (
            <div className="pc-line" key={idx}>
              <div className="th" style={{background: it.grad, display:'grid', placeItems:'center'}}>
                <LogoOrLetter id={it.brandId || it.id} letter={it.letter} size={44}/>
              </div>
              <div className="info">
                <b>{lang === 'ar' ? it.name_ar : it.name}</b>
                {it.coins ? <span style={{fontWeight:700,color:'var(--violet-600)'}}>{it.coins.toLocaleString('en-US')} {t('coinsUnit')}</span> : null}
                <span>{it.cur === '$' ? <Money value={it.amt} cur="$"/> : <Money value={it.amt} cur={it.cur}/>} {t('each')}</span>
              </div>
              <div className="pc-line-actions">
                <div className="pc-qty">
                  <button onClick={() => onQty(idx, -1)} disabled={it.qty <= 1}>−</button>
                  <b style={{minWidth:14,textAlign:'center'}}>{it.qty}</b>
                  <button onClick={() => onQty(idx, 1)}>+</button>
                </div>
                <button className="pc-line-del" onClick={() => onRemove(idx)} aria-label={t('remove')}>
                  <Icon name="trash-2" size={16}/>
                </button>
              </div>
            </div>
          ))}

          {isSignedIn && onReorder && recent.length > 0 && (
            <div className="pc-reorder-block">
              <div className="pc-reorder-block-head">
                <Icon name="rotate-ccw" size={14} sw={2.4}/>
                <span>{isAR ? 'اطلبها مرة ثانية' : 'Order again'}</span>
              </div>
              {recent.map((it, i) => {
                const name = isAR ? (it.name_ar || it.name) : (it.name || it.name_ar);
                return (
                  <div className="pc-reorder-line" key={i}>
                    <div className="th" style={{background: it.grad, display:'grid', placeItems:'center'}}>
                      <LogoOrLetter id={it.brandId || it.id} letter={it.letter} size={30}/>
                    </div>
                    <div className="info">
                      <b>{name}</b>
                      <span>{it.coins ? (it.coins.toLocaleString('en-US') + ' ' + t('coinsUnit')) : <Money value={it.amt || it.line} cur={it.cur}/>}</span>
                    </div>
                    <button className="pc-reorder-add" onClick={() => onReorder(it)} aria-label={t('reorderCta') + ' — ' + name}>
                      <Icon name="plus" size={15} sw={2.6}/>{t('reorderCta')}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        {items.length > 0 && (
          <div className="pc-drawer-foot">
            <div className="pc-summary"><span>{t('subtotal')}</span><span><Money value={totalUSD} cur="$"/></span></div>
            <div className="pc-summary"><span>{t('serviceFee')}</span><span><Money value={0} cur="$"/></span></div>
            <div className="pc-summary total"><span>{t('total')}</span><span><Money value={totalUSD} cur="$"/></span></div>
            <button className="pc-btn-block" style={{marginTop:14}} onClick={onCheckout}>
              {t('checkout')} · <Money value={totalUSD} cur="$"/>
            </button>
          </div>
        )}
      </aside>
    </>
  );
}

function SuccessModal({ onClose }) {
  const { t } = useLang();
  const [copied, setCopied] = useStateP(false);
  return (
    <>
      <div className="pc-scrim" onClick={onClose}></div>
      <div className="pc-modal">
        <div className="pc-modal-card" style={{width:440,textAlign:'center'}} onClick={e => e.stopPropagation()}>
          <div style={{padding:'30px 30px 8px'}}>
            <img src="media/embedded-004.png" style={{width:140,height:160,objectFit:'contain',objectPosition:'center bottom',margin:'0 auto 10px',display:'block'}}/>
            <h3 style={{fontFamily:'var(--font-display)',fontWeight:800,fontSize:24,margin:'0 0 6px'}}>{t('orderDelivered')}</h3>
            <p style={{color:'var(--fg-2)',fontSize:14,margin:'0 0 20px'}}>{t('codeReady')}</p>
            <div className="pc-codebox">
              <code>PCX-7K42-9QML</code>
              <button className="pc-copy" onClick={() => setCopied(true)}>{copied ? t('copied') : t('copy')}</button>
            </div>
          </div>
          <div style={{padding:'18px 30px 26px'}}>
            <button className="pc-btn-block" onClick={onClose}>{t('done')}</button>
          </div>
        </div>
      </div>
    </>
  );
}

function SignInModal({ onClose, onDone, onGuest }) {
  const { t } = useLang();
  const [mode, setMode] = useStateP('signin');
  const isNew = mode === 'signup';
  return (
    <>
      <div className="pc-scrim" onClick={onClose}></div>
      <div className="pc-modal">
        <div className="pc-modal-card pc-auth-card" style={{width:400}} onClick={e => e.stopPropagation()}>
          <div className="pc-auth-body" style={{padding:'28px 30px'}}>
            <div className="pc-auth-head" style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:18}}>
              <img className="pc-auth-logo" src="media/embedded-005.png" style={{height:76,width:'auto',objectFit:'contain',maxWidth:260}} alt="Purple Cards"/>
              <button className="pc-x" onClick={onClose}><Icon name="x" size={18}/></button>
            </div>
            <h3 style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:22,margin:'0 0 4px'}}>{isNew ? t('createAccount') : t('welcomeBack')}</h3>
            <p style={{color:'var(--fg-2)',fontSize:13.5,margin:'0 0 20px'}}>{isNew ? t('createAccountSub') : t('signInSub')}</p>
            {isNew && <>
              <label style={{fontSize:11.5,fontWeight:600,color:'var(--fg-2)'}}>{t('nameLabel')}</label>
              <input style={{width:'100%',boxSizing:'border-box',margin:'6px 0 14px',fontFamily:'inherit',fontSize:14,border:'1.5px solid var(--border-strong)',borderRadius:'var(--r-md)',padding:'12px 14px'}} placeholder={t('namePH')}/>
            </>}
            <label style={{fontSize:11.5,fontWeight:600,color:'var(--fg-2)'}}>{t('phoneLabel')}</label>
            <input type="tel" dir="ltr" style={{width:'100%',boxSizing:'border-box',margin:'6px 0 14px',fontFamily:'inherit',fontSize:14,border:'1.5px solid var(--border-strong)',borderRadius:'var(--r-md)',padding:'12px 14px',textAlign:'start'}} placeholder={t('phonePH')}/>
            <label style={{fontSize:11.5,fontWeight:600,color:'var(--fg-2)'}}>{t('passwordLabel')}</label>
            <input type="password" style={{width:'100%',boxSizing:'border-box',margin:'6px 0 20px',fontFamily:'inherit',fontSize:14,border:'1.5px solid var(--border-strong)',borderRadius:'var(--r-md)',padding:'12px 14px'}} placeholder={t('pwPH')}/>
            <button className="pc-btn-block" onClick={onDone}>{isNew ? t('createAccountCta') : t('signIn')}</button>
            <div className="pc-auth-div"><span>{t('orDivider')}</span></div>
            <button type="button" className="pc-btn-google" onClick={onDone}>
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z"/><path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.81.54-1.85.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18z"/><path fill="#FBBC05" d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33z"/><path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.47.9 11.43 0 9 0A9 9 0 0 0 .96 4.95L3.97 7.28C4.68 5.16 6.66 3.58 9 3.58z"/></svg>
              {t('continueGoogle')}
            </button>
            <button type="button" className="pc-btn-apple" onClick={onDone}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.05 12.54c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.71-3.19-1.73-1.36-.14-2.65.8-3.34.8-.69 0-1.75-.78-2.88-.76-1.48.02-2.85.86-3.61 2.19-1.54 2.67-.39 6.62 1.11 8.79.73 1.06 1.6 2.25 2.74 2.21 1.1-.04 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.08 2.65-2.15.84-1.23 1.18-2.42 1.2-2.48-.03-.01-2.3-.88-2.32-3.5zM14.87 5.98c.6-.74 1.01-1.75.9-2.77-.87.04-1.94.59-2.57 1.31-.56.64-1.05 1.68-.92 2.67.97.08 1.97-.49 2.59-1.21z"/></svg>
              {t('continueApple')}
            </button>
            <button type="button" className="pc-guest-link" onClick={() => (onGuest || onDone)()}>{t('continueGuest')}</button>
            <div style={{textAlign:'center',marginTop:18,fontSize:13,color:'var(--fg-2)'}}>
              {isNew ? t('haveAccount') : t('noAccount')}{' '}
              <button type="button" onClick={() => setMode(isNew ? 'signin' : 'signup')} style={{background:'none',border:'none',padding:0,cursor:'pointer',fontFamily:'inherit',fontSize:13,fontWeight:800,color:'var(--violet-700)'}}>
                {isNew ? t('signIn') : t('createAccountLink')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

Object.assign(window, { ProductModal, CartDrawer, SuccessModal, SignInModal });
