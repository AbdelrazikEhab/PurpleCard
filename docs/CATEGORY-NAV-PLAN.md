# Fast category navigation — build plan

Decision: hybrid tree + filter model. Catalog will be Daleel-scale (~3000 products,
broad verticals), with a curated top 10–15 best-selling brands per category.

## Data
- `PC_CATEGORIES` and `PC_BRANDS` already exist in `data.jsx`.
- `PC_CAT_BRANDS` already exists — CHECK IT FIRST, it may already be the
  category→brands mapping needed. If so, only add a `top: true` flag or a
  `topBrands: [...]` ordered array per category (10–15 ids) for curation.

## Mobile — Categories screen (bottom-nav tab 2)
Filter model, NOT drill-down (avoids Daleel's two transitions per category switch):
- Sticky horizontal category chip row at top (scrolls horizontally, active chip
  highlighted, `PC_CATEGORIES` order).
- Below it: brand logo tile grid (3-up) of that category's top 10–15, swapping
  instantly on chip tap. No screen transition, no back button.
- Footer of grid: "شوف الكل ←" / "View all" → full listing for the long tail.
- Reuse `LogoOrLetter` for brand tiles; 44px+ targets.

## Desktop — "جميع الأقسام" mega-menu
- New trigger as first item in `pc-nav` (Chrome.jsx ~line 478).
- Two-panel flyout below header: left = category list (icon + label),
  right = brand logo GRID (not a text list — logos scan faster) + "view all".
- Switches on hover with a small intent delay; opens with the FIRST category
  already selected so the panel is never blank (Daleel's panel renders empty
  until hover, which reads as broken).
- Close on outside click / Esc. z-index must clear the sticky header (header
  is 210; cart drawer/scrim are 350/360 — keep the flyout between, ~250).

## Keep as-is / complementary
- Homepage `pc-cats` icon rail stays — good visual entry point on home.
- Search stays the primary path for the long tail (most of 3000 products).
- Later wins, not in this pass: recently-bought/reorder shortcut, ⌘K palette.

## Notes
- Both surfaces read ONE data source; no duplicated category lists.
- RTL: mirror chip row and panel sides; app bar row is forced `direction: ltr`
  in `mobile-chrome.css`, do not copy that pattern here.
- Remember to bump `?v=` query strings in `index.html` for edited files.
