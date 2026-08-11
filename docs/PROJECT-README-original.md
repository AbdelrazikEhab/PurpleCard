# Purple Cards — Web Store UI Kit

A high-fidelity, interactive recreation of the Purple Cards storefront, built from the brand foundations (logo, mascot, palette, type) in this design system.

> ⚠️ No production code or Figma was provided for Purple Cards. This kit is an **original, on-brand construction** — a proposed storefront consistent with the brand, not a pixel copy of an existing live site. Refine layouts against the real product when available.

## Run it
Open `index.html`. It's a single-page React app (UMD + in-browser Babel) with a working click-through:
- **Browse** categories + best-sellers, filter by chips.
- **Open a product** → amount selector, quantity, live total.
- **Add to cart** → toast + cart drawer with qty controls and totals.
- **Checkout** → order-delivered success with a copyable redeem code.
- **Sign in** modal (email / guest).

## Files
| File | Purpose |
|---|---|
| `index.html` | App shell + state machine wiring all components |
| `kit.css` | All component styles (tokens come from `../../colors_and_type.css`) |
| `data.jsx` | Catalog data — categories & products |
| `Chrome.jsx` | `Header`, `NavBar`, `Footer`, `Icon`, `Toast` |
| `Catalog.jsx` | `Hero`, `Categories`, `ProductCard`, `ProductGrid`, `StockTag` |
| `Panels.jsx` | `ProductModal`, `CartDrawer`, `SuccessModal`, `SignInModal` |

## Components & conventions
- **Icons:** [Lucide](https://lucide.dev) via CDN (2px stroke) — clean line icons that suit the friendly-modern brand. `<Icon name="…"/>` wraps it.
- **Mascot:** used in the hero (jumping), empty cart (sitting) and success (dancing). Poses live in `../../assets/`.
- **Category color-coding:** each brand (PUBG=gold, PSN=blue, Razer=mint, etc.) gets its own tinted artwork tile; the house purple gradient is reserved for Game Coins + brand moments.
- **Buttons** are pill-shaped; primary carries the `--shadow-brand` glow; hover lifts, active scales to .97.
- **Overlays** use a deep-violet frosted scrim; drawer slides in from the (LTR) right; modals pop with a scale-in.

## Not included (would need the real product)
Account dashboard, order history, payment-provider screens, full search results, localized RTL Arabic layout (foundations support it; not built out here).
