# Purelane — Shopify theme (Troopod assignment)

Converts the provided prototype (`purelane-homepage.html`) into production,
merchant-editable Shopify Online Store 2.0 sections on a Dawn-based theme.

## Status — all five required sections built
- ✅ **Shared foundation** — design-system CSS, behaviour JS, cinematic background, icon set, layout
- ✅ **Header + progress rail** — editable menu & rail dots
- ✅ **Announcement ticker** — editable message blocks
- ✅ **Hero** — badges + rotating product stage, fully block-driven
- ✅ **Reviews** (`#reviews`) — aggregate header + seamless review marquee
- ✅ **Combos** (`#combos`) — scroll-snap rail, editable product stacks
- ✅ **Bundles** (`#bundles`) — 3 pricing tiers with editable product rows + features
- ✅ **Product grid** (`#shop`) — 8 cards, shared art or labelled bottle illustrations

Remaining: supporting sections (ingredients, how-it-works, proof, footer) + a QA
pass on a real dev store. See `SPEC.md` for the full decomposition.

## Structure
```
theme/
├── layout/theme.liquid          # loads fonts, base CSS, scenes, JS
├── sections/
│   ├── purelane-header.liquid    # nav pill + progress rail
│   ├── purelane-ticker.liquid    # scrolling announcements
│   └── purelane-hero.liquid      # hero + product stage
├── snippets/
│   ├── scenes.liquid             # fixed water background (decorative)
│   └── purelane-icon.liquid      # inline icon set
├── assets/
│   ├── purelane-base.css         # full design system (verbatim from prototype)
│   └── purelane.js               # scroll/scene/rotator behaviours
├── config/  templates/  locales/  blocks/
```

## Preview locally (no store needed)
A LiquidJS harness renders the sections with their preset data so you can eyeball
parity against the prototype:
```
cd <scratchpad>   # see render.mjs
node render.mjs   # writes ../preview.html
open preview.html # compare with purelane-homepage.html
```

## Run on a real dev store (recommended)
```
npm i -g @shopify/cli @shopify/theme
cd theme
shopify theme dev --store <your-dev-store>.myshopify.com
```
Then open the theme editor to see every section's settings/blocks (no code needed
to change copy, prices, or product art).

## Design decisions
- **One CSS + one JS**, both extracted verbatim from the prototype, so visual output is byte-identical and there's a single source of truth.
- **Presets reproduce the prototype exactly** — a fresh install renders the original page; merchants edit from there.
- **Product art** ships as inline SVG (CSS custom properties). Exposed via labelled `select` settings; real installs can swap to product/image bindings.
- **Accessibility & performance** — semantic landmarks, preserved `aria-label`s, full `prefers-reduced-motion` support, preconnected fonts, no extra image requests.
