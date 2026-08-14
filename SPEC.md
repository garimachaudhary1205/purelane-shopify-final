# Purelane → Shopify: Section Decomposition Spec

Source of truth: `purelane-homepage.html` (the prototype provided in the assignment).
Target: Shopify Online Store 2.0 sections on a Dawn-based theme, in `theme/`.

The prototype is a single self-contained file. This spec breaks it into the
**5 required editable sections** plus the shared chrome they depend on, and
records what becomes merchant-editable (schema settings / blocks) vs. what stays
as fixed design chrome.

---

## Shared foundation (built once, reused everywhere)

| Piece | File | Notes |
|---|---|---|
| Design system CSS | `assets/purelane-base.css` | Verbatim extract of both `<style>` blocks (V1 structure + V2 light brand palette). Single source of visual truth. |
| Behaviour JS | `assets/purelane.js` | Verbatim extract: scroll reveal, scene crossfade, rail sync, parallax, hero stage rotator, "why it works" rotator. Reduced-motion aware. |
| Cinematic background | `snippets/scenes.liquid` | Fixed water/bubbles/vignette. Decorative (`aria-hidden`), rendered once in `layout/theme.liquid`. Not merchant content. |
| Icon set | `snippets/purelane-icon.liquid` | `{% render 'purelane-icon', name: '…' %}` — leaf / shield / nochem / arrow / check. |
| Layout | `layout/theme.liquid` | Loads fonts + base CSS, renders scenes, `content_for_layout`, JS. |

**Data-scene depth:** every section carries `data-scene="1..4"`. The JS crossfades
the background gradient as that section scrolls into the viewport midpoint. Exposed
as a merchant "Scene depth" range on each section.

---

## The five sections

### 1. Hero  ✅ built (`sections/purelane-hero.liquid`)
Full-viewport hero: promise badge rail, headline (3 lines, accentable), lede,
two CTAs, mobile badge strip, and an auto-rotating product stage (1→2→3 products)
with a glass price tag per slide.

- **Settings:** 3 headline lines + accent toggle, lede, primary/secondary CTA label+link, scene depth.
- **Blocks:** `badge` (icon, label, mobile label) ×3; `slide` (product count 1–3, up to 3 art selects + alt text, price label/price/compare-at/discount pill) ×N.
- **Chrome:** background (shared), parallax + stage rotation (JS).

### 2. Product grid / shelf  — `#shop`  (source lines ~1248–1400)
4-up responsive card grid. Each card: product art in a rounded shot, "bestseller"
pill, title, rating, price + compare-at + save%, add-to-cart button.
- **Settings:** heading, intro.
- **Blocks:** `product` (art select OR Shopify product reference, pill text, title, rating, price, compare-at, save badge, button label/link).
- **Editable target:** should bind to real Shopify products/variants where possible; falls back to manual fields for the prototype art.

### 3. Best-selling combos  — `#combos`  (source lines ~1181–1195 + `.comborail`)
Horizontal scroll-snap rail of combo cards. Each combo: saving pill, optional
"bestseller" flag, product stack (2–4 items with `+` separators), title, item
count, inclusions, price row, fine print, CTA. Swipe cue + rail note.
- **Settings:** heading, intro, rail note, swipe cue text.
- **Blocks:** `combo` (highlight toggle, save text, flag, up to 4 stack items [art + label], title, count, inclusions, price/compare-at/save, fine print, button).

### 4. Bundles / tiers  — `#bundles`  (source lines ~1196–1247)
3-up pricing tiers (2 / 3 / 5 packs), one flagged "best value". Each tier: tag,
quantity + unit, price + compare-at, product image row, feature list, CTA.
Preceded by "why bundles beat single" (`#whybundles`, 4 benefit icons) and
followed by bundle categories (`#categories`, 4 cards) — grouped in this section family.
- **Settings:** heading, intro.
- **Blocks:** `tier` (best toggle, tag, qty, unit, price, compare-at, tier art row, feature list, button); optional `benefit` and `category` blocks for the companion rows.

### 5. Reviews  — `#reviews` (marquee) + `#voices` (grid)  (source lines ~1000–1013, 1478–1518)
Two treatments share this section family: an auto-scrolling review marquee
(pause on hover/focus) below the hero, and a 4-up "voices" grid deeper down,
plus aggregate rating header and a trust bar.
- **Settings:** heading, aggregate rating value + count, star display.
- **Blocks:** `review` (stars, title, body, author, verified toggle).

---

## Also present (supporting sections, not in the required five)

| Section | Anchor | Source | Plan |
|---|---|---|---|
| Header / nav pill + progress rail | — | 902–940 | ✅ `sections/purelane-header.liquid` (menu + rail dots editable) |
| Announcement ticker | — | 887–899 | ✅ `sections/purelane-ticker.liquid` (message blocks) |
| Ingredients | `#ingredients` | 1014–1105 | 5-up ingredient grid |
| How it works / pillars | `#how` | 1106–1137 | 3 pillar cards |
| Proof + rotator | `#proof` | 1138–1180 | stats + "why it works" rotator |
| Product range strip | `#range` | 1436–1453 | horizontal art strip |
| Signup + footer | — | 1440–1566 | newsletter + footer columns |
| Mobile sticky CTA | — | `.sticky` | price + add-to-cart bar |

---

## Editability principles (per assignment evaluation criteria)

1. **No hardcoded copy, prices, or images** — all text/price/art flow from schema settings or blocks; presets reproduce the prototype exactly so a fresh install looks identical.
2. **Blocks for repeaters** — badges, slides, cards, combos, tiers, reviews are all `block`-driven so merchants add/remove/reorder.
3. **Product art** — prototype ships CSS/SVG art (no photography). Exposed as a labelled `select`; real installs can swap to `product`/`image_picker` bindings.
4. **Accessibility** — semantic landmarks, `aria-label`s preserved, `prefers-reduced-motion` fully handled in JS + CSS.
5. **Performance** — one shared CSS + one deferred JS; SVG art inlined as CSS vars (no extra requests); fonts preconnected.

## Build order
Hero ✅ → Product grid → Combos → Bundles → Reviews → supporting sections → polish pass (Lighthouse + a11y + responsive QA).
