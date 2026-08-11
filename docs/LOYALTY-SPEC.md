# Purple Cards — Loyalty System Technical Specification

**Version:** 2.0 (XP + Purple Points dual-currency)
**Scope of this document:** Reverse-engineered from the actual source in `ui_kits/web-store/`.
**Date:** 2026-08-03

---

## ⚠️ Read this first — what this codebase actually is

This is a **client-side, high-fidelity prototype**, not a production system. Before you read further, understand exactly what does and does not exist, because a large part of your prompt asks about layers that are absent.

| Layer you asked about | Exists? | Reality |
|---|---|---|
| Business rules & formulas | ✅ Yes | Fully implemented in JS, authoritative |
| Frontend components | ✅ Yes | Complete, bilingual (EN/AR RTL) |
| Event handlers | ✅ Yes | `window` CustomEvents, in-page only |
| Configuration / constants | ✅ Yes | `loyalty-data.jsx` |
| Backend services | ❌ No | None. Zero server code |
| API endpoints | ❌ No | No network calls of any kind |
| Database models / migrations | ❌ No | State is JS objects + `localStorage` |
| Repositories | ❌ No | — |
| Scheduled jobs / queues | ❌ No | One `setTimeout`, no cron, no workers |
| Validation / auth | ⚠️ Partial | Client-side affordability checks only |
| Fraud prevention | ⚠️ Partial | One deliberate design pattern (see §10.3) |
| Tests | ❌ No | No test files exist |

**Therefore this document has two clearly separated halves:**

- **Part A — Current Implementation.** Everything below through §9 describes code that exists, with file and line references. Every formula is authoritative and is what a backend must reproduce exactly.
- **Part B — Backend Design Required.** §10 onward specifies the database schema, API surface, jobs, edge cases, and security model that **do not exist yet** and must be built. These are my recommendations, explicitly marked, and derived from the business rules the frontend already encodes.

A senior engineer can rebuild the system from this document — Part A gives the exact rules, Part B gives the server architecture to enforce them.

---

# PART A — CURRENT IMPLEMENTATION

---

## 1. High-Level Overview

### 1.1 What it does

Purple Cards is a Saudi digital gift-card marketplace (games, gift cards, services, priced in SAR). The loyalty system rewards repeat purchase with **two deliberately separate currencies**:

| | XP | Purple Points (PP) |
|---|---|---|
| **Purpose** | Progression — level & tier | Reward currency |
| **Earn rate** | 1 XP per 1 SAR, **flat** | 0.5 PP per SAR × tier multiplier |
| **Spendable?** | Never | Yes — rewards store |
| **Expires?** | Never | 12 months after last purchase |
| **Reduced by redeeming?** | Never | Yes |
| **Reduced by refund?** | Yes (reversal) | Yes (reversal) |
| **Affected by tier?** | No | Yes (1.0× → 2.0×) |

The product one-liner, enforced across every surface:

> **EN:** "XP raises your level. Purple Points unlock rewards."
> **AR:** "نقاط XP ترفع مستواك، ونقاط بيربل تستبدلها بمكافآت."

### 1.2 Why two currencies

A single-currency system creates a hostile trade-off: spending your points visibly destroys your status. Splitting them means **redeeming a reward never costs you progress** — the psychological blocker that suppresses redemption in single-currency programs. XP is a pure ratchet (only refunds reverse it), so status feels permanent and safe.

### 1.3 Business goals

1. **Increase repeat purchase rate** — tier multipliers make the next order worth more than the last.
2. **Increase redemption rate** — redemption is decoupled from status loss.
3. **Reduce churn** — 12-month PP expiry creates a soft annual re-engagement trigger.
4. **Drive referrals** — highest single-action payout (500 PP + 250 XP).
5. **Create daily habit** — optional daily missions, no punishment for skipping.

### 1.4 Economics

Effective cashback ranges **0.5% (Bronze) → 1.0% (VIP)**, since 100 PP = 1 SAR.

| Tier | PP per SAR | Effective cashback |
|---|---|---|
| Bronze | 0.5 | 0.50% |
| Silver | 0.625 | 0.625% |
| Gold | 0.75 | 0.75% |
| Platinum | 0.875 | 0.875% |
| VIP | 1.0 | 1.00% |

Bonus sources (missions, achievements, streaks, referrals, quests) sit on top and are budgeted separately — they are flat grants, not rate multipliers, which caps their liability.

### 1.5 Architecture (as built)

```mermaid
graph TD
    A["loyalty-data.jsx<br/>constants + pure functions<br/>SINGLE SOURCE OF TRUTH"] --> B[Loyalty.jsx<br/>Loyalty Center]
    A --> C[LoyaltyRewards.jsx<br/>achievements, store, streak, referral]
    A --> D[Screens.jsx<br/>PDP, checkout, order success]
    A --> E[TierRealm2.jsx<br/>tier map visual]
    A --> F[Chrome.jsx<br/>header balance pill]

    D -->|"dispatch pc:order-placed"| G["window event bus"]
    G --> B
    G --> H[LoyDailyMissions]
    B -->|"dispatch pc:level-up"| I[LoyLevelUp toast]
    D -->|"dispatch pc:notify"| F

    B -->|"Object.assign(window.PC_MEMBER)"| A

    style A fill:#f3e8ff
    style G fill:#e0f7fa
```

**Key architectural fact:** `window.PC_MEMBER` is a **mutable global singleton**. `Loyalty.jsx` holds React state and writes back to the global on every change (`Loyalty.jsx:660-663`) so unrelated surfaces (header pill, checkout preview) read a consistent balance. This is a prototype shortcut and is the single largest thing to replace with a real API.

### 1.6 File map

| File | Lines | Responsibility |
|---|---|---|
| `loyalty-data.jsx` | 285 | **All constants and formulas.** Tiers, achievements, quests, rewards, missions, history, helper functions. Exports to `window`. |
| `Loyalty.jsx` | 770 | Loyalty Center page. Hero, tabs, missions, quests, intro, level-up toast, FAQ, state orchestration. |
| `LoyaltyRewards.jsx` | 457 | Achievements grid, rewards store + redeem modal, streak card, referral card, mystery drop. |
| `TierRealm2.jsx` | ~350 | Illustrated tier progression map ("The Living Isles"). Visual only. |
| `Screens.jsx` | 1098 | PDP earn preview, checkout earn preview, order-success screen, tier-up modal. |
| `Chrome.jsx` | — | Header PP balance pill, notification store. |
| `kit.css` / `tier-realm2.css` | — | All loyalty styling. |
| `confetti.js` | 75 | `pcConfetti(x,y,n)`, `pcConfettiBig()`. |

---

## 2. Data Model (as implemented — in-memory)

> No database exists. These are the JS shapes. §11 specifies the SQL schema to build.

### 2.1 `PC_MEMBER` — the member singleton

`loyalty-data.jsx:79-99`

```js
const PC_MEMBER = {
  name: 'Faisal', name_ar: 'فيصل',
  tierId: 'gold',            // DERIVED from xp — never authoritative on its own
  xp: 49600,                 // lifetime XP; drives level + tier
  balance: 2450,             // spendable Purple Points
  pendingXp: 0,              // XP from paid-but-not-yet-completed orders
  pendingPp: 0,
  lifetime: 49600,           // LEGACY alias of xp, kept in sync
  thisMonth: 1280,
  redeemed: 12500,           // cumulative PP spent
  streakMonths: 6,
  referrals: 4,
  referralConfirmed: 4,
  referralPending: 1,
  referralEarned: 2000,      // PP from referrals
  referralXp: 1000,          // XP from referrals
  refCode: 'FAISAL-PC',
  lastPurchase: '2026-05-04' // drives PP expiry
};
```

**Critical invariant** (`loyalty-data.jsx:279`):

```js
PC_MEMBER.tierId = pcTierByPoints(pcXp(PC_MEMBER)).id;
```

Tier is **recomputed from XP at module load** and after every XP mutation. It is a cache, never an independent source of truth. Any rebuild must preserve this: **never trust a stored tier column; always derive.**

**The `lifetime` field is a migration artifact.** Before v2, `lifetime` accumulated PP and drove tiers. In v2, XP took over. `lifetime` is kept as a synced alias (every write sets both `xp` and `lifetime`) so untouched legacy surfaces keep working. The comment at `loyalty-data.jsx:75-78` documents the re-basing: legacy members' XP was derived from historical eligible spend (`lifetimePP ÷ base rate ÷ tier mult`), so **no member lost a tier in the migration**.

### 2.2 `PC_TIERS`

`loyalty-data.jsx:18-73`. Ordered ascending. Each entry:

| Field | Type | Purpose |
|---|---|---|
| `id` | string | `bronze`\|`silver`\|`gold`\|`platinum`\|`vip` |
| `name` / `name_ar` | string | Bilingual display |
| `icon` | string | Lucide icon name |
| `min` / `max` | number | **Lifetime XP** bounds (`max: Infinity` for VIP) |
| `mult` | number | PP multiplier — **applies to PP only** |
| `levels` | string | Display label e.g. `'11–15'` |
| `grad`, `ring`, `soft` | string | Visual tokens |
| `perks` | array | `{en, ar}` benefit lines |

### 2.3 Other collections

| Constant | Shape | Notes |
|---|---|---|
| `PC_STREAKS` | `{months, bonus, xp}` | One-time milestones at 1/3/6/12 months |
| `PC_ACHIEVEMENTS` | `{id, icon, reward, xp, cur, target, done, money?}` | `reward` = PP, `xp` = XP. `money: true` formats counter with thousands separators |
| `PC_QUESTS` | `{id, xp, pp, cur, target, unit, ends}` | Seasonal, date-bounded |
| `PC_REWARDS` | `{id, type, cost, value, limited?, hot?}` | `type`: `voucher`\|`gift`\|`limited` |
| `PC_DAILY_MISSIONS` | `{id, xp, pp}` | Resets at local midnight |
| `PC_LOY_HISTORY` | `{id, kind, status, xp, pp, ref}` | Signed deltas; **display fixture only** — not a real ledger |

**`PC_LOY_HISTORY` is static demo data.** Runtime awards do not append to it. This is a significant gap — a real system needs an append-only ledger (§11.3).

---

## 3. Purple Points System

### 3.1 Earning formula

`loyalty-data.jsx:253-260`

```js
function pcEarnPreview(sar, member){
  const tier = pcTierById((member || PC_MEMBER).tierId);
  return {
    xp: Math.round(sar * PC_XP_RATE),              // 1 × sar
    pp: Math.round(sar * PC_EARN_RATE * tier.mult), // 0.5 × sar × mult
    mult: tier.mult,
  };
}
```

**PP = round(SAR × 0.5 × tierMultiplier)**

Worked examples:

| Order | Tier | Calculation | PP |
|---|---|---|---|
| 100 SAR | Bronze (1.0×) | 100 × 0.5 × 1.0 | 50 |
| 100 SAR | Gold (1.5×) | 100 × 0.5 × 1.5 | 75 |
| 100 SAR | VIP (2.0×) | 100 × 0.5 × 2.0 | 100 |
| 249 SAR | Gold (1.5×) | 249 × 0.5 × 1.5 = 186.75 | 187 |

`Math.round` is applied **once at the end**, half-up. Never display fractional points — this was an explicit product decision.

Guests (`loyalty-data.jsx:262-264`) preview at flat Bronze rate with no multiplier.

### 3.2 Bonus PP sources

| Source | PP | Constant / file |
|---|---|---|
| Daily mission dm1 (any purchase) | 25 | `PC_DAILY_MISSIONS` |
| Daily mission dm2 (PS/Xbox card) | 30 | ” |
| Daily mission dm3 (spend ≥ 50 SAR) | 50 | ” |
| Achievements | 100 – 2,000 | `PC_ACHIEVEMENTS[].reward` |
| Streak 1 / 3 / 6 / 12 months | 100 / 300 / 750 / 2,000 | `PC_STREAKS[].bonus` |
| Referral (friend completes order) | 500 to referrer, 250 to friend | `LoyaltyRewards.jsx` referral card |
| Seasonal quests | 200 – 300 | `PC_QUESTS[].pp` |
| Daily login | 10 | `LoyEarnGrid` action list |
| Product review | 25 | ” |
| Profile completion | ~425 (sum of `PROF_STEPS`) | `Profile.jsx` |
| Birthday | 500 | annual |

**All bonuses are flat grants — none multiply the earn rate.** This bounds liability: bonus spend is a function of action count, not order value.

### 3.3 Redemption

`Loyalty.jsx:711-716`

```js
const redeem = (r, code) => {
  if (member.balance < r.cost) return;               // affordability guard
  setMember(m => ({ ...m,
    balance: m.balance - r.cost,
    redeemed: m.redeemed + r.cost
  }));
  onRewardRedeemed && onRewardRedeemed(r, code);
};
```

**Redemption touches `balance` and `redeemed` only.** `xp`, `tierId`, and level are untouched by design — this is the core promise of the two-currency model.

Conversion is fixed at **100 PP = 1 SAR** across the entire catalogue:

| Reward | Cost (PP) | Value (SAR) | Ratio |
|---|---|---|---|
| 5 SAR voucher | 500 | 5 | 100:1 |
| 10 SAR voucher | 1,000 | 10 | 100:1 |
| 50 SAR voucher | 5,000 | 50 | 100:1 |
| 100 SAR voucher | 10,000 | 100 | 100:1 |
| PUBG 50 SAR | 5,000 | 50 | 100:1 |
| Netflix 60 SAR | 6,000 | 60 | 100:1 |
| Spotify 40 SAR | 4,000 | 40 | 100:1 |
| Mystery Drop | 1,500 | ≥15 guaranteed | variable |

Redeem flow: `LoyRedeemConfirm` (`LoyaltyRewards.jsx:101`) → confirm stage shows cost, remaining balance, and reward → `handleConfirm` generates a code, calls `onConfirm(code)`, fires confetti, moves to success stage.

**Entry wall:** cheapest reward is 500 PP = 1,000 SAR of Bronze spend. A deliberate decision — no small-first-reward tier — to keep the catalogue aspirational.

### 3.4 Expiry

`loyalty-data.jsx:102-109`

```js
function pcExpiryInfo(member){
  if (!member.lastPurchase) return { expires: null, daysLeft: Infinity, warn: false };
  const exp = new Date(member.lastPurchase);
  exp.setMonth(exp.getMonth() + 12);
  const daysLeft = Math.ceil((exp - Date.now()) / 86400000);
  return { expires: exp, daysLeft, warn: daysLeft <= 60 && daysLeft > 0 };
}
```

- PP expire **12 months after `lastPurchase`** — a rolling window, not a fixed calendar date.
- Any purchase resets the clock on the **entire balance** (not per-lot FIFO).
- UI warns when `daysLeft ≤ 60` via `.loy-pending-note.warn` in the hero.
- **XP never expires.**

**Note on `setMonth` overflow:** `new Date('2026-01-31').setMonth(+12)` → Jan 31 2027 (fine), but a Feb 29 source date rolls to Mar 1. Acceptable at day granularity; a backend should use a proper date library.

---

## 4. XP System

### 4.1 Formula

`loyalty-data.jsx:13-14`

```js
const PC_XP_RATE   = 1;   // XP per SAR — flat, NEVER multiplied by tier
const PC_EARN_RATE = 0.5; // base PP per SAR — multiplied by tier
```

**XP = round(SAR × 1)**

The flatness is the point. If tiers multiplied XP, high tiers would accelerate through levels while low tiers stalled — progression would feel unfair precisely where retention is most fragile. `pcActiveMult()` (`loyalty-data.jsx:246-250`) carries an explicit comment enforcing this.

### 4.2 XP sources

| Action | XP | Notes |
|---|---|---|
| Purchase | 1 per SAR | Flat, all tiers |
| Daily missions | 50 / 75 / 100 | dm1 / dm2 / dm3 |
| Achievements | 250 – 3,000 | `PC_ACHIEVEMENTS[].xp` |
| Streaks | 100 / 300 / 750 / 2,500 | 1/3/6/12 months |
| Referral | 250 | On friend's first completed order |
| Seasonal quests | 400 – 600 | `PC_QUESTS[].xp` |
| Daily login | 10 | |
| Review | 30 | |
| Profile completion | 200 | One-time |
| Birthday | 250 | Annual |

### 4.3 Award path

`Loyalty.jsx:673-696` — the only runtime XP award path:

```js
const onOrder = (e) => {
  const sar = ((e && e.detail && e.detail.sar) || 0);
  if (!sar) return;                                  // guard: no-op on zero
  setMember(m => {
    const before = pcLevelInfo(m);
    const gain   = pcEarnPreview(sar, m);
    const xp     = pcXp(m) + gain.xp;
    const next   = { ...m, xp, lifetime: xp,         // keep alias in sync
                     balance: m.balance + gain.pp,
                     tierId: pcTierByPoints(xp).id }; // re-derive tier
    const after  = pcLevelInfo(next);
    if (after.globalLevel > before.globalLevel) {
      const tierUp = after.tier.id !== before.tier.id;
      setTimeout(() => window.dispatchEvent(new CustomEvent('pc:level-up', { detail: {
        level: after.globalLevel,
        tierName: tierUp ? (isAR ? after.tier.name_ar : after.tier.name) : null,
        mult: after.tier.mult,
      }})), 400);
    }
    return next;
  });
};
window.addEventListener('pc:order-placed', onOrder);
```

Note the ordering discipline: **snapshot level → compute gain → apply → recompute level → compare.** The 400 ms delay lets the balance animation settle before the celebration fires.

### 4.4 Limits and caps — ⚠️ NONE EXIST

There are **no daily XP caps, no weekly caps, no per-action cooldowns, and no duplicate-award prevention** in the current code. This is the most serious gap for production. See §12.2.

The one protection that does exist is structural (§10.3): missions complete only from a verified `pc:order-placed` event, never from a button click.

---

## 5. Level System

### 5.1 Structure

- **5 tiers × 5 micro-levels = 25 global levels.**
- Levels exist to give a near-term goal between distant tier jumps. A Bronze→Silver gap is 5,000 XP; a level is 1,000 XP.
- **Perks always come from the tier, never the level.** Levels are motivational pacing only.

### 5.2 Algorithm

`loyalty-data.jsx:270-286`

```js
function pcLevelInfo(member){
  const xp      = pcXp(member);
  const tier    = pcTierById(member.tierId);
  const next    = pcNextTier(tier);
  const tierIdx = PC_TIERS.findIndex(t => t.id === tier.id);
  const tierMin = tier.min;
  const tierMax = next ? next.min : tierMin + PC_VIP_LEVEL_SPAN * PC_LEVELS_PER_TIER;
  const step    = (tierMax - tierMin) / PC_LEVELS_PER_TIER;
  const into    = Math.max(0, xp - tierMin);
  const levelInTier = Math.min(PC_LEVELS_PER_TIER, Math.floor(into / step) + 1);
  const levelStart  = tierMin + (levelInTier - 1) * step;
  const levelEnd    = tierMin + levelInTier * step;
  const pct    = Math.min(1, Math.max(0, (xp - levelStart) / (levelEnd - levelStart)));
  const toNext = Math.max(0, Math.ceil(levelEnd - xp));
  const globalLevel = tierIdx * PC_LEVELS_PER_TIER + levelInTier;
  const maxGlobalLevel = PC_TIERS.length * PC_LEVELS_PER_TIER; // 25
  return { xp, tier, next, tierIdx, levelInTier, globalLevel, maxGlobalLevel,
           maxed: globalLevel >= maxGlobalLevel, pct, toNext,
           levelStart, levelEnd, step,
           nextIsTierUp: levelInTier === PC_LEVELS_PER_TIER && !!next };
}
```

**In plain English:**
1. Find the member's tier and its XP band `[min, nextTierMin)`.
2. Divide that band into 5 equal steps.
3. `levelInTier` = how many whole steps the member's XP has passed, +1, clamped to 5.
4. `globalLevel` = `tierIndex × 5 + levelInTier`.
5. `pct` = fractional progress through the current step.
6. `toNext` = XP remaining to the next step, `Math.ceil`'d (never shows "0 XP to go" while still short).

**VIP is uncapped.** With `max: Infinity`, `tierMax` falls back to `min + 30000 × 5` = 300,000, giving VIP levels 21–25 a nominal 30,000 XP span each. Level 25 is terminal; `maxed` is true and the UI shows "Level 25 reached — the top 💎".

### 5.3 Worked example — the demo member

`xp = 49,600`, Gold (`min: 20000`, next `min: 60000`):

```
step        = (60000 − 20000) / 5      = 8,000
into        = 49600 − 20000            = 29,600
levelInTier = floor(29600 / 8000) + 1  = 3 + 1 = 4
levelStart  = 20000 + 3 × 8000         = 44,000
levelEnd    = 20000 + 4 × 8000         = 52,000
pct         = (49600 − 44000) / 8000   = 0.70  → 70%
toNext      = ceil(52000 − 49600)      = 2,400 XP
globalLevel = 2 × 5 + 4                = 14
```

Displayed: **Level 14, Gold, 70%, 2,400 XP to Level 15.** Since `levelInTier` is 4 (not 5), `nextIsTierUp` is `false` — Level 15 is a level-up, and the tier jump comes after it.

### 5.4 Level boundary reference

| Tier | XP band | Step | Levels |
|---|---|---|---|
| Bronze | 0 – 4,999 | 1,000 | 1–5 |
| Silver | 5,000 – 19,999 | 3,000 | 6–10 |
| Gold | 20,000 – 59,999 | 8,000 | 11–15 |
| Platinum | 60,000 – 149,999 | 18,000 | 16–20 |
| VIP | 150,000+ | 30,000 | 21–25 |

Note the steps are **not uniform** — they widen with tier, so higher tiers take longer per level. This is intentional pacing.

### 5.5 Level transitions

```mermaid
sequenceDiagram
    participant U as User
    participant CO as Checkout (Screens.jsx)
    participant BUS as window event bus
    participant LC as LoyaltyCenter
    participant T as LoyLevelUp toast

    U->>CO: Place order
    CO->>BUS: pc:order-placed {sar, brands, cats}
    BUS->>LC: onOrder(e)
    LC->>LC: before = pcLevelInfo(m)
    LC->>LC: gain = pcEarnPreview(sar, m)
    LC->>LC: xp += gain.xp; balance += gain.pp
    LC->>LC: tierId = pcTierByPoints(xp)
    LC->>LC: after = pcLevelInfo(next)
    alt after.globalLevel > before.globalLevel
        LC-->>BUS: pc:level-up (after 400ms)
        BUS->>T: render toast
    end
```

Tier-up additionally triggers, on the order-success screen (`Screens.jsx:992-1004`): `pcConfettiBig()`, a full-screen modal, and a `pc:notify` event that pushes an in-app notification and a mock email confirmation.

---

## 6. Rewards System

### 6.1 Types

| Type | Members | Behaviour |
|---|---|---|
| `voucher` | v5, v10, v50, v100 | Discount code, applied at checkout |
| `gift` | pubg, netflix, spotify | Real gift-card code, shareable |
| `limited` | mystery | Randomised, ≥15 SAR guaranteed value |

### 6.2 Eligibility

Single condition: **`balance >= reward.cost`** (`LoyaltyRewards.jsx:287`). No tier gating, no level gating, no inventory limits in the current code.

The store offers an "affordable only" filter (`LoyaltyRewards.jsx:251`) that narrows the grid to what the member can buy now. Guests see everything, all locked, with a "Start earning" CTA.

### 6.3 Redemption lifecycle

```mermaid
stateDiagram-v2
    [*] --> Browsing
    Browsing --> Confirming: click Redeem (can afford)
    Browsing --> Blocked: cannot afford
    Blocked --> Browsing
    Confirming --> Browsing: Cancel
    Confirming --> Success: Confirm
    Success --> [*]: code issued, PP deducted
```

`LoyRedeemConfirm` shows: reward name, cost deducted, resulting balance (`balance - cost`, `LoyaltyRewards.jsx:124`), and for gifts a redemption-instructions block. On confirm: code generated client-side, `onConfirm(code)` deducts, confetti fires, success stage shows the code.

### 6.4 Mystery Drop

`LoyaltyRewards.jsx:425-433`. Costs 1,500 PP, picks randomly from a drops array, gated by a `localStorage` timestamp (`LS_KEY`) enforcing one claim per period. **Client-side gate only — trivially bypassed by clearing storage.** Must move server-side.

### 6.5 Achievements

Nine achievements, each with independent `xp` and `reward` (PP) values. Claim path (`Loyalty.jsx:701-710`):

```js
const claimAch = (a, e) => {
  if (claimed[a.id] || !a.done) return;        // double-claim guard (in-memory only)
  setClaimed(c => ({ ...c, [a.id]: true }));
  setMember(m => {
    const xp = pcXp(m) + (a.xp || 0);
    return { ...m, balance: m.balance + a.reward, xp, lifetime: xp,
             tierId: pcTierByPoints(xp).id };
  });
  if (e && window.pcConfetti) window.pcConfetti(e.clientX, e.clientY, 90);
  onToast && onToast(t('claimedToast'));
};
```

The `claimed` guard is **React state only** — it does not survive a page reload. In production this must be a unique DB constraint (§13.2).

Achievements are claim-on-demand, not auto-granted: `done` marks eligibility, the user must click.

---

## 7. Tier Logic

### 7.1 Qualification

Purely **lifetime XP** thresholds (§2.2 table). Evaluation is a single pure function:

```js
function pcTierByPoints(xp){
  return PC_TIERS.slice().reverse().find(t => xp >= t.min) || PC_TIERS[0];
}
```

Reverse-scan finds the **highest** tier whose `min` is satisfied. Fallback to Bronze is unreachable in practice (Bronze `min` is 0) but guards against `NaN`/negative XP.

### 7.2 Upgrade

Automatic and immediate. Recomputed on every XP mutation — no batch job, no nightly evaluation, no manual approval.

### 7.3 Downgrade — **DOES NOT EXIST**

Tiers are permanent. Because they key off *lifetime* XP, which only decreases on refund reversal, a member effectively never loses a tier. This is explicitly promised in the FAQ:

> "No — tiers are based on your lifetime XP, so once you reach one it is yours to keep. Breaking a streak does not take it away either."

**Consequence:** tier liability is monotonically increasing and permanent. A finance model must treat awarded tiers as a perpetual obligation. If the business ever needs annual requalification, that is a breaking change to a stated user promise and requires careful migration.

### 7.4 Tier perks

| Tier | Multiplier | Distinctive perks |
|---|---|---|
| Bronze | 1.0× | Rewards store access, birthday bonus |
| Silver | 1.25× | Member-only offers, early sale alerts |
| Gold | 1.5× | Priority support, Gold-only deals, **free monthly mystery drop** |
| Platinum | 1.75× | Early access to drops, dedicated support line |
| VIP | 2.0× | VIP-exclusive drops, 24/7 line, personal account manager |

**Gap:** perks are declarative strings. Only `mult` is enforced in code — priority support, early access, and the free monthly mystery drop have no enforcement logic anywhere. See §12.4.

---

## 8. User Journey

### 8.1 Guest → member → VIP

```mermaid
graph LR
    A[Guest] -->|sign in| B[Bronze L1<br/>0 XP]
    B -->|first order| C[+100 PP welcome<br/>+XP]
    C -->|5,000 XP| D[Silver L6<br/>1.25x]
    D -->|20,000 XP| E[Gold L11<br/>1.5x]
    E -->|60,000 XP| F[Platinum L16<br/>1.75x]
    F -->|150,000 XP| G[VIP L21<br/>2.0x]
    G -->|300,000 XP| H[Level 25 MAX]
```

### 8.2 Guest state

`Loyalty.jsx:656-658` constructs a zeroed clone of `PC_MEMBER`:

```js
{ ...PC_MEMBER, name: 'Guest', balance: 0, xp: 0, lifetime: 0,
  pendingXp: 0, pendingPp: 0, thisMonth: 0, redeemed: 0,
  tierId: pcTierByPoints(0).id, streakMonths: 0, referrals: 0,
  referralEarned: 0, referralXp: 0 }
```

Guests see a **frosted/locked** Loyalty Center: sealed medallion hero, "Level 1 locked", greyed missions and rewards with "سجّل الدخول" CTAs, and a 100-point welcome offer. The History button is hidden entirely (nothing to show). Every locked surface routes to `onSignIn`.

On PDP and checkout, guests see a preview of what they'd earn (`pcGuestEarnPreview`, Bronze rate) with a sign-in hook — the conversion moment.

### 8.3 Step-by-step: first order (100 SAR, new member)

| Step | What happens | Code |
|---|---|---|
| 1 | Views product, sees "+100 XP and +50 points" | `Screens.jsx` PDP preview |
| 2 | Checkout shows dual chips + level projection | `Screens.jsx:551-558` |
| 3 | Places order → `pc:order-placed {sar:100}` | `Screens.jsx:575` |
| 4 | `LoyaltyCenter` awards 100 XP, 50 PP | `Loyalty.jsx:673` |
| 5 | Tier re-derived: 100 XP → still Bronze | `pcTierByPoints(100)` |
| 6 | Level: `floor(100/1000)+1` = **Level 1**, 90% short | `pcLevelInfo` |
| 7 | `LoyDailyMissions` marks dm1 done, dm3 done (100 ≥ 50) | `Loyalty.jsx:265-275` |
| 8 | Success screen: "+100 XP, +50 PP · 900 XP until Level 2" | `Screens.jsx` |
| 9 | Achievement `first` becomes claimable (+250 XP, +100 PP) | `PC_ACHIEVEMENTS` |

### 8.4 Step-by-step: tier-up order

Member at 19,900 XP (Silver L10) places a 200 SAR order:

| Step | Result |
|---|---|
| XP gain | `200 × 1` = 200 → 20,100 XP |
| PP gain | `200 × 0.5 × 1.25` = 125 PP |
| Tier | `pcTierByPoints(20100)` → **Gold** |
| Level | Gold step 8,000; `floor(100/8000)+1` = 1 → global `2×5+1` = **11** |
| Comparison | 11 > 10 → level-up fires; `tierName` set → tier-up variant |
| Effects | `pc:level-up` toast, `pcConfettiBig()`, tier modal, `pc:notify` |
| Forward | Next order earns at 1.5×, not 1.25× |

---

## 9. Events (the actual integration surface)

There is no API. `window` CustomEvents are the entire integration layer.

| Event | Dispatched by | Payload | Consumers |
|---|---|---|---|
| `pc:order-placed` | `Screens.jsx:575` | `{sar, brands[], cats[]}` | `LoyaltyCenter` (award), `LoyDailyMissions` (mission verify) |
| `pc:level-up` | `Loyalty.jsx:685` | `{level, tierName\|null, mult}` | `LoyLevelUp` toast |
| `pc:notify` | `Screens.jsx:1000` | `{type, grad, title_en, title_ar}` | `Chrome.jsx:204` → `PcNotifStore` |

**Two independent listeners on `pc:order-placed`** — `LoyaltyCenter` (awards) and `LoyDailyMissions` (mission completion). They are decoupled and idempotent with respect to each other, but neither dedupes the event itself: a double-dispatch double-awards. See §12.1.

`localStorage` keys in use:

| Key | Written by | Purpose |
|---|---|---|
| `pc-missions-YYYY-MM-DD` | `Loyalty.jsx:258,273` | Daily mission completion; date-keyed = automatic midnight reset |
| `pc-loy-intro-seen` | `Loyalty.jsx:670` | Suppress the 3-step intro after dismissal |
| Mystery drop key | `LoyaltyRewards.jsx:429` | Cooldown timestamp |

---

# PART B — BACKEND DESIGN REQUIRED

> ⚠️ **Everything from here on does not exist in the codebase.** This is my recommended architecture for making the rules in Part A real and safe. Treat Part A as the specification and Part B as the implementation plan.

---

## 10. Business Rules Catalogue

Extracted from Part A; each must be enforced **server-side**.

### 10.1 Hard invariants

| # | Rule | Currently enforced? |
|---|---|---|
| BR-01 | XP is always 1 per eligible SAR, never multiplied | ✅ Code |
| BR-02 | PP = SAR × 0.5 × tierMult, rounded once, half-up | ✅ Code |
| BR-03 | Tier is derived from lifetime XP, never stored authoritatively | ✅ Code |
| BR-04 | Tiers never downgrade | ✅ By construction |
| BR-05 | Redeeming PP never changes XP, level, or tier | ✅ Code |
| BR-06 | XP never expires | ✅ By omission |
| BR-07 | PP expire 12 months after last purchase | ⚠️ Displayed, never enforced |
| BR-08 | Any purchase resets the whole PP expiry clock | ⚠️ Display only |
| BR-09 | 100 PP = 1 SAR, fixed, all rewards | ✅ Data |
| BR-10 | Redemption requires `balance >= cost` | ⚠️ Client only |
| BR-11 | Achievements claim once | ⚠️ Memory only, lost on reload |
| BR-12 | Missions complete only from verified order events | ✅ Architecture |
| BR-13 | Missions reset at local midnight | ✅ Date-keyed storage |
| BR-14 | Streak milestones award once | ❌ Not implemented |
| BR-15 | Referral pays only when friend **completes** an order | ⚠️ Copy only |
| BR-16 | Refunds reverse both XP and PP | ❌ Fixture data only |
| BR-17 | Pending rewards don't count toward level | ⚠️ Fields exist, unused |
| BR-18 | Level 25 is terminal | ✅ Code |
| BR-19 | Breaking a streak never removes XP/level/tier | ✅ By design |
| BR-20 | Points are non-transferable | ⚠️ FAQ only |

### 10.2 Missing rules that production requires

| Rule | Why |
|---|---|
| Minimum order value to earn | Prevent 1-SAR farming of mission credit |
| Daily XP cap | Bound the blast radius of any exploit |
| Per-action cooldowns | Review/login spam |
| Max redemptions per day | Bound fraud loss |
| Idempotency on award | Double-dispatch / retry safety |
| Reward inventory limits | `limited` type implies scarcity, unenforced |
| Negative-balance floor | Refund after redemption can go negative |

### 10.3 The one fraud-prevention pattern worth preserving

`Loyalty.jsx:257` carries this comment:

```js
/* ══ Daily Missions — completed ONLY by real order events, never by button clicks ══ */
```

Missions cannot be self-reported. The "Shop" button navigates; it never marks a mission done. Completion happens exclusively in the `pc:order-placed` handler, which verifies the payload:

```js
const gaming = (d.brands || []).some(b => /playstation|psn|xbox/.test(b))
            || (d.cats || []).some(c => /gaming|games/.test(c));
if (gaming) next.dm2 = true;
if ((d.sar || 0) >= 50) next.dm3 = true;
```

**Keep this pattern in the backend:** rewards derive from transaction facts, never from a client asserting completion.

---

## 11. Recommended Database Schema

```mermaid
erDiagram
    USERS ||--|| LOYALTY_ACCOUNTS : has
    LOYALTY_ACCOUNTS ||--o{ LOYALTY_LEDGER : records
    LOYALTY_ACCOUNTS ||--o{ USER_ACHIEVEMENTS : unlocks
    LOYALTY_ACCOUNTS ||--o{ REDEMPTIONS : makes
    LOYALTY_ACCOUNTS ||--o{ REFERRALS : sends
    ORDERS ||--o{ LOYALTY_LEDGER : generates
    REWARDS ||--o{ REDEMPTIONS : fulfils
    TIERS ||--o{ LOYALTY_ACCOUNTS : classifies
```

### 11.1 `loyalty_accounts`

One row per member. Holds **cached** aggregates; the ledger is truth.

| Column | Type | Notes |
|---|---|---|
| `user_id` | uuid PK FK | |
| `lifetime_xp` | bigint NOT NULL DEFAULT 0 | Cache of `SUM(ledger.xp_delta) WHERE confirmed` |
| `pp_balance` | bigint NOT NULL DEFAULT 0 | Cache; `CHECK (pp_balance >= 0)` |
| `pending_xp` | bigint DEFAULT 0 | Un-confirmed orders |
| `pending_pp` | bigint DEFAULT 0 | |
| `tier_id` | text FK | **Derived cache.** Recompute on every XP write |
| `global_level` | smallint | Derived cache, 1–25 |
| `last_purchase_at` | timestamptz | Drives expiry |
| `pp_expires_at` | timestamptz | `last_purchase_at + 12 months`, generated |
| `streak_months` | smallint DEFAULT 0 | |
| `streak_last_month` | date | For streak continuity check |
| `referral_code` | text UNIQUE | |
| `version` | bigint | **Optimistic lock** |
| `created_at` / `updated_at` | timestamptz | |

Indexes: `(tier_id)`, `(pp_expires_at) WHERE pp_balance > 0` for the expiry job.

### 11.2 `tiers`

Config as data, not code — so thresholds and multipliers change without deploy.

| Column | Type |
|---|---|
| `id` | text PK |
| `min_xp` | bigint NOT NULL UNIQUE |
| `pp_multiplier` | numeric(4,3) NOT NULL |
| `sort_order` | smallint |
| `name_en` / `name_ar` | text |

### 11.3 `loyalty_ledger` — **the most important table**

Append-only, immutable. Every XP and PP movement. Balances are derived from this; the account row is a cache you can always rebuild.

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | |
| `user_id` | uuid FK | |
| `kind` | enum | `order`\|`mission`\|`achievement`\|`streak`\|`referral`\|`quest`\|`reward`\|`refund`\|`expiry`\|`adjustment` |
| `status` | enum | `pending`\|`confirmed`\|`reversed` |
| `xp_delta` | bigint NOT NULL | Signed |
| `pp_delta` | bigint NOT NULL | Signed |
| `order_id` | uuid FK NULL | |
| `source_ref` | text NULL | Achievement id, reward id, etc. |
| `idempotency_key` | text **UNIQUE** | **Critical** — makes awards replay-safe |
| `reverses_id` | uuid FK NULL | Self-ref for refunds |
| `metadata` | jsonb | Rate, multiplier, SAR at time of award — for audit |
| `created_at` | timestamptz | |

Constraints:
- `UNIQUE (idempotency_key)` — the single most valuable line in the schema.
- `UNIQUE (user_id, kind, source_ref) WHERE kind IN ('achievement','streak','quest')` — one-time awards can't repeat.
- Indexes: `(user_id, created_at DESC)` for history, `(order_id)` for refund lookup.

The `status` enum mirrors what the UI already shows (`confirmed`/`pending`/`reversed`/`redeemed`/`expired`) — the frontend is already built for this model.

### 11.4 Other tables

**`user_achievements`** — `(user_id, achievement_id)` composite PK guarantees BR-11 at the database level. Columns: `progress`, `unlocked_at`, `claimed_at`, `ledger_id`.

**`redemptions`** — `id`, `user_id`, `reward_id`, `pp_cost`, `code` (encrypted), `status` (`issued`/`used`/`expired`/`revoked`), `ledger_id`, `issued_at`, `expires_at`.

**`rewards`** — catalogue with `cost_pp`, `value_sar`, `type`, `stock_remaining`, `min_tier_id` (enables tier-gating later), `active_from`/`active_to`.

**`referrals`** — `referrer_id`, `referee_id` (UNIQUE — one referrer per user), `status` (`pending`/`confirmed`/`rejected`), `qualifying_order_id`, `confirmed_at`.

**`daily_missions_progress`** — `(user_id, mission_id, mission_date)` composite PK enforces BR-13 in the database rather than `localStorage`.

---

## 12. Edge Cases

### 12.1 Duplicate award (⚠️ currently unprotected)

**Now:** two `pc:order-placed` dispatches award twice. No dedupe anywhere.
**Fix:** `idempotency_key = 'order:' || order_id || ':award'` with a UNIQUE constraint. Award inside a transaction; catch unique violation and return the existing ledger row.

### 12.2 Concurrent requests / race conditions (⚠️ unprotected)

**Now:** `setMember` uses functional `setState`, so in-page React updates are safe, but two tabs both writing `window.PC_MEMBER` will clobber each other.
**Fix:** `SELECT … FOR UPDATE` on `loyalty_accounts` for the duration of the award, or optimistic locking on `version` with retry. Never read-modify-write without a lock.

### 12.3 Refunds (⚠️ display only)

**Now:** `PC_LOY_HISTORY` contains a `reversed` fixture row, but no refund code path exists.
**Fix:** insert a compensating ledger row with negated deltas and `reverses_id` pointing at the original. Then:
- Recompute tier from the new lifetime XP. **Decision needed:** the FAQ promises tiers never go down. Recommend honouring that — reverse the XP but never demote a tier already granted. Record the discrepancy in `metadata`.
- Balance may go negative. Recommend `CHECK (pp_balance >= 0)` and clamping to zero, absorbing the loss, rather than showing users a negative balance.
- Partial refunds reverse proportionally: `reversedXp = round(originalXp × refundAmount / orderAmount)`.

### 12.4 Unenforced tier perks

Priority support, early access, and Gold's "free monthly mystery drop" exist only as strings. Either implement them (mystery drop needs a monthly grant job; support needs a queue-priority flag on the user) or remove them from `perks` — an unenforced promise is worse than no promise.

### 12.5 Pending → confirmed transition

`pending_xp` / `pending_pp` fields exist and the hero renders them, but nothing ever populates them.
**Fix:** award as `status='pending'` at payment, flip to `confirmed` on fulfilment. Only confirmed rows count toward level and tier. The FAQ already tells users this.

### 12.6 Streak continuity

`streakMonths` is a static number. No logic computes, increments, or breaks a streak.
**Fix:** monthly job — if a member ordered in month M and `streak_last_month = M-1`, increment; if the gap is larger, reset to 1. Award milestone rows at 1/3/6/12 with a one-time uniqueness constraint (BR-14).

### 12.7 Others requiring attention

| Case | Recommended handling |
|---|---|
| Deleted user | Soft-delete account, retain ledger for finance reconciliation |
| Failed payment | Never award; only `order.completed` triggers awards |
| Order edited post-award | Reverse and re-award, never mutate a ledger row |
| Clock skew / timezone | Missions key off the **user's** local date; store timezone on the account |
| `Infinity` VIP max | Guard against JSON serialisation — send `null`, not `Infinity` |
| Currency conversion | `pcToUSD` exists; all loyalty math must run on a canonical SAR amount |

---

## 13. Security Model

### 13.1 Current posture

**Every value is client-mutable.** `window.PC_MEMBER.balance = 999999` in a console grants unlimited points. This is entirely acceptable for a prototype and entirely unacceptable in production. The client must become a **display layer only**.

### 13.2 Required controls

| Control | Implementation |
|---|---|
| Server-side award | Client never sends point amounts. Server computes from the order record |
| Idempotency | Unique key per award; safe replay |
| Atomic transactions | Ledger insert + balance update in one transaction |
| Row locking | `FOR UPDATE` on the account row during award/redeem |
| Balance floor | `CHECK (pp_balance >= 0)` |
| One-time uniqueness | Partial unique index on achievement/streak/quest awards |
| Authorization | A member reads/writes only their own account; admin adjustments are a separate audited role |
| Rate limiting | Redemption endpoint especially — bounds fraud loss |
| Referral self-abuse | Block self-referral, same-payment-instrument, same-device; hold payout until the friend's order clears the refund window |
| Audit trail | Ledger is append-only; revoke `UPDATE`/`DELETE` at the DB role level |
| Code security | Reward codes encrypted at rest, shown once, single-use |

### 13.3 Recommended award transaction

```sql
BEGIN;
  SELECT * FROM loyalty_accounts WHERE user_id = $1 FOR UPDATE;

  INSERT INTO loyalty_ledger
    (user_id, kind, status, xp_delta, pp_delta, order_id, idempotency_key, metadata)
  VALUES ($1, 'order', 'confirmed', $2, $3, $4, $5, $6)
  ON CONFLICT (idempotency_key) DO NOTHING
  RETURNING id;
  -- no row returned ⇒ already awarded ⇒ COMMIT and return existing

  UPDATE loyalty_accounts SET
    lifetime_xp      = lifetime_xp + $2,
    pp_balance       = pp_balance + $3,
    last_purchase_at = now(),
    tier_id          = (SELECT id FROM tiers
                        WHERE min_xp <= lifetime_xp + $2
                        ORDER BY min_xp DESC LIMIT 1),
    version          = version + 1,
    updated_at       = now()
  WHERE user_id = $1;
COMMIT;
```

---

## 14. Recommended API Surface

None of this exists. Minimum viable set:

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/loyalty/me` | Account: XP, PP, tier, level, progress, expiry |
| `GET` | `/api/loyalty/history?filter=&cursor=` | Paginated ledger. Filters mirror the built UI: `all\|xp\|pp\|reward\|pending` |
| `GET` | `/api/loyalty/rewards` | Catalogue + per-reward affordability |
| `POST` | `/api/loyalty/redeem` | `{rewardId, idempotencyKey}` → code. Server re-checks balance |
| `GET` | `/api/loyalty/achievements` | Progress + claimable flags |
| `POST` | `/api/loyalty/achievements/:id/claim` | Idempotent claim |
| `GET` | `/api/loyalty/missions` | Today's missions + completion |
| `GET` | `/api/loyalty/quests` | Active seasonal quests |
| `POST` | `/api/loyalty/referral/claim` | `{code}` at signup |
| `GET` | `/api/loyalty/preview?sar=` | Earn preview for PDP/checkout |
| `POST` | `/internal/loyalty/award` | Service-to-service, called by order fulfilment |
| `POST` | `/internal/loyalty/reverse` | Called by refund processing |

**Every mutating endpoint takes an `Idempotency-Key` header.** Every response returns the full recomputed account so the client never does loyalty arithmetic.

---

## 15. Recommended Jobs

| Job | Cadence | Purpose |
|---|---|---|
| PP expiry sweep | Daily 03:00 | Zero balances past `pp_expires_at`; write `kind='expiry'` ledger rows |
| Expiry warning | Daily | Notify at 60/30/7 days remaining (UI already renders the warning state) |
| Streak evaluation | Monthly, 1st | Increment or reset streaks; award milestones |
| Quest rotation | Season boundary | Close expired quests, activate the next set |
| Birthday grant | Daily | 500 PP + 250 XP on birthday |
| Gold+ monthly mystery drop | Monthly | Fulfils the currently unenforced Gold perk |
| Balance reconciliation | Nightly | Assert `account.pp_balance == SUM(ledger.pp_delta)`; alert on drift |
| Tier consistency check | Nightly | Assert cached `tier_id` matches derivation from `lifetime_xp` |

---

## 16. Improvement Recommendations

Ordered by severity. **All are recommendations, not descriptions of existing code.**

### P0 — blocking for production

1. **Move all awarding server-side.** Nothing else matters until the client stops being authoritative.
2. **Build the ledger.** Append-only, idempotency-keyed. Balances become derived and always reconcilable.
3. **Add idempotency keys everywhere.** Cheapest possible insurance against the double-award class of bug.
4. **Persist achievement claims.** Currently a page reload re-enables every claim.
5. **Implement refund reversal.** The UI already shows a `reversed` state that nothing can produce.

### P1 — high

6. **Enforce PP expiry.** Currently displayed but never applied — a real liability discrepancy on the balance sheet.
7. **Add daily XP/PP caps.** Bound the damage of any future exploit.
8. **Implement pending → confirmed.** Fields and UI exist; only the logic is missing.
9. **Implement streak computation.** Currently a hardcoded number.
10. **Move mystery-drop cooldown off `localStorage`.**

### P2 — medium

11. **Retire the `lifetime` alias.** Sweep remaining readers, then delete — dual-write invites drift.
12. **Move tiers/rewards into config tables.** Economy tuning shouldn't require a deploy.
13. **Add tests.** Priority: `pcLevelInfo` boundaries (exact threshold XP, VIP uncapped, level 25 terminal), rounding at `.5`, tier derivation.
14. **Enforce or remove unenforced perks** (§12.4).
15. **Replace the `window.PC_MEMBER` singleton** with a React context or store, ready to be swapped for server state.

### P3 — polish

16. Virtualise the history list once it grows past a few hundred rows.
17. Cache tier config in memory with a TTL rather than reading per request.
18. Add analytics events on level-up, tier-up, and redemption for funnel measurement.
19. Consider tier-gated rewards — `min_tier_id` is already in the proposed schema.

### Potential bugs spotted in current code

| Location | Issue |
|---|---|
| `loyalty-data.jsx:104-106` | `setMonth(+12)` overflows on Feb 29 → Mar 1 |
| `loyalty-data.jsx:270+` | `pcLevelInfo` trusts `member.tierId`; if it's stale relative to `xp`, level is wrong. Always re-derive tier before calling |
| `Loyalty.jsx:702` | `claimed` guard is memory-only — reload re-enables claims |
| `Loyalty.jsx:677` | No dedupe on `pc:order-placed` |
| `LoyaltyRewards.jsx:124` | `remaining` can display negative if balance changed between render and confirm |
| `loyalty-data.jsx:66` | `max: Infinity` will serialise to `null`/error over JSON |

---

## 17. Explicitly Unknown / Needs Input

Stated rather than assumed, as instructed:

1. **Is "eligible SAR" gross or net?** Does it include VAT, shipping, or discounted amounts? The code uses `finalTotal` (post-discount) at `Screens.jsx:576` — confirm this is intended.
2. **Refund vs. tier promise.** Does a refund that drops lifetime XP below a threshold demote the member? The FAQ says tiers are permanent. Needs an explicit product ruling.
3. **Mystery Drop distribution.** "≥15 SAR guaranteed" — what are the actual odds and the expected value? Not defined anywhere.
4. **Quest rotation cadence.** `ends: '2026-09-30'` is hardcoded. Quarterly? Monthly? Who authors new quests?
5. **Referral qualification window.** How long after signup must the friend order? Is there a minimum order value?
6. **Reward code lifetime.** Do issued vouchers expire? Nothing specifies.
7. **Currency.** Are non-SAR orders converted at order time or award time? `pcToUSD` exists but the loyalty path assumes SAR.
8. **Admin adjustments.** Support will need to grant or revoke points. No interface, permission model, or audit design exists.
9. **Welcome bonus.** The 100-point welcome offer is shown to guests but has no award path.
10. **Are the seasonal quests' `cur` values meant to be per-member?** They're currently module-level constants shared by everyone.
