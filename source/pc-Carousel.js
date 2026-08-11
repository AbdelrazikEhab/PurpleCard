// Purple Cards — Premium 3D coverflow hero carousel (bilingual)
const { useState: useStateC, useEffect: useEffectC, useRef: useRefC, useCallback } = React;

function HeroCarousel({ onTopUp }) {
  const items = PC_FEATURED;
  const N = items.length;
  const { lang, t } = useLang();
  const isRTL = lang === 'ar';
  const [active, setActive] = useStateC(0);
  const pausedRef = useRefC(false);
  const dragRef = useRefC({ down:false, startX:0, acc:0, moved:false });
  const wheelLock = useRefC(false);

  // In RTL, forward direction (next) is physically to the right
  const goLTR = useCallback((dir) => setActive(a => ((a + dir) % N + N) % N), [N]);
  const go = useCallback((dir) => goLTR(isRTL ? -dir : dir), [goLTR, isRTL]);

  useEffectC(() => {
    const t = setInterval(() => { if (!pausedRef.current) goLTR(1); }, 7000);
    return () => clearInterval(t);
  }, [goLTR]);

  const offsetOf = (i) => {
    let o = i - active;
    o = ((o % N) + N) % N;
    if (o > N / 2) o -= N;
    return o;
  };

  const transformFor = (off) => {
    const ax = Math.abs(off);
    const sign = Math.sign(off);
    const tx = off * 430 - sign * Math.max(0, ax - 1) * 70;
    const tz = -ax * 240;
    const ry = -sign * Math.min(ax, 2) * 34;
    const sc = off === 0 ? 1 : Math.max(0.66, 1 - ax * 0.14);
    return `translate(-50%,-50%) translateX(${tx}px) translateZ(${tz}px) rotateY(${ry}deg) scale(${sc})`;
  };

  const styleFor = (off) => {
    const ax = Math.abs(off);
    return {
      transform: transformFor(off),
      opacity: ax > 3 ? 0 : (off === 0 ? 1 : Math.max(0, 1 - ax * 0.24)),
      filter: `brightness(${off === 0 ? 1.04 : Math.max(0.5, 1 - ax * 0.15)}) blur(${ax <= 1 ? 0 : (ax - 1) * 1.4}px)`,
      zIndex: 100 - ax,
      pointerEvents: ax > 3 ? 'none' : 'auto',
    };
  };

  const onDown = (e) => { dragRef.current = { down:true, startX:e.clientX, acc:0, moved:false }; pausedRef.current = true; };
  const onMove = (e) => {
    const d = dragRef.current; if (!d.down) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 6) d.moved = true;
    if (dx - d.acc > 70)  { go(1);  d.acc += 70; }
    if (dx - d.acc < -70) { go(-1); d.acc -= 70; }
  };
  const endDrag = () => { dragRef.current.down = false; setTimeout(() => { pausedRef.current = false; }, 1200); };

  const onWheelH = (e) => {
    if (Math.abs(e.deltaX) < Math.abs(e.deltaY)) return;
    if (wheelLock.current) return;
    wheelLock.current = true;
    go(e.deltaX > 0 ? 1 : -1);
    setTimeout(() => { wheelLock.current = false; }, 420);
  };

  return (
    <section className="pc-stage-wrap">
      <div className="pc-stage-head" style={{display:'none'}}></div>

      <div
        className="pc-stage"
        onMouseEnter={() => { pausedRef.current = true; }}
        onMouseLeave={() => { if (!dragRef.current.down) pausedRef.current = false; }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onWheel={onWheelH}
      >
        <div className="pc-wheel">
          {items.map((it, i) => {
            const off = offsetOf(i);
            const isActive = off === 0;
            const content = isRTL ? it.ar : it;
            const tagLabel = isRTL ? it.tag_ar : it.tag;
            const catLabel = it.id === 'chatcoins'
              ? `${t('catPrefix')} ${t('catCoins')}`
              : `${t('catPrefix')} ${t('catGift')}`;
            return (
              <article
                key={it.id}
                className={"pc-3dcard" + (isActive ? " on" : "") + (it.hideWatermark ? " photo-cover" : "")}
                style={styleFor(off)}
                onClick={() => { if (dragRef.current.moved) return; isActive ? onTopUp && onTopUp(it) : setActive(i); }}
              >
                <div className="cover" style={{background: (it.flipLTR && !isRTL) ? undefined : it.grad}}>
                  {it.flipLTR && (
                    <div className="cover-bg" style={{background: it.grad, transform: isRTL ? undefined : 'scaleX(-1)', backgroundPosition: isRTL ? undefined : 'center'}}></div>
                  )}
                  {!it.hideWatermark && <span className="watermark">{it.letter}</span>}
                  <div className="sheen"></div>
                  <div className="toprow">
                    <span className="ftag"><span className="livedot"></span>{tagLabel}</span>
                  </div>
                  <div className="cover-grad"></div>
                  <div className="banner">
                    <p className="bsub">{catLabel}</p>
                    <h3>{content.headline}</h3>
                    <p className="bdesc">{content.subline}</p>
                    <div className="bctas">
                      <button className="topup primary" onClick={e => { e.stopPropagation(); onTopUp && onTopUp(it); }}>
                        <Icon name="zap" size={15}/> {content.cta2}
                      </button>
                      <button className="topup ghost" onClick={e => e.stopPropagation()}>
                        {content.cta1}
                      </button>
                    </div>
                  </div>
                  <div className="card-glow" style={{'--cg': it.glow}}></div>
                </div>
              </article>
            );
          })}
        </div>

        {/* In RTL: left arrow = next (forward), right arrow = previous (back) */}
        <button className="pc-arrow left" onClick={() => go(isRTL ? 1 : -1)} aria-label="Previous">
          <Icon name="chevron-left" size={24}/>
        </button>
        <button className="pc-arrow right" onClick={() => go(isRTL ? -1 : 1)} aria-label="Next">
          <Icon name="chevron-right" size={24}/>
        </button>
      </div>

      <div className="pc-dots">
        {items.map((_, i) => (
          <button key={i} className={"pc-dot" + (i === active ? " on" : "")} onClick={() => setActive(i)} aria-label={`Slide ${i + 1}`}></button>
        ))}
      </div>
    </section>
  );
}

Object.assign(window, { HeroCarousel });
