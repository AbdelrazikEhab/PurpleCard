# Purple Cards — how the storefront is built

## Runtime

There is no build step and no bundler. `source/index.html` is the whole application shell:

1. Stylesheets load in this exact order (cascade depends on it):
   `colors_and_type.css` → `kit.css` → `tier-journey.css` → `tier-village.css` → `tier-realm.css` → `tier-realm2.css` → `responsive.css` → `mobile-chrome.css`
2. React 18.3.1 UMD, ReactDOM 18.3.1 UMD and Babel Standalone 7.29.0 load from unpkg with pinned SRI hashes, followed by Lucide (UMD) for icons.
3. Every component file is a `<script type="text/babel">` transpiled in the browser. **Babel scripts do not share scope** — each file publishes its exports with `Object.assign(window, { … })` at the end, and later files read them off `window`. The load order in `index.html` is therefore load-bearing:

   `i18n.js → currency.js → logos.js → data.js → loyalty-data.js → profile-data.js → confetti.js → pc-MegaMenu.js → pc-Chrome.js → pc-Carousel.js → pc-Catalog.js → pc-CategoriesPage.js → pc-Panels.js → pc-Screens.js → pc-LoyaltyRewards.js → pc-TierJourney.js → pc-TierVillage.js → pc-TierRealm.js → pc-TierRealm2.js → pc-Loyalty.js → pc-Profile.js → mobile-nav.js → mobile-chrome.js → pc-ChatWidget.js → tweaks-panel.js`

4. The final inline `<script type="text/babel">` declares `App` and calls
   `ReactDOM.createRoot(document.getElementById('root')).render(<App/>)`.

To run the archive: serve the `source/` folder over any static HTTP server and open `index.html`. No install, no npm.

## State and routing

`App` is the single source of truth. It holds a `screen` string and renders one screen branch plus always-mounted overlays — see `docs/pages.json` and `docs/interactions-and-states.json` for the full state table, every handler, and every overlay condition.

Three React contexts wrap the tree, outermost first:

- `ThemeContext` (`source/i18n.js`) — `{ dark, toggleDark }`
- `CurrencyContext` (`source/currency.js`) — `{ currency, setCurrency, rate: PC_RATE }`
- `LangContext` (`source/i18n.js`) — `{ lang, setLang, t }`

## Styling

Plain CSS with custom properties, no preprocessor and no utility framework.

- `colors_and_type.css` — brand foundations: colour ramps, gradients, type families, fluid type scale, radii, shadows.
- `kit.css` — the component layer (~300 KB after asset extraction). Class names are prefixed by subsystem: `pc-` storefront chrome and catalogue, `cb-` category browse, `loy-` loyalty centre, `prof-` profile, `tr-`/`tv-`/`r2-` tier visualisations, `mob-` mobile chrome. The complete class list is in `docs/css-class-inventory.json`.
- `responsive.css`, `mobile-chrome.css` — breakpoint layer; every `@media` query in the project is indexed in `docs/responsive-breakpoints.json`.
- Dark mode is attribute-driven: `data-theme="dark"` on `<html>` and on `.pc-app`. All 274 override rules are listed in `docs/theming-dark-mode.json`.

## Data

Content is static JavaScript, not a CMS:

- `source/data.js` — catalogue: products, brands, categories, regional variants (iTunes store regions), coin pricing tiers, Yalla Ludo currencies. Every record is bilingual (`name`/`name_ar` style pairs).
- `source/loyalty-data.js` — tiers, missions, quests, rewards, achievements, earn rules.
- `source/profile-data.js` — member record, order history, redeemed-reward history.
- `source/logos.js` — brand logo registry (inline SVG strings + file references).

Prices are authored in a USD base and multiplied by 3.75 for the SAR (﷼) display; helpers `_sar()`, `pcCoinPrice()` and `pcToUSD()` implement it.

## Assets

All original assets are included at their original quality. Images that were embedded in the source as base64 data URIs were decoded byte-for-byte into `source/media/` and the referencing files were rewritten to point at the extracted file — nothing was resized, re-encoded or regenerated. `docs/asset-map.json` maps every file to the source files that reference it.

## The Liquid theme layer

`layout/`, `sections/`, `snippets/`, `templates/`, `config/` and `locales/` mirror the same storefront in the Shopify-style theme structure of the reference archive, so a theme-aware system can consume it directly. `docs/theme-layer-mapping.json` maps each Liquid section to the React component that is the authoritative implementation. Where the two ever disagree, `source/` is the truth.
