// Purple Cards — Profile Screen v3
// Avatar picker · Completion card with Redeem PP · Lockable personal info · Settings tab
const { useState: usePR } = React;

const pcN = window.pcN || (n => Number(n).toLocaleString('en-US'));

/* ═══ Avatar catalogue ═══ */
const PROF_AVATARS = [
  { id: 'tiger',   emoji: '🐯', grad: 'linear-gradient(150deg,#FFB02E,#E8820E)' },
  { id: 'dragon',  emoji: '🐉', grad: 'linear-gradient(150deg,#34D399,#059669)' },
  { id: 'robot',   emoji: '🤖', grad: 'linear-gradient(150deg,#60A5FA,#2563EB)' },
  { id: 'ninja',   emoji: '🥷', grad: 'linear-gradient(150deg,#6D28D9,#4C1D95)' },
  { id: 'alien',   emoji: '👾', grad: 'linear-gradient(150deg,#A78BFA,#7C3AED)' },
  { id: 'fire',    emoji: '🔥', grad: 'linear-gradient(150deg,#F97316,#DC2626)' },
  { id: 'crown',   emoji: '👑', grad: 'linear-gradient(150deg,#FFD66B,#E8920E)' },
  { id: 'wolf',    emoji: '🐺', grad: 'linear-gradient(150deg,#94A3B8,#475569)' },
  { id: 'wizard',  emoji: '🧙', grad: 'linear-gradient(150deg,#8B5CF6,#6D28D9)' },
  { id: 'cat',     emoji: '🐱', grad: 'linear-gradient(150deg,#FCD34D,#D97706)' },
  { id: 'skull',   emoji: '💀', grad: 'linear-gradient(150deg,#374151,#111827)' },
  { id: 'unicorn', emoji: '🦄', grad: 'linear-gradient(150deg,#F9A8D4,#EC4899)' },
];

/* ═══ Completion steps ═══ */
const PROF_STEPS = [
  { id: 'phone',     icon: 'phone',      en: 'Verify your phone',      ar: 'تأكيد رقم جوالك', short_en: 'Phone',     short_ar: 'الجوال',    pp: 50,  desc_en: 'Your phone is already verified — points earned.',      desc_ar: 'رقمك موثّق — تم كسب النقاط.' },
  { id: 'email',     icon: 'mail',       en: 'Add email address',      ar: 'أضف بريدك الإلكتروني', short_en: 'Email',     short_ar: 'الإيميل',   pp: 100, desc_en: 'Add your email for receipts & deal alerts.',            desc_ar: 'أضف بريدك للفواتير والعروض.' },
  { id: 'location',  icon: 'globe',      en: 'Country of residence',   ar: 'دولة الإقامة',              short_en: 'Country',   short_ar: 'الدولة',    pp: 75,  desc_en: 'Country & region — for regional deals & delivery.',  desc_ar: 'دولتك ومنطقتك.' },
  { id: 'dob',       icon: 'calendar',   en: 'Add date of birth',      ar: 'أضف تاريخ ميلادك',       short_en: 'Birthday',  short_ar: 'الميلاد',   pp: 75,  desc_en: 'Get a birthday surprise every year.',                 desc_ar: 'استلم مفاجأة كل عام.' },
  { id: 'gender',    icon: 'user',       en: 'Select gender',          ar: 'حدد الجنس',              short_en: 'Gender',    short_ar: 'الجنس',     pp: 50,  desc_en: 'Helps us tailor recommendations.',                    desc_ar: 'لتخصيص التوصيات لك.' },
  { id: 'interests', icon: 'gamepad-2',  en: 'Set gaming interests',   ar: 'حدد اهتماماتك',          short_en: 'Interests', short_ar: 'اهتماماتك', pp: 75,  desc_en: 'Tell us what you play so deals fit you.',             desc_ar: 'أخبرنا بما تلعب لعروض تناسبك.' },
];
window.PROF_STEPS = PROF_STEPS; // single source of truth for the completion bonus total (read by the Earn tab)

/* ═══ Country options (country of residence) ═══ */
const PROF_COUNTRIES = [
  { code: 'SA', en: 'Saudi Arabia',        ar: 'السعودية' },
  { code: 'AE', en: 'United Arab Emirates', ar: 'الإمارات' },
  { code: 'KW', en: 'Kuwait',              ar: 'الكويت' },
  { code: 'QA', en: 'Qatar',               ar: 'قطر' },
  { code: 'BH', en: 'Bahrain',             ar: 'البحرين' },
  { code: 'OM', en: 'Oman',                ar: 'عمان' },
  { code: 'EG', en: 'Egypt',               ar: 'مصر' },
  { code: 'JO', en: 'Jordan',              ar: 'الأردن' },
  { code: 'LB', en: 'Lebanon',             ar: 'لبنان' },
  { code: 'IQ', en: 'Iraq',                ar: 'العراق' },
  { code: 'US', en: 'United States',       ar: 'الولايات المتحدة' },
  { code: 'GB', en: 'United Kingdom',      ar: 'المملكة المتحدة' },
  { code: 'OTHER', en: 'Other',            ar: 'أخرى' },
];

/* ═══ Gaming data ═══ */
const PROF_PLATFORMS = [
  { id: 'ps',       en: 'PlayStation',    ar: 'بلايستيشن'       },
  { id: 'xbox',     en: 'Xbox',           ar: 'إكس بوكس'        },
  { id: 'steam',    en: 'Steam',          ar: 'ستيم'             },
  { id: 'mobile',   en: 'Mobile',         ar: 'جوال'             },
  { id: 'nintendo', en: 'Nintendo',       ar: 'نينتندو'          },
  { id: 'vr',       en: 'VR / Meta',      ar: 'الواقع الافتراضي' },
];
const PROF_GENRES = [
  { id: 'action',   en: 'Action',         ar: 'أكشن'      },
  { id: 'sports',   en: 'Sports',         ar: 'رياضة'     },
  { id: 'rpg',      en: 'RPG',            ar: 'آر بي جي'  },
  { id: 'strategy', en: 'Strategy',       ar: 'استراتيجي' },
  { id: 'racing',   en: 'Racing',         ar: 'سباقات'    },
  { id: 'battle',   en: 'Battle Royale',  ar: 'باتل رويال'},
  { id: 'puzzle',   en: 'Puzzle',         ar: 'ألغاز'     },
  { id: 'horror',   en: 'Horror',         ar: 'رعب'       },
];
const PROF_STREAMING = [
  { id: 'netflix',  en: 'Netflix',         ar: 'نتفلكس'        },
  { id: 'spotify',  en: 'Spotify',         ar: 'سبوتيفاي'      },
  { id: 'shahid',   en: 'Shahid',          ar: 'شاهد'          },
  { id: 'osn',      en: 'OSN+',            ar: 'أو إس إن'      },
  { id: 'appletv',  en: 'Apple TV+',       ar: 'أبل تي في'     },
  { id: 'youtube',  en: 'YouTube Premium', ar: 'يوتيوب بريميوم' },
  { id: 'anghami',  en: 'Anghami',         ar: 'أنغامي'         },
];

/* ═══ Helpers ═══ */
function profFmtDate(iso, isAR) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  const date = d.toLocaleDateString(isAR ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const hasTime = /T\d{2}:\d{2}/.test(iso);
  if (!hasTime) return date;
  const time = d.toLocaleTimeString(isAR ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  return date + ' · ' + time;
}
function profFmtMonth(iso, isAR) {
  const d = new Date(iso);
  return d.toLocaleDateString(isAR ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'long' });
}
function profGroupByMonth(items) {
  const groups = {};
  items.forEach(item => {
    const key = item.date.slice(0, 7);
    if (!groups[key]) groups[key] = [];
    groups[key].push(item);
  });
  return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
}
function stepIsDone(step, profile) {
  if (step.id === 'phone')     return true;
  if (step.id === 'email')     return !!profile.email;
  if (step.id === 'location')  return !!profile.location;
  if (step.id === 'dob')       return !!profile.dob;
  if (step.id === 'gender')    return !!profile.gender;
  if (step.id === 'interests') return !!profile.interestsDone;
  return false;
}

/* ═══ Code row ═══ */
function ProfCodeRow({ code, isAR }) {
  const [copied, setCopied] = usePR(false);
  const copy = () => {
    if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
    setCopied(true); setTimeout(() => setCopied(false), 1800);
  };
  return (
    <div className="prof-code-row">
      <span className="prof-code-val">{code}</span>
      <button className="prof-code-copy" onClick={copy} title={isAR ? 'نسخ' : 'Copy'}>
        <i data-lucide={copied ? 'check' : 'copy'}></i>
      </button>
    </div>
  );
}

/* ═══ Order item ═══ */
function ProfOrderItem({ order, isAR, onReorder }) {
  const name = isAR ? order.name_ar : order.name;
  return (
    <div className="prof-item">
      <div className="prof-item-art" style={{ background: order.grad || 'linear-gradient(150deg,#F6F1FE,#E7D8FC)' }}>
        {window.LogoOrLetter
          ? <window.LogoOrLetter id={order.brandId || order.id} letter={order.letter} size={30}/>
          : <i data-lucide={order.icon}></i>}
      </div>
      <div className="prof-item-body">
        <div className="prof-item-top">
          <b className="prof-item-name">{name}</b>
          <span className="prof-item-amount">SAR {order.amount}</span>
        </div>
        <div className="prof-item-meta">
          <span className="prof-item-ref">{isAR ? 'رقم الطلب:' : 'Order no:'} <b>{order.id}</b></span>
          <span className="prof-meta-dot">·</span>
          <span>{profFmtDate(order.date, isAR)}</span>
          <span className="prof-status delivered">
            <i data-lucide="check"></i>{isAR ? 'تم التسليم' : 'Delivered'}
          </span>
        </div>
        <ProfCodeRow code={order.code} isAR={isAR} />
        {onReorder && (
          <button className="prof-reorder-btn" onClick={() => onReorder({ ...order, amt: order.amount, cur: 'SAR', line: order.amount, qty: 1 })}>
            <i data-lucide="refresh-cw"></i>{isAR ? 'إعادة الطلب' : 'Reorder'}
          </button>
        )}
      </div>
    </div>
  );
}

/* ═══ Reward item ═══ */
function ProfRewardItem({ reward, isAR }) {
  const name = isAR ? reward.name_ar : reward.name;
  return (
    <div className="prof-item">
      <div className="prof-item-art" style={{ background: reward.grad || 'linear-gradient(150deg,#F6F1FE,#E7D8FC)' }}>
        {reward.brandId && window.LogoOrLetter
          ? <window.LogoOrLetter id={reward.brandId} letter={reward.letter} size={30}/>
          : <i data-lucide={reward.icon}></i>}
      </div>
      <div className="prof-item-body">
        <div className="prof-item-top">
          <b className="prof-item-name">{name}{reward.isNew && <span className="prof-new-badge">{isAR ? 'جديد' : 'New'}</span>}</b>
          <span className="prof-item-amount pp">
            <i data-lucide="star"></i>{pcN(reward.cost)} {isAR ? 'نقطة' : 'PP'}
          </span>
        </div>
        <div className="prof-item-meta">
          <span className="prof-item-ref">{isAR ? 'رقم الطلب:' : 'Order no:'} <b>{reward.id}</b></span>
          <span className="prof-meta-dot">·</span>
          <span>{profFmtDate(reward.date, isAR)}</span>
          <span className="prof-status delivered">
            <i data-lucide="check"></i>{isAR ? 'تم التسليم' : 'Delivered'}
          </span>
        </div>
        {reward.code && <ProfCodeRow code={reward.code} isAR={isAR} />}
      </div>
    </div>
  );
}

/* ═══ Empty state ═══ */
function ProfEmptyState({ isAR, type }) {
  const msgs = {
    orders:  { en: 'No orders yet — start shopping!',                  ar: 'ما في طلبات لين الحين' },
    rewards: { en: 'No redeemed rewards yet — visit the Rewards tab!', ar: 'ما في مكافآت مستبدلة لين الحين' },
  };
  const msg = msgs[type] || msgs.orders;
  return (
    <div className="prof-empty">
      <i data-lucide={type === 'rewards' ? 'gift' : 'shopping-bag'}></i>
      <p>{isAR ? msg.ar : msg.en}</p>
    </div>
  );
}

/* ═══ Avatar Picker Modal ═══ */
function AvatarPickerModal({ current, tierGrad, initials, onPick, onClose, isAR }) {
  return (
    <div className="prof-av-backdrop" onClick={onClose}>
      <div className="prof-av-modal" onClick={e => e.stopPropagation()}>
        <div className="prof-av-modal-head">
          <span className="prof-av-modal-title">{isAR ? 'اختار أفاتار' : 'Choose Your Avatar'}</span>
          <button className="prof-av-modal-close" onClick={onClose}><i data-lucide="x"></i></button>
        </div>
        <div className="prof-av-grid">
          <button
            className={'prof-av-opt' + (current === 'initials' ? ' selected' : '')}
            style={{ background: tierGrad }}
            onClick={() => onPick('initials')}
          >
            <span style={{ fontSize: 20, fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)' }}>{initials}</span>
            {current === 'initials' && <div className="prof-av-check"><i data-lucide="check"></i></div>}
          </button>
          {PROF_AVATARS.map(av => (
            <button
              key={av.id}
              className={'prof-av-opt' + (current === av.id ? ' selected' : '')}
              style={{ background: av.grad }}
              onClick={() => onPick(av.id)}
            >
              <span style={{ fontSize: 26 }}>{av.emoji}</span>
              {current === av.id && <div className="prof-av-check"><i data-lucide="check"></i></div>}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ═══ Completion Card ═══ */
function ProfCompletionCard({ profile, isAR, onStep, claimedSteps, onRedeem }) {
  const [dismissed, setDismissed] = usePR(false);
  const doneMask  = PROF_STEPS.map(s => stepIsDone(s, profile));
  const doneCount = doneMask.filter(Boolean).length;
  const pct       = Math.round((doneCount / PROF_STEPS.length) * 100);
  const totalPP   = PROF_STEPS.reduce((s, x) => s + x.pp, 0);
  const claimedPP = PROF_STEPS.reduce((s, x) => s + (claimedSteps.has(x.id) ? x.pp : 0), 0);
  const remaining = totalPP - claimedPP;

  if (dismissed && doneCount === 0) return null;

  return (
    <div className="prof-complete-card">
      <div className="prof-complete-head">
        <div>
          <div className="prof-complete-label">{isAR ? 'أكمل ملفك الشخصي' : 'Complete Your Profile'}</div>
          {remaining > 0
            ? <div className="prof-complete-sub">
                {isAR ? `اكسب ${pcN(remaining)} نقطة إضافية` : `Earn ${pcN(remaining)} more PP`}
              </div>
            : <div className="prof-complete-sub prof-complete-sub--done">
                <i data-lucide="check-circle-2"></i>
                {isAR ? 'استلمت كل نقاطك!' : 'All points claimed!'}
              </div>
          }
        </div>
        <button className="prof-complete-dismiss" onClick={() => setDismissed(true)}>
          <i data-lucide="x"></i>
        </button>
      </div>
      <div className="prof-complete-bar-track">
        <div className="prof-complete-bar-fill" style={{ width: pct + '%' }}></div>
      </div>
      <div className="prof-complete-pct">{pct}% {isAR ? 'مكتمل' : 'complete'}</div>
      <div className="prof-complete-steps">
        {PROF_STEPS.map((step, i) => {
          const done    = doneMask[i];
          const claimed = claimedSteps.has(step.id);
          // incomplete
          if (!done) return (
            <button key={step.id} className="prof-complete-step" onClick={() => onStep(step.id)}>
              <span className="prof-step-icon"><i data-lucide={step.icon}></i></span>
              <span className="prof-step-label">{isAR ? step.ar : step.en}</span>
              <span className="prof-step-pp">
                  <i data-lucide="star"></i>+{step.pp} PP
                </span>
            </button>
          );
          // done but not claimed → redeem button
          if (!claimed) return (
            <div key={step.id} className="prof-complete-step prof-complete-step--redeem">
              <span className="prof-step-icon done"><i data-lucide="check"></i></span>
              <span className="prof-step-label">{isAR ? step.ar : step.en}</span>
              <button className="prof-redeem-btn" onClick={() => onRedeem(step.id, step.pp)}>
                <i data-lucide="star"></i>
                {isAR ? `استلم +${step.pp} PP` : `Redeem +${step.pp} PP`}
              </button>
            </div>
          );
          // claimed
          return (
            <div key={step.id} className="prof-complete-step done">
              <span className="prof-step-icon done"><i data-lucide="check"></i></span>
              <span className="prof-step-label">{isAR ? step.ar : step.en}</span>
              <span className="prof-claimed-chip">
                <i data-lucide="check"></i>{isAR ? 'تم الاستلام' : 'Claimed'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ═══ HYBRID — Compact completion bar (entry point) ═══ */
function ProfCompletionBar({ profile, isAR, onOpen, inHeader }) {
  const doneCount = PROF_STEPS.filter(s => stepIsDone(s, profile)).length;
  const total     = PROF_STEPS.length;
  const pct        = Math.round((doneCount / total) * 100);
  const remaining  = PROF_STEPS.reduce((s, x) => s + (stepIsDone(x, profile) ? 0 : x.pp), 0);
  const done       = doneCount === total;

  return (
    <button className={'prof-cbar' + (done ? ' prof-cbar--done' : '') + (inHeader ? ' prof-cbar--in-header' : '')} onClick={onOpen}>
      <span className="prof-cbar-icon" key={done ? 'd' : 'p'}>
        <i data-lucide={done ? 'party-popper' : 'user-round-pen'}></i>
      </span>
      <div className="prof-cbar-txt">
        <span className="prof-cbar-label">
          {done
            ? (isAR ? 'ملفك مكتمل 🎉' : 'Profile complete 🎉')
            : (isAR ? 'أكمل ملفك الشخصي' : 'Complete your profile')}
        </span>
        <span className="prof-cbar-sub">
          {done
            ? (isAR ? 'استلمت كل نقاطك' : 'All points claimed')
            : (isAR ? `${doneCount} من ${total} خطوات مكتملة` : `${doneCount} of ${total} steps done`)}
        </span>
      </div>
      <div className="prof-cbar-track">
        <div className="prof-cbar-fill" style={{ width: pct + '%' }}></div>
      </div>
      <span className="prof-cbar-pct">{pct}%</span>
      {!done && (
        <span className="prof-cbar-reward">
          <span className="pc-pts-coin prof-pp-coin"><i data-lucide="star"></i></span>
          {isAR ? <>{`اكسب +${pcN(remaining)}`} <span className="prof-cbar-reward-unit">نقطة</span></>
                : <>{`+${pcN(remaining)}`} <span className="prof-cbar-reward-unit">Purple Points</span></>}
        </span>
      )}
      <i data-lucide={isAR ? 'chevron-left' : 'chevron-right'} className="prof-cbar-chev"></i>
    </button>
  );
}

/* ═══ HYBRID — Stepper dots ═══ */
function ProfStepper({ doneMask, active, onPick, isAR }) {
  return (
    <div className="prof-stepper">
      {PROF_STEPS.map((step, i) => {
        const done   = doneMask[i];
        const isActive = active === step.id;
        return (
          <button key={step.id}
            className={'prof-stepper-item' + (isActive ? ' active' : '') + (done ? ' done' : '')}
            onClick={() => onPick(step.id)}>
            <span className="prof-stepper-dot">
              <span className="prof-stepper-ic" key={done ? 'done' : isActive ? 'active' : 'idle'}>
                {done ? <i data-lucide="check"></i>
                      : isActive ? <span className="prof-stepper-pulse"></span>
                      : <i data-lucide={step.icon}></i>}
              </span>
            </span>
            <span className="prof-stepper-lbl">{isAR ? step.short_ar : step.short_en}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ═══ HYBRID — Inline avatar grid (used as the avatar step body) ═══ */
function ProfAvatarInline({ current, tierGrad, initials, onPick, isAR }) {
  return (
    <div className="prof-av-grid prof-av-grid--inline">
      <button
        className={'prof-av-opt' + (current === 'initials' ? ' selected' : '')}
        style={{ background: tierGrad }}
        onClick={() => onPick('initials')}>
        <span style={{ fontSize: 20, fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)' }}>{initials}</span>
        {current === 'initials' && <div className="prof-av-check"><i data-lucide="check"></i></div>}
      </button>
      {PROF_AVATARS.map(av => (
        <button key={av.id}
          className={'prof-av-opt' + (current === av.id ? ' selected' : '')}
          style={{ background: av.grad }}
          onClick={() => onPick(av.id)}>
          <span style={{ fontSize: 26 }}>{av.emoji}</span>
          {current === av.id && <div className="prof-av-check"><i data-lucide="check"></i></div>}
        </button>
      ))}
    </div>
  );
}

/* ═══ HYBRID — Completion Wizard Modal ═══ */
function ProfCompletionModal({ profile, isAR, active, setActive, renderBody, onClose }) {
  React.useEffect(() => { if (window.lucide) window.lucide.createIcons(); });
  const doneMask  = PROF_STEPS.map(s => stepIsDone(s, profile));
  const doneCount = doneMask.filter(Boolean).length;
  const total     = PROF_STEPS.length;
  const pct       = Math.round((doneCount / total) * 100);
  const remaining = PROF_STEPS.reduce((s, x) => s + (stepIsDone(x, profile) ? 0 : x.pp), 0);
  const allDone   = doneCount === total;

  const step = PROF_STEPS.find(s => s.id === active) || PROF_STEPS[0];
  const stepDone = stepIsDone(step, profile);

  return (
    <div className="prof-cwiz-backdrop" onClick={onClose}>
      <div className="prof-cwiz" onClick={e => e.stopPropagation()} dir={isAR ? 'rtl' : 'ltr'}>
        <button className="prof-cwiz-close" onClick={onClose}><i data-lucide="x"></i></button>

        {/* Header */}
        <div className="prof-cwiz-head">
          <h3 className="prof-cwiz-title">
            {allDone
              ? (isAR ? 'أنجزت كل شيء! 🎉' : "You're all set! 🎉")
              : (isAR ? 'أنت تبلي حسنًا! 🎉' : "You're doing great! 🎉")}
          </h3>
          <p className="prof-cwiz-lede">
            {allDone
              ? (isAR ? 'اكتمل ملفك واستلمت كل نقاطك.' : 'Your profile is complete and every point is claimed.')
              : (isAR ? `بقي القليل لإكمال ملفك — اكسب +${pcN(remaining)} نقطة.` : `Just a few more details — earn +${pcN(remaining)} PP.`)}
          </p>
        </div>

        {/* Sticky progress */}
        <div className="prof-cwiz-progress">
          <div className="prof-cwiz-progress-top">
            <span className="prof-cwiz-progress-lbl">{isAR ? 'تقدّمك' : 'Your Progress'}</span>
            <span className="prof-cwiz-progress-pct">{pct}% <span key={allDone ? 'd' : 'f'}><i data-lucide={allDone ? 'party-popper' : 'flame'}></i></span></span>
          </div>
          <div className="prof-cwiz-track">
            <div className="prof-cwiz-fill" style={{ width: pct + '%' }}>
              <span className="prof-cwiz-flag"></span>
            </div>
          </div>
          <ProfStepper doneMask={doneMask} active={active} onPick={setActive} isAR={isAR} />
        </div>

        {/* Body */}
        <div className="prof-cwiz-body">
          {allDone ? (
            <div className="prof-cwiz-reward">
              <div className="prof-cwiz-reward-art"><i data-lucide="gift"></i></div>
              <div className="prof-cwiz-reward-title">{isAR ? 'مكافأة إكمال الملف' : 'Profile Complete Bonus'}</div>
              <div className="prof-cwiz-reward-pp">
                <i data-lucide="star"></i>+{pcN(PROF_STEPS.reduce((s, x) => s + x.pp, 0))} PP
              </div>
              <button className="prof-cwiz-cta" onClick={onClose}>
                {isAR ? 'تم' : 'Done'}
              </button>
            </div>
          ) : (
            <>
              <div className="prof-cwiz-step-head">
                <div>
                  <div className="prof-cwiz-step-name">{isAR ? step.ar : step.en}</div>
                  <div className="prof-cwiz-step-desc">{isAR ? step.desc_ar : step.desc_en}</div>
                </div>
                <span className={'prof-cwiz-reward-chip' + (stepDone ? ' claimed' : '')} key={stepDone ? 'done' : 'open'}>
                  {stepDone
                    ? <><i data-lucide="check"></i>{isAR ? 'تم' : 'Earned'}</>
                    : <><i data-lucide="star"></i>+{step.pp} PP</>}
                </span>
              </div>
              <div className="prof-cwiz-step-body">
                {renderBody(step.id)}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ═══ Shared: Confirm Warning Strip ═══ */
function ProfConfirmStrip({ displayValue, onConfirm, onEdit, isAR }) {
  return (
    <div className="prof-confirm-wrap">
      <div className="prof-confirm-preview">
        <span className="prof-confirm-val">{displayValue}</span>
      </div>
      <div className="prof-confirm-warn">
        <i data-lucide="alert-triangle"></i>
        {isAR ? 'لا يمكن تغيير هذه المعلومات بعد التأكيد' : "This can't be changed after confirming"}
      </div>
      <div className="prof-confirm-actions">
        <button className="prof-sfield-cancel" onClick={onEdit}>
          <i data-lucide="pencil"></i>{isAR ? 'تعديل' : 'Edit'}
        </button>
        <button className="prof-confirm-btn" onClick={onConfirm}>
          <i data-lucide="lock"></i>{isAR ? 'تأكيد وقفل' : 'Confirm & Lock'}
        </button>
      </div>
    </div>
  );
}

/* ═══ Shared: Locked display ═══ */
function ProfLockedView({ value, isAR, verified }) {
  return (
    <div className="prof-sfield-view">
      <span className="prof-sfield-val prof-sfield-val--filled">{value}</span>
      {verified && (
        <span className="prof-verified">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
          {isAR ? 'موثّق' : 'Verified'}
        </span>
      )}
    </div>
  );
}

/* ═══ Phone Row — idle→entering→verifying→confirming→locked ═══ */
function ProfPhoneRow({ id, isAR, highlighted, onSave, instant }) {
  const [stage, setStage]     = usePR(instant ? 'entering' : 'idle');
  const [phone, setPhone]     = usePR('');
  const [otp, setOtp]         = usePR(['','','','','','']);
  const [countdown, setCount] = usePR(60);
  const [error, setError]     = usePR('');

  React.useEffect(() => {
    if (stage !== 'verifying' || countdown <= 0) return;
    const tid = setTimeout(() => setCount(c => c - 1), 1000);
    return () => clearTimeout(tid);
  }, [stage, countdown]);

  const sendCode = () => {
    const clean = phone.trim().replace(/\s/g, '');
    if (clean.length < 9) { setError(isAR ? 'أدخل رقم جوال صحيح' : 'Enter a valid phone number'); return; }
    setError(''); setStage('verifying'); setCount(60); setOtp(['','','','','','']);
  };

  const handleDigit = (i, val) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp]; next[i] = val.slice(-1); setOtp(next);
    if (val && i < 5) document.getElementById('pf-otp-' + (i + 1))?.focus();
    if (next.every(d => d)) setTimeout(() => setStage('confirming'), 80);
  };

  const handleKey = (i, e) => {
    if (e.key === 'Backspace' && !otp[i] && i > 0) document.getElementById('pf-otp-' + (i - 1))?.focus();
  };

  const doLock = () => { onSave(phone.trim()); setStage('locked'); };
  const resting = stage === 'idle' || stage === 'locked';
  const canAdd  = stage === 'idle';

  return (
    <div className={'prof-sfield' + (resting ? ' prof-sfield--rest' : '') + (canAdd ? ' prof-sfield--click' : '') + (highlighted ? ' prof-sfield--focus' : '')}
      id={id} onClick={canAdd ? () => setStage('entering') : undefined}>
      <div className="prof-sfield-lbl">{isAR ? 'رقم الجوال' : 'Phone Number'}</div>

      {stage === 'idle' && (
        <div className="prof-sfield-view">
          <span className="prof-sfield-val empty">{isAR ? 'إضافة' : 'Add'}</span>
          <ProfChevron />
        </div>
      )}

      {stage === 'entering' && (
        <div className="prof-sfield-edit-mode">
          <div className="prof-phone-input-wrap">
            <span className="prof-phone-flag">🇸🇦</span>
            <input className="prof-sfield-input prof-phone-input" type="tel" value={phone}
              onChange={e => { setPhone(e.target.value); setError(''); }}
              placeholder="+966 5X XXX XXXX" autoFocus />
          </div>
          {error && <div className="prof-field-error"><i data-lucide="alert-circle"></i>{error}</div>}
          <div className="prof-sfield-actions">
            <button className="prof-sfield-cancel" onClick={() => setStage('idle')}>{isAR ? 'إلغاء' : 'Cancel'}</button>
            <button className="prof-sfield-save" onClick={sendCode}>
              <i data-lucide="send-horizontal"></i>{isAR ? 'إرسال رمز التحقق' : 'Send Code'}
            </button>
          </div>
        </div>
      )}

      {stage === 'verifying' && (
        <div className="prof-phone-verify">
          <div className="prof-verify-hint">
            <i data-lucide="message-square-dot"></i>
            {isAR
              ? <span>أرسلنا رمز مكوّن من 6 أرقام إلى <b>{phone}</b></span>
              : <span>We sent a 6-digit code to <b>{phone}</b></span>}
          </div>
          <div className="prof-otp-row" dir="ltr">
            {otp.map((digit, i) => (
              <input key={i} id={'pf-otp-' + i} className="prof-otp-input"
                type="text" inputMode="numeric" maxLength={1} value={digit}
                onChange={e => handleDigit(i, e.target.value)}
                onKeyDown={e => handleKey(i, e)} autoFocus={i === 0} />
            ))}
          </div>
          <div className="prof-verify-footer">
            {countdown > 0
              ? <span className="prof-verify-countdown">
                  <i data-lucide="clock"></i>
                  {isAR ? `إعادة الإرسال بعد ${countdown}ث` : `Resend in ${countdown}s`}
                </span>
              : <button className="prof-resend-btn" onClick={() => { setCount(60); setOtp(['','','','','','']); }}>
                  <i data-lucide="rotate-ccw"></i>{isAR ? 'إعادة إرسال الرمز' : 'Resend Code'}
                </button>
            }
            <button className="prof-sfield-cancel" onClick={() => setStage('entering')}>
              {isAR ? 'تعديل الرقم' : 'Edit Number'}
            </button>
          </div>
        </div>
      )}

      {stage === 'confirming' && (
        <ProfConfirmStrip
          displayValue={phone}
          onConfirm={doLock}
          onEdit={() => setStage('entering')}
          isAR={isAR}
        />
      )}

      {stage === 'locked' && <ProfLockedView value={phone} isAR={isAR} verified />}
    </div>
  );
}

/* ═══ DOB Row — idle→editing→confirming→locked ═══ */
function ProfDOBRow({ id, isAR, highlighted, onSave, instant }) {
  const [stage, setStage] = usePR(instant ? 'editing' : 'idle');
  const [day, setDay]     = usePR('');
  const [month, setMonth] = usePR('');
  const [year, setYear]   = usePR('');

  const MONTHS = isAR
    ? ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']
    : ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const thisYear = new Date().getFullYear();
  const years = [];
  for (let y = thisYear - 13; y >= thisYear - 90; y--) years.push(y);
  const daysInMonth = (month && year) ? new Date(+year, +month, 0).getDate() : 31;
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const complete = day && month && year;
  const draft = complete ? `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}` : '';
  const displayDraft = draft ? profFmtDate(draft, isAR) : '';
  const resting = stage === 'idle' || stage === 'locked';
  const canAdd  = stage === 'idle';

  return (
    <div className={'prof-sfield' + (resting ? ' prof-sfield--rest' : '') + (canAdd ? ' prof-sfield--click' : '') + (highlighted ? ' prof-sfield--focus' : '')}
      id={id} onClick={canAdd ? () => setStage('editing') : undefined}>
      <div className="prof-sfield-lbl">{isAR ? 'تاريخ الميلاد' : 'Date of Birth'}</div>

      {stage === 'idle' && (
        <div className="prof-sfield-view">
          <span className="prof-sfield-val empty">{isAR ? 'إضافة' : 'Add'}</span>
          <ProfChevron />
        </div>
      )}

      {stage === 'editing' && (
        <div className="prof-sfield-edit-mode">
          <div className="prof-dob-grid">
            <select className="prof-sfield-input prof-country-select" value={day} onChange={e => setDay(e.target.value)}>
              <option value="" disabled>{isAR ? 'اليوم' : 'Day'}</option>
              {days.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select className="prof-sfield-input prof-country-select" value={month} onChange={e => setMonth(e.target.value)}>
              <option value="" disabled>{isAR ? 'الشهر' : 'Month'}</option>
              {MONTHS.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
            </select>
            <select className="prof-sfield-input prof-country-select" value={year} onChange={e => setYear(e.target.value)}>
              <option value="" disabled>{isAR ? 'السنة' : 'Year'}</option>
              {years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div className="prof-sfield-actions">
            <button className="prof-sfield-cancel" onClick={() => setStage('idle')}>{isAR ? 'إلغاء' : 'Cancel'}</button>
            <button className="prof-sfield-save" disabled={!complete}
              onClick={() => complete && setStage('confirming')}>
              {isAR ? 'التالي' : 'Next'}
            </button>
          </div>
        </div>
      )}

      {stage === 'confirming' && (
        <ProfConfirmStrip
          displayValue={displayDraft}
          onConfirm={() => { onSave(draft); setStage('locked'); }}
          onEdit={() => setStage('editing')}
          isAR={isAR}
        />
      )}

      {stage === 'locked' && <ProfLockedView value={displayDraft} isAR={isAR} />}
    </div>
  );
}

/* ═══ Gender Row — idle→selecting→confirming→locked ═══ */
function ProfGenderRow({ id, isAR, highlighted, onSave }) {
  const opts = [
    { id: 'male',   en: 'Male',   ar: 'ذكر'  },
    { id: 'female', en: 'Female', ar: 'أنثى' },
    { id: 'other',  en: 'Other',  ar: 'آخر'  },
  ];
  const [stage, setStage]   = usePR('idle');
  const [pending, setPending] = usePR('');

  const displayPending = pending ? (isAR ? opts.find(o => o.id === pending)?.ar : opts.find(o => o.id === pending)?.en) : '';
  const resting = stage === 'idle' || stage === 'locked';
  const canAdd  = stage === 'idle';

  return (
    <div className={'prof-sfield' + (resting ? ' prof-sfield--rest' : '') + (canAdd ? ' prof-sfield--click' : '') + (highlighted ? ' prof-sfield--focus' : '')}
      id={id} onClick={canAdd ? () => setStage('selecting') : undefined}>
      <div className="prof-sfield-lbl">{isAR ? 'الجنس' : 'Gender'}</div>

      {stage === 'idle' && (
        <div className="prof-sfield-view">
          <span className="prof-sfield-val empty">{isAR ? 'لم يُحدد بعد' : 'Not set yet'}</span>
          <ProfChevron />
        </div>
      )}

      {stage === 'selecting' && (
        <div className="prof-sfield-edit-mode">
          <div className="prof-gender-opts">
            {opts.map(o => (
              <button key={o.id}
                className={'prof-gender-opt' + (pending === o.id ? ' active' : '')}
                onClick={() => { setPending(o.id); setStage('confirming'); }}>
                {isAR ? o.ar : o.en}
              </button>
            ))}
          </div>
          <div className="prof-sfield-actions">
            <button className="prof-sfield-cancel" onClick={() => setStage('idle')}>{isAR ? 'إلغاء' : 'Cancel'}</button>
          </div>
        </div>
      )}

      {stage === 'confirming' && (
        <ProfConfirmStrip
          displayValue={displayPending}
          onConfirm={() => { onSave(pending); setStage('locked'); }}
          onEdit={() => setStage('selecting')}
          isAR={isAR}
        />
      )}

      {stage === 'locked' && <ProfLockedView value={displayPending} isAR={isAR} />}
    </div>
  );
}

/* ═══ Country Row — country of residence → state/region → confirm ═══ */
function ProfLocationRow({ id, isAR, highlighted, onSave, instant }) {
  const [stage, setStage]   = usePR(instant ? 'editing' : 'idle');
  const [country, setCountry] = usePR('');
  const [region, setRegion]   = usePR('');

  const cObj = PROF_COUNTRIES.find(c => c.code === country);
  const cName = cObj ? (isAR ? cObj.ar : cObj.en) : '';
  const disp = cName + (region.trim() ? (isAR ? ` — ${region.trim()}` : ` — ${region.trim()}`) : '');
  const resting = stage === 'idle' || stage === 'saved';
  const canEdit = stage === 'idle' || stage === 'saved';

  return (
    <div className={'prof-sfield' + (resting ? ' prof-sfield--rest' : '') + (canEdit ? ' prof-sfield--click' : '') + (highlighted ? ' prof-sfield--focus' : '')}
      id={id} onClick={canEdit ? () => setStage('editing') : undefined}>
      <div className="prof-sfield-lbl">{isAR ? 'دولة الإقامة' : 'Country of Residence'}</div>

      {stage === 'idle' && (
        <div className="prof-sfield-view">
          <span className="prof-sfield-val empty">{isAR ? 'إضافة' : 'Add'}</span>
          <ProfChevron />
        </div>
      )}

      {stage === 'editing' && (
        <div className="prof-sfield-edit-mode">
          <select className="prof-sfield-input prof-country-select" value={country}
            onChange={e => setCountry(e.target.value)} autoFocus>
            <option value="" disabled>{isAR ? 'اختر الدولة' : 'Select country'}</option>
            {PROF_COUNTRIES.map(c => (
              <option key={c.code} value={c.code}>{isAR ? c.ar : c.en}</option>
            ))}
          </select>
          <input className="prof-sfield-input" type="text" value={region}
            onChange={e => setRegion(e.target.value)}
            placeholder={isAR ? 'الولاية / المنطقة (اختياري)' : 'State / Region (optional)'} />
          <div className="prof-sfield-actions">
            {country && (
              <button className="prof-sfield-cancel" onClick={() => setStage('saved')}>{isAR ? 'إلغاء' : 'Cancel'}</button>
            )}
            <button className="prof-sfield-save" disabled={!country}
              onClick={() => { if (country) { onSave({ country, countryName: cName, region: region.trim() }); setStage('saved'); } }}>
              {isAR ? 'حفظ' : 'Save'}
            </button>
          </div>
        </div>
      )}

      {stage === 'saved' && (
        <div className="prof-sfield-view">
          <span className="prof-sfield-val prof-sfield-val--filled">{disp}</span>
          <ProfChevron />
        </div>
      )}
    </div>
  );
}

/* ═══ Phone Row — locked account identity (verified at registration) ═══ */
function ProfPhoneLockedRow({ id, phone, isAR }) {
  return (
    <div className="prof-sfield prof-sfield--rest" id={id}>
      <div className="prof-sfield-lbl">{isAR ? 'رقم الجوال' : 'Phone Number'}</div>
      <div dir="ltr" style={{textAlign:'start'}}><ProfLockedView value={phone} isAR={isAR} verified /></div>
    </div>
  );
}

/* ═══ Email Row — optional, editable (idle→editing→confirming→locked) ═══ */
function ProfEmailInputRow({ id, isAR, highlighted, onSave, instant, value }) {
  const [stage, setStage] = usePR(instant ? 'editing' : (value ? 'locked' : 'idle'));
  const [val, setVal]     = usePR(value || '');
  const [error, setError] = usePR('');
  const valid = /.+@.+\..+/.test(val.trim());
  const submit = () => { if (!valid) { setError(isAR ? 'اكتب إيميل صحيح' : 'Enter a valid email'); return; } setError(''); setStage('confirming'); };
  const resting = stage === 'idle' || stage === 'locked';
  const canAdd  = stage === 'idle';
  return (
    <div className={'prof-sfield' + (resting ? ' prof-sfield--rest' : '') + (canAdd ? ' prof-sfield--click' : '') + (highlighted ? ' prof-sfield--focus' : '')}
      id={id} onClick={canAdd ? () => setStage('editing') : undefined}>
      <div className="prof-sfield-lbl">{isAR ? 'البريد الإلكتروني' : 'Email Address'}</div>
      {stage === 'idle' && (
        <div className="prof-sfield-view">
          <span className="prof-sfield-val empty">{isAR ? 'إضافة' : 'Add'}</span>
          <ProfChevron />
        </div>
      )}
      {stage === 'editing' && (
        <div className="prof-sfield-edit-mode">
          <input className="prof-sfield-input" type="email" value={val} dir="ltr" style={{textAlign:'start'}}
            onChange={e => { setVal(e.target.value); setError(''); }}
            placeholder="you@email.com" autoFocus />
          {error && <div className="prof-field-error"><i data-lucide="alert-circle"></i>{error}</div>}
          <div className="prof-sfield-actions">
            <button className="prof-sfield-cancel" onClick={() => setStage(value ? 'locked' : 'idle')}>{isAR ? 'إلغاء' : 'Cancel'}</button>
            <button className="prof-sfield-save" onClick={submit}>{isAR ? 'حفظ' : 'Save'}</button>
          </div>
        </div>
      )}
      {stage === 'confirming' && (
        <ProfConfirmStrip displayValue={val.trim()} onConfirm={() => { onSave(val.trim()); setStage('locked'); }} onEdit={() => setStage('editing')} isAR={isAR} />
      )}
      {stage === 'locked' && <div dir="ltr" style={{textAlign:'start'}}><ProfLockedView value={val.trim()} isAR={isAR} verified /></div>}
    </div>
  );
}

/* ═══ Chip Grid — collapsible ═══ */
function ProfChipGrid({ id, label, items, selected, onToggle, isAR, highlighted, defaultOpen }) {
  const [open, setOpen] = usePR(!!defaultOpen);
  const count = selected.length;
  const preview = items.filter(i => selected.includes(i.id)).map(i => isAR ? i.ar : i.en).join('، ');
  const chevron = (
    <svg className="prof-chipgrid-chev" width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
      style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}>
      <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
  );
  return (
    <div className={'prof-sfield' + (highlighted ? ' prof-sfield--focus' : '')} id={id}>
      <button type="button" className="prof-chipgrid-head" onClick={() => setOpen(o => !o)}>
        <span className="prof-sfield-lbl" style={{ margin: 0 }}>{label}</span>
        <span className="prof-chipgrid-meta">
          {count > 0 && !open && (
            <span className="prof-chipgrid-preview">
              {items.filter(i => selected.includes(i.id)).slice(0, 3).map(i => (
                <span key={i.id} className="prof-chipgrid-preview-chip">{isAR ? i.ar : i.en}</span>
              ))}
              {count > 3 && <span className="prof-chipgrid-preview-more">+{count - 3}</span>}
            </span>
          )}
          {count > 0 && <span className="prof-chipgrid-count">{count}</span>}
          {chevron}
        </span>
      </button>
      {open && (
      <div className="prof-chip-grid" style={{ marginTop: 12 }}>
        {items.map(item => (
          <button key={item.id}
            className={'prof-chip' + (selected.includes(item.id) ? ' active' : '')}
            onClick={() => onToggle(item.id)}>
            {selected.includes(item.id) && (
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
            )}
            {isAR ? item.ar : item.en}
          </button>
        ))}
      </div>
      )}
    </div>
  );
}

/* ═══ Settings Section — iOS grouped list ═══ */
function ProfSection({ title, icon, footer, children, className }) {
  return (
    <div className={'prof-ssection' + (className ? ' ' + className : '')}>
      {title && <div className="prof-ssection-title">{icon && <i data-lucide={icon} className="prof-ssection-icon"></i>}{title}</div>}
      <div className="prof-ssection-body">{children}</div>
      {footer && <div className="prof-ssection-footer">{footer}</div>}
    </div>
  );
}

/* Trailing disclosure chevron for tappable rows */
function ProfChevron() {
  return (
    <svg className="prof-sfield-chev" width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6"></polyline>
    </svg>
  );
}

/* ════════════════════════════════════════════════
   PROFILE SCREEN
════════════════════════════════════════════════ */
function ProfileScreen({ member, purchaseHistory, redeemedHistory, onBack, lang, completionVariant, onOpenLoyalty, onReorder, onLogout, initialTab, focusField }) {
  const isAR = lang === 'ar';
  const variant = completionVariant || 'Hybrid';
  React.useEffect(() => { if (window.lucide) window.lucide.createIcons(); });
  const [tab, setTab] = usePR(initialTab || 'orders');
  React.useEffect(() => { if (initialTab) setTab(initialTab); }, [initialTab]);
  React.useEffect(() => {
    if (!focusField) return;
    const id = setTimeout(() => {
      const el = document.getElementById('pf-' + focusField.id);
      if (el) window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 120), behavior: 'smooth' });
    }, 200);
    return () => clearTimeout(id);
  }, [focusField]);
  const [wizOpen, setWizOpen]   = usePR(false);
  const [wizStep, setWizStep]   = usePR('avatar');

  const tier     = pcTierById(member.tierId);
  const tierName = isAR ? tier.name_ar : tier.name;
  const initials = (isAR ? member.name_ar : member.name).charAt(0);

  /* Balance & rewards */
  const [balance, setBalance]       = usePR(member.balance);
  const [claimedSteps, setClaimed]  = usePR(new Set(['phone']));
  const [ppGain, setPPGain]         = usePR(null); // { amount, key } — drives float animation
  const [balFlash, setBalFlash]     = usePR(false);

  const redeemStep = (stepId, pp) => {
    setClaimed(s => new Set([...s, stepId]));
    setBalance(b => b + pp);
    const key = Date.now();
    setPPGain({ amount: pp, key });
    setBalFlash(true);
    setTimeout(() => setPPGain(null), 1400);
    setTimeout(() => setBalFlash(false), 1000);
  };

  /* Profile state */
  const [avatarId, setAvatarId]     = usePR('initials');
  const [showPicker, setShowPicker] = usePR(false);
  const [dob, setDob]               = usePR('');
  const [location, setLocation]     = usePR('');
  const [gender, setGender]         = usePR('');
  const [platforms, setPlatforms]   = usePR([]);
  const [genres, setGenres]         = usePR([]);
  const [streaming, setStreaming]   = usePR([]);
  const [interestsDone, setInterestsDone] = usePR(false);
  const [email, setEmail]           = usePR('');
  const [focusedField, setFocused]  = usePR(null);

  const accountPhone = '+966 50 123 4567';
  const profile = { avatarId, dob, location, gender, platforms, genres, streaming, interestsDone, email };
  const interestSel = platforms.length + genres.length + streaming.length;
  React.useEffect(() => { if (interestSel > 0 && !interestsDone) setInterestsDone(true); }, [interestSel]);
  const toggle = setter => id => setter(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);

  /* Hybrid: auto-claim points the moment a step is completed + celebrate + advance */
  React.useEffect(() => {
    if (variant !== 'Hybrid') return;
    let claimedNow = false;
    PROF_STEPS.forEach(step => {
      if (stepIsDone(step, profile) && !claimedSteps.has(step.id)) {
        redeemStep(step.id, step.pp);
        claimedNow = true;
      }
    });
    if (claimedNow && window.pcConfettiBig) {
      window.pcConfettiBig(window.innerWidth / 2, window.innerHeight * 0.32);
    }
    if (claimedNow && wizOpen) {
      const next = PROF_STEPS.find(s => !stepIsDone(s, profile));
      if (next) setTimeout(() => setWizStep(next.id), 550);
    }
  }, [avatarId, dob, location, gender, platforms, genres, streaming, interestsDone, email, variant]);

  /* Hybrid: renders the active step's real editing UI inside the modal */
  const renderStepBody = (stepId) => {
    if (stepId === 'phone') return (
      <div className="prof-sfield">
        <div className="prof-sfield-lbl">{isAR ? 'رقم الجوال' : 'Phone Number'}</div>
        <div dir="ltr" style={{textAlign:'start'}}><ProfLockedView value={accountPhone} isAR={isAR} verified /></div>
      </div>
    );
    if (stepId === 'email') return <ProfEmailInputRow id="wz-email" value={email} onSave={setEmail} isAR={isAR} instant />;
    if (stepId === 'location') return <ProfLocationRow id="wz-location" onSave={setLocation} isAR={isAR} instant />;
    if (stepId === 'dob')      return <ProfDOBRow      id="wz-dob"      onSave={setDob}      isAR={isAR} instant />;
    if (stepId === 'gender') return <ProfGenderRow id="wz-gender" onSave={setGender} isAR={isAR} />;
    if (stepId === 'interests') return (
      <>
        <ProfChipGrid label={isAR ? 'المنصات المفضلة' : 'Favorite Platforms'}
          items={PROF_PLATFORMS} selected={platforms} onToggle={toggle(setPlatforms)} isAR={isAR} defaultOpen />
        <ProfChipGrid label={isAR ? 'أنواع الألعاب' : 'Game Genres'}
          items={PROF_GENRES} selected={genres} onToggle={toggle(setGenres)} isAR={isAR} defaultOpen />
        <ProfChipGrid label={isAR ? 'خدمات البث' : 'Streaming Services'}
          items={PROF_STREAMING} selected={streaming} onToggle={toggle(setStreaming)} isAR={isAR} defaultOpen />
        {!interestsDone && (
          <button className="prof-cwiz-confirm" disabled={interestSel === 0}
            onClick={() => setInterestsDone(true)}>
            <i data-lucide="check"></i>
            {isAR ? `تأكيد اختياراتي (${interestSel})` : `Confirm ${interestSel} selected`}
          </button>
        )}
      </>
    );
    return null;
  };

  const openWizard = () => {
    const next = PROF_STEPS.find(s => !stepIsDone(s, profile));
    setWizStep(next ? next.id : PROF_STEPS[0].id);
    setWizOpen(true);
  };

  const goToStep = (stepId) => {
    setTab('settings');
    setFocused(stepId);
    setTimeout(() => {
      const el = document.getElementById('pf-' + stepId);
      if (el) {
        const top = el.getBoundingClientRect().top + window.pageYOffset - 130;
        window.scrollTo({ top, behavior: 'smooth' });
      }
      setTimeout(() => setFocused(null), 2000);
    }, 120);
  };

  /* Avatar */
  const avData  = PROF_AVATARS.find(a => a.id === avatarId);
  const avGrad  = avData ? avData.grad : tier.grad;
  const avInner = avData
    ? <span style={{ fontSize: 30 }}>{avData.emoji}</span>
    : <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 28, color: '#fff' }}>{initials}</span>;

  const orderGroups  = profGroupByMonth(purchaseHistory);
  const rewardGroups = profGroupByMonth(redeemedHistory);
  const totalSpent   = purchaseHistory.reduce((s, o) => s + o.amount, 0);
  const f = id => focusedField === id;

  return (
    <div className="pc-wrap prof-page">

      {/* Breadcrumb */}
      <div className="sc-breadcrumb">
        <button className="sc-back" onClick={onBack}>
          <i data-lucide={isAR ? 'arrow-right' : 'arrow-left'} style={{ width: 18, height: 18 }}></i>
          {isAR ? 'رجوع' : 'Back'}
        </button>
        <span className="sc-crumb-sep">/</span>
        <span className="sc-crumb sc-crumb-active">{isAR ? 'ملفي الشخصي' : 'My Profile'}</span>
      </div>

      {/* ── Profile Header ── */}
      <div className="prof-header">
        {onLogout && (
          <button className="prof-logout" onClick={onLogout}>
            <i data-lucide="log-out"></i><span>{isAR ? 'تسجيل الخروج' : 'Log out'}</span>
          </button>
        )}
        <div className="prof-header-top">
        <button className="prof-av-wrap prof-av-ring-btn" onClick={openWizard} aria-label={isAR ? 'أكمل ملفك الشخصي' : 'Complete your profile'}>
          {(() => {
            const doneCount = PROF_STEPS.filter(s => stepIsDone(s, profile)).length;
            const pct = doneCount / PROF_STEPS.length;
            const R = 46, C = 2 * Math.PI * R;
            const full = pct >= 1;
            return (
              <svg className="prof-av-ring" width="100" height="100" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r={R} fill="none" stroke="var(--ink-100)" strokeWidth="5"/>
                <circle cx="50" cy="50" r={R} fill="none" stroke={full ? '#15B886' : 'url(#profRingGrad)'} strokeWidth="5"
                  strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)}
                  transform="rotate(-90 50 50)" style={{ transition: 'stroke-dashoffset .7s cubic-bezier(.22,1,.36,1)' }}/>
                <defs><linearGradient id="profRingGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#BD66FF"/><stop offset="1" stopColor="#8A2FE8"/>
                </linearGradient></defs>
              </svg>
            );
          })()}
          <div className="prof-avatar" style={{ background: avGrad, width: 78, height: 78, fontSize: 30 }}>
            {avInner}
          </div>
        </button>
        <button className="prof-av-change-btn prof-av-change-btn--ring" onClick={() => setShowPicker(true)} aria-label={isAR ? 'تغيير الصورة' : 'Change photo'}>
          <i data-lucide="camera"></i>
        </button>
        <div className="prof-info">
          <h2 className="prof-name">{isAR ? member.name_ar : member.name}</h2>
          <div className="prof-meta-row">
            <button className="loy-tier-chip prof-loy-chip" style={{ background: tier.grad, fontSize: 12, padding: '5px 11px' }} onClick={onOpenLoyalty}>
              <i data-lucide={tier.icon}></i>{tierName}
              <i data-lucide={isAR ? 'chevron-left' : 'chevron-right'} className="prof-loy-chip-chev"></i>
            </button>
            {/* Balance with float animation */}
            <span className={'prof-balance' + (balFlash ? ' prof-balance--flash' : '')} style={{ position: 'relative' }}>
              <i data-lucide="star"></i>{pcN(balance)} {isAR ? 'نقطة' : 'PP'}
              {ppGain && (
                <span key={ppGain.key} className="prof-pp-float">
                  +{ppGain.amount} {isAR ? 'نقطة' : 'PP'}
                </span>
              )}
            </span>
          </div>
          <div className="prof-email-row">
            <p className="prof-email" dir="ltr" style={{textAlign:'start'}}>{accountPhone}</p>
          </div>
          <div className="prof-stats-strip">
            <div className="prof-stat">
              <span className="prof-stat-val">{purchaseHistory.length}</span>
              <span className="prof-stat-lbl">{isAR ? 'طلب' : 'Orders'}</span>
            </div>
            <div className="prof-stat-div"></div>
            <div className="prof-stat">
              <span className="prof-stat-val">SAR {totalSpent}</span>
              <span className="prof-stat-lbl">{isAR ? 'إجمالي الإنفاق' : 'Total Spent'}</span>
            </div>
            <div className="prof-stat-div"></div>
            <div className="prof-stat">
              <span className="prof-stat-val">{redeemedHistory.length}</span>
              <span className="prof-stat-lbl">{isAR ? 'مكافأة مستبدلة' : 'Redeemed'}</span>
            </div>
          </div>
        </div>
        </div>
        {/* Completion reward chip (ring shows % around avatar) */}
        {(() => {
          const doneCount = PROF_STEPS.filter(s => stepIsDone(s, profile)).length;
          const total = PROF_STEPS.length;
          const remaining = PROF_STEPS.reduce((s, x) => s + (stepIsDone(x, profile) ? 0 : x.pp), 0);
          const done = doneCount === total;
          return (
            <button className={'prof-cring-chip' + (done ? ' prof-cring-chip--done' : '')} onClick={openWizard}>
              <span className="prof-cring-chip-icon"><i data-lucide={done ? 'party-popper' : 'user-round-pen'}></i></span>
              <span className="prof-cring-chip-txt">
                <b>{done ? (isAR ? 'ملفك مكتمل 🎉' : 'Profile complete 🎉') : (isAR ? 'أكمل ملفك الشخصي' : 'Complete your profile')}</b>
                <span>{done ? (isAR ? 'استلمت كل نقاطك' : 'All points claimed') : (isAR ? `${doneCount} من ${total} خطوات مكتملة` : `${doneCount} of ${total} steps done`)}</span>
              </span>
              {!done && (
                <span className="prof-cring-chip-reward">
                  <span className="pc-pts-coin prof-pp-coin"><i data-lucide="star"></i></span>
                  {isAR ? <>{`+${pcN(remaining)}`} <b>نقطة</b></> : <>{`+${pcN(remaining)}`} <b>PP</b></>}
                </span>
              )}
              <i data-lucide={isAR ? 'chevron-left' : 'chevron-right'} className="prof-cring-chip-chev"></i>
            </button>
          );
        })()}
      </div>

      {/* ── Completion (Card | Hybrid) ── */}
      {variant === 'Card' && (
        <ProfCompletionCard
          profile={profile} isAR={isAR} onStep={goToStep}
          claimedSteps={claimedSteps} onRedeem={redeemStep}
        />
      )}

      {/* ── Tabs + active tab content: all share one outer box ── */}
      <div className="prof-settings-outer">
        <div className="prof-tabs">
          <button className={'prof-tab' + (tab === 'orders' ? ' active' : '')} onClick={() => setTab('orders')}>
            <i data-lucide="shopping-bag"></i>
            <span>{isAR ? 'طلباتي' : 'My Orders'}</span>
            <span className="prof-tab-cnt">{purchaseHistory.length}</span>
          </button>
          <button className={'prof-tab' + (tab === 'rewards' ? ' active' : '')} onClick={() => setTab('rewards')}>
            <i data-lucide="gift"></i>
            <span>{isAR ? 'مكافآتي' : 'Redeemed'}</span>
            <span className="prof-tab-cnt">{redeemedHistory.length}</span>
          </button>
          <button className={'prof-tab' + (tab === 'settings' ? ' active' : '')} onClick={() => setTab('settings')}>
            <i data-lucide="settings-2"></i>
            <span>{isAR ? 'الإعدادات' : 'Settings'}</span>
          </button>
        </div>

        {/* ── Orders Tab ── */}
        {tab === 'orders' && (
          purchaseHistory.length === 0
            ? <ProfEmptyState isAR={isAR} type="orders" />
            : <div className="prof-list">
                {orderGroups.map(([key, items]) => (
                  <div key={key}>
                    <div className="prof-month-label">{profFmtMonth(items[0].date, isAR)}</div>
                    {items.map(o => <ProfOrderItem key={o.id} order={o} isAR={isAR} onReorder={onReorder} />)}
                  </div>
                ))}
              </div>
        )}

        {/* ── Rewards Tab ── */}
        {tab === 'rewards' && (
          redeemedHistory.length === 0
            ? <ProfEmptyState isAR={isAR} type="rewards" />
            : <div className="prof-list">
                {rewardGroups.map(([key, items]) => (
                  <div key={key}>
                    <div className="prof-month-label">{profFmtMonth(items[0].date, isAR)}</div>
                    {items.map(r => <ProfRewardItem key={r.id} reward={r} isAR={isAR} />)}
                  </div>
                ))}
              </div>
        )}

        {/* ── Settings Tab ── */}
        {tab === 'settings' && (
        <div className="prof-settings">

          <ProfSection title={isAR ? 'المعلومات الشخصية' : 'Personal Info'} icon="user">
            <ProfEmailInputRow id="pf-email" value={email} onSave={setEmail} isAR={isAR} highlighted={f('email')} />
            <ProfLocationRow id="pf-location" onSave={setLocation} isAR={isAR} highlighted={f('location')} />
            <ProfDOBRow   id="pf-dob"   onSave={setDob}   isAR={isAR} highlighted={f('dob')}   />
            <ProfGenderRow id="pf-gender" onSave={setGender} isAR={isAR} highlighted={f('gender')} />
          </ProfSection>

          <ProfSection title={isAR ? 'الاهتمامات والألعاب' : 'Interests & Gaming'} icon="gamepad-2">
            <ProfChipGrid id="pf-interests"
              label={isAR ? 'المنصات المفضلة' : 'Favorite Platforms'}
              items={PROF_PLATFORMS} selected={platforms} onToggle={toggle(setPlatforms)}
              isAR={isAR} highlighted={f('interests')} />
            <ProfChipGrid
              label={isAR ? 'أنواع الألعاب' : 'Game Genres'}
              items={PROF_GENRES} selected={genres} onToggle={toggle(setGenres)} isAR={isAR} />
            <ProfChipGrid
              label={isAR ? 'خدمات البث' : 'Streaming Services'}
              items={PROF_STREAMING} selected={streaming} onToggle={toggle(setStreaming)} isAR={isAR} />
            <div style={{ padding: '0 16px 16px' }}>
              <span className={'prof-autosave-hint' + (interestSel > 0 ? ' saved' : '')}>
                <i data-lucide={interestSel > 0 ? 'check' : 'info'}></i>
                {interestSel > 0
                  ? (isAR ? 'يُحفظ تلقائياً' : 'Saved automatically')
                  : (isAR ? 'اختر ما يناسبك — يُحفظ تلقائياً' : 'Pick what fits — saves automatically')}
              </span>
            </div>
          </ProfSection>

<ProfSection title={isAR ? 'التفضيلات' : 'Preferences'} icon="sliders-horizontal" className="prof-prefs">
            <ProfPrefs isAR={isAR}/>
          </ProfSection>

          <ProfSection title={isAR ? 'أمان الحساب' : 'Account Security'} icon="lock">
            <ProfPhoneLockedRow id="pf-phone" phone={accountPhone} isAR={isAR} />
            <div className="prof-sfield prof-sfield--rest">
              <div className="prof-sfield-lbl">{isAR ? 'كلمة المرور' : 'Password'}</div>
              <div className="prof-sfield-view">
                <span className="prof-sfield-val prof-sfield-val--filled">••••••••••</span>
                <button className="prof-sfield-edit-btn">
                  {isAR ? 'تغيير' : 'Change'}
                </button>
              </div>
            </div>
          </ProfSection>

          {onLogout && (
            <ProfSection>
              <button className="prof-logout-row" onClick={onLogout}>
                <span className="prof-logout-row-ic"><i data-lucide="log-out"></i></span>
                <span className="prof-logout-row-txt">{isAR ? 'تسجيل الخروج من الحساب' : 'Log out of account'}</span>
                <i data-lucide={isAR ? 'chevron-left' : 'chevron-right'} className="prof-logout-row-chev"></i>
              </button>
            </ProfSection>
          )}

        </div>
      )}

      </div>

      {/* ── Hybrid Completion Wizard ── */}
      {variant !== 'Card' && wizOpen && (
        <ProfCompletionModal
          profile={profile} isAR={isAR}
          active={wizStep} setActive={setWizStep}
          renderBody={renderStepBody}
          onClose={() => setWizOpen(false)}
        />
      )}

      {/* ── Avatar Picker Modal ── */}
      {showPicker && (
        <AvatarPickerModal
          current={avatarId} tierGrad={tier.grad} initials={initials}
          onPick={id => { setAvatarId(id); setShowPicker(false); }}
          onClose={() => setShowPicker(false)} isAR={isAR}
        />
      )}

    </div>
  );
}

function ProfPrefs({ isAR }) {
  const { setLang } = useLang();
  const { dark, toggleDark } = useTheme();
  const { currency, setCurrency } = useCurrency();
  return (
    <>
      <div className="prof-pref-row">
        <span className="prof-pref-ic"><i data-lucide={dark ? 'moon' : 'sun'}></i></span>
        <span className="prof-pref-lbl">{isAR ? 'الوضع الليلي' : 'Dark Mode'}</span>
        <button className={'pc-dw-switch' + (dark ? ' on' : '')} onClick={toggleDark} role="switch" aria-checked={dark}
          aria-label={isAR ? 'الوضع الليلي' : 'Dark mode'}>
          <span className="pc-dw-knob"></span>
        </button>
      </div>
      <div className="prof-pref-row">
        <span className="prof-pref-ic"><i data-lucide="languages"></i></span>
        <span className="prof-pref-lbl">{isAR ? 'اللغة' : 'Language'}</span>
        <div className="pc-dw-seg">
          <button className={!isAR ? 'on' : ''} onClick={() => setLang('en')}>EN</button>
          <button className={isAR ? 'on' : ''} onClick={() => setLang('ar')}>عربي</button>
        </div>
      </div>
      <div className="prof-pref-row">
        <span className="prof-pref-ic"><i data-lucide="banknote"></i></span>
        <span className="prof-pref-lbl">{isAR ? 'العملة' : 'Currency'}</span>
        <div className="pc-dw-seg">
          {['sar', 'usd', 'kwd'].map(id => (
            <button key={id} className={currency === id ? 'on' : ''} onClick={() => setCurrency(id)}>
              {(window.PC_CURRENCIES && window.PC_CURRENCIES[id] && window.PC_CURRENCIES[id].code) || id.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

Object.assign(window, { ProfileScreen });
