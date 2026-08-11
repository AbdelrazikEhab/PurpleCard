// Purple Cards — Floating chat widget "Coiny" (bilingual, brand-themed)
const { useState: useCW, useEffect: useCWE, useRef: useCWR } = React;

function ChatWidget() {
  const { lang, t } = useLang();
  const isAR = lang === 'ar';

  const [open, setOpen]       = useCW(false);
  const [tipOpen, setTipOpen] = useCW(false);
  const [typing, setTyping]   = useCW(false);
  const [input, setInput]     = useCW('');
  const [showQuick, setShowQuick] = useCW(true);
  const [msgs, setMsgs]       = useCW([
    { from: 'bot', text: t('chatGreeting') },
  ]);
  const bodyRef = useCWR(null);

  // Reset greeting language when lang flips (only if conversation untouched)
  useCWE(() => {
    setMsgs(m => m.length === 1 && m[0].from === 'bot'
      ? [{ from: 'bot', text: t('chatGreeting') }]
      : m);
  }, [lang]);

  // Drawer "Help & Support" opens the chat
  useCWE(() => {
    const h = () => { setOpen(true); setTipOpen(false); };
    window.addEventListener('pc:open-chat', h);
    return () => window.removeEventListener('pc:open-chat', h);
  }, []);

  // Tooltip nudge a moment after load (only while closed)
  useCWE(() => {
    if (open) return;
    const a = setTimeout(() => setTipOpen(true), 3200);
    const b = setTimeout(() => setTipOpen(false), 9200);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [open]);

  // Auto-scroll on new messages
  useCWE(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [msgs, typing, open]);

  const botReply = (text) => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs(m => [...m, { from: 'bot', text }]);
    }, 900 + Math.random() * 500);
  };

  const send = (text) => {
    const clean = (text || '').trim();
    if (!clean) return;
    setMsgs(m => [...m, { from: 'user', text: clean }]);
    setInput('');
    setShowQuick(false);

    // Match a quick-topic by index, else fallback
    const quick = t('chatQuick');
    const idx = quick.findIndex(q => q === clean);
    const answers = t('chatAnswers');
    botReply(idx >= 0 ? answers[idx] : t('chatFallback'));
  };

  const pickQuick = (q, i) => {
    setMsgs(m => [...m, { from: 'user', text: q }]);
    setShowQuick(false);
    botReply(t('chatAnswers')[i]);
  };

  const launch = () => { setOpen(true); setTipOpen(false); };

  return (
    <div className={"pc-chat" + (isAR ? " pc-chat-ar" : "")}>

      {/* ===== Chat panel ===== */}
      {open && (
        <div className="pc-chat-panel" role="dialog" aria-label={t('chatName')}>
          {/* header */}
          <div className="pc-chat-head">
            <div className="pc-chat-head-glow" aria-hidden="true"></div>
            <div className="pc-chat-avatar">
              <img src="media/embedded-001.png" alt={t('chatName')}/>
              <span className="pc-chat-online" aria-hidden="true"></span>
            </div>
            <div className="pc-chat-head-txt">
              <b>{t('chatName')}</b>
              <small>{t('chatStatus')}</small>
            </div>
            <button className="pc-chat-close" onClick={() => setOpen(false)} aria-label="Close chat">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
          </div>

          {/* messages */}
          <div className="pc-chat-body" ref={bodyRef}>
            <div className="pc-chat-daystamp"><span>{t('chatRole')}</span></div>
            {msgs.map((m, i) => (
              <div key={i} className={"pc-chat-row " + (m.from === 'bot' ? 'bot' : 'user')}>
                {m.from === 'bot' && (
                  <div className="pc-chat-bubavatar"><img src="media/embedded-001.png" alt=""/></div>
                )}
                <div className="pc-chat-bub">{m.text}</div>
              </div>
            ))}
            {typing && (
              <div className="pc-chat-row bot">
                <div className="pc-chat-bubavatar"><img src="media/embedded-001.png" alt=""/></div>
                <div className="pc-chat-bub pc-chat-typing">
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}

            {/* quick replies */}
            {showQuick && !typing && (
              <div className="pc-chat-quick">
                {t('chatQuick').map((q, i) => (
                  <button key={i} className="pc-chat-chip" onClick={() => pickQuick(q, i)}>{q}</button>
                ))}
              </div>
            )}
          </div>

          {/* composer */}
          <form className="pc-chat-foot" onSubmit={e => { e.preventDefault(); send(input); }}>
            <input
              className="pc-chat-input"
              placeholder={t('chatPlaceholder')}
              value={input}
              onChange={e => setInput(e.target.value)}
            />
            <button type="submit" className="pc-chat-send" aria-label="Send" disabled={!input.trim()}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3.714 3.048a.498.498 0 0 0-.683.627l2.843 7.627a2 2 0 0 1 0 1.396l-2.842 7.627a.498.498 0 0 0 .682.627l18-8.5a.5.5 0 0 0 0-.904z"/><path d="M6 12h16"/></svg>
            </button>
          </form>
          <div className="pc-chat-secure"><Icon name="shield-check" size={12}/>{t('securePayment')} · {t('support247')}</div>
        </div>
      )}

      {/* ===== Launcher ===== */}
      <div className="pc-chat-launch-wrap">
        {tipOpen && !open && (
          <button className="pc-chat-tip" onClick={launch}>
            {t('chatTooltip')}
            <span className="pc-chat-tip-tail" aria-hidden="true"></span>
          </button>
        )}
        <button
          className={"pc-chat-launch" + (open ? " is-open" : "")}
          onClick={() => (open ? setOpen(false) : launch())}
          aria-label={open ? 'Close chat' : t('chatTooltip')}
        >
          {open ? (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          ) : (
            <>
              <img className="pc-chat-launch-mascot" src="media/embedded-002.png" alt={t('chatTooltip')}/>
              <span className="pc-chat-launch-dot" aria-hidden="true"></span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

Object.assign(window, { ChatWidget });
