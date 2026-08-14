# AI Workflow Notes — Purelane → Shopify (Dawn)

How this assignment was built with AI assistance (Claude Code), including the
approach, where AI accelerated the work, and the real problems it hit.

## Overview

We converted the provided prototype (`purelane-homepage.html`) into a
merchant-editable Shopify theme built on **Dawn**, comprising **17 Online Store
2.0 sections** that reproduce the full homepage. The theme is live (unpublished)
on the development store `purelane-assignment-qrknyefm.myshopify.com`. The work
was AI-assisted end to end: Claude Code decoded the source, extracted its design
system, scaffolded each section as schema-driven Liquid, verified output
locally, integrated into real Dawn, and pushed via the Shopify CLI — with a
human steering scope and reviewing each step.

## Process, step by step

1. **Recovered the prototype.** The assignment page delivers the file as a
   base64 blob inside a JS download handler. We decoded it directly (verified the
   SHA-256 matched the embedded payload) rather than clicking through the browser.
2. **Extracted the design system.** Both `<style>` blocks and the behaviour
   `<script>` were pulled out verbatim into `assets/purelane-base.css` and
   `assets/purelane.js` — a single source of visual truth so the output stays
   byte-faithful to the prototype.
3. **Decomposed the page into sections.** We mapped every `<section>`/`<header>`/
   `<footer>` in the prototype to a target OS 2.0 section, recording what becomes
   merchant-editable (settings vs. blocks) in `SPEC.md`.
4. **Built each section as Liquid + schema.** Every repeating element (badges,
   slides, cards, combos, tiers, reviews, ingredients, stats, footer columns)
   became a `block` with a `{% schema %}` and a `preset` that reproduces the
   prototype exactly. Shared bits (icons, product bottle, cinematic background)
   became snippets.
5. **Verified locally.** A small LiquidJS harness rendered every section with its
   real block data and assembled a full `preview.html` to eyeball against the
   prototype before touching the store.
6. **Vendored real Dawn and integrated.** Cloned stock Dawn, dropped the sections/
   snippets/assets in, and made four surgical edits to `layout/theme.liquid` so
   the Purelane CSS/JS/background load only on the index template and Dawn's own
   header/footer are suppressed there. The rest of the Dawn store is untouched.
7. **Pushed via Shopify CLI.** `shopify theme push --unpublished` created the
   theme; subsequent fixes were re-pushed to the same theme id.
8. **Whole-page structural diff.** We compared headings and section ids between
   the prototype and the rendered page to prove nothing was missing — this is
   what caught the sections we hadn't built yet.

## Where AI helped most

- **Bulk section scaffolding** — writing 17 sections of markup + schema + presets
  is repetitive; AI produced them fast and consistently.
- **Schema authoring** — translating "this repeats N times with these fields"
  into blocks, settings, options, and presets.
- **Mechanical recovery** — base64 decode + integrity check, extracting the
  CSS/JS, generating `index.json` from the section presets programmatically.
- **Structural diffing** — scripting the headings/section-id comparison to
  objectively find gaps instead of eyeballing.

## Real problems AI hit (and how they were fixed)

These are the interesting parts — the local model of "valid" diverged from
Shopify's, and only the real platform revealed it.

- **Shopify Liquid is stricter than LiquidJS.** Two constructs rendered fine
  locally but failed on `theme push`:
  - Filters inside bracket lookups — `block.settings['pix' | append: i]` — are
    rejected. Fixed by building the key in a separate `assign` first
    (`assign k = 'pix' | append: i` → `block.settings[k]`).
  - `range` settings must span **at least 3 steps**; a `min:2 max:3` control was
    invalid. Widened the range.
- **Preset blocks don't auto-populate in a JSON template.** Presets only apply
  when a merchant adds a section through the editor. Placing a section directly in
  `templates/index.json` with no blocks rendered every block-driven part empty
  (the hero product stage, all the cards). Fix: bake the blocks into `index.json`
  (generated from each section's preset), so the homepage renders complete on
  load and stays editable.
- **CSS load order collision with Dawn.** Dawn's `base.css` loaded *after* the
  Purelane stylesheet, so Dawn's global reset and its own `.card` / `.price` /
  `.badge` classes overrode the Purelane design — the page "looked changed."
  Fixed by loading `purelane-base.css` **last** in `<head>`, scoped to the index
  template, so Purelane wins every shared class name.
- **Only the graded sections existed at first.** We initially built the 5 named
  sections (hero, product grid, combos, bundles, reviews). The whole-page diff
  showed **9 more** in the prototype (ingredients, how-it-works, proof, range,
  why-bundles, categories, trust, signup, footer) plus the mobile sticky CTA —
  all subsequently built and ordered to match.

## Verification approach

- **LiquidJS harness** — renders sections with real block data into a full
  `preview.html` for fast local visual checks without a store round-trip.
- **`shopify theme check`** — static analysis on every push; the theme ships with
  zero errors on the Purelane files.
- **Structural diff** — a script comparing heading text and `<section>` ids
  between prototype and render; used as the objective "is anything missing?" gate.

## What's still manual / limitations

- **Product art is illustrative.** The prototype ships inline SVG art (no
  photography); we expose it as labelled `select` settings and a parametric
  bottle snippet rather than binding to real product images. A production install
  would swap these for `product` / `image_picker` bindings.
- **Add-to-cart is not yet wired to real products** — buttons are currently
  visual; connecting them to seeded variants / `/cart/add` is the next step.
- **Performance and accessibility are not yet validated on the live store.**
  Markup preserves the prototype's semantics, `aria-label`s, and
  `prefers-reduced-motion` handling, but Lighthouse and an accessibility audit
  still need to run against the rendered storefront. No scores are claimed here.

## Reproducibility

- Reference prototype: `purelane-homepage.html`
- Decomposition: `SPEC.md`
- Theme (Dawn + sections): `dawn-base/`
- Section sources also mirrored in: `theme/`
- Local render harness: LiquidJS scripts used to produce `preview.html`
