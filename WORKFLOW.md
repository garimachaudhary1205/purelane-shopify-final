# AI Workflow Notes: Purelane to Shopify (Dawn)

Notes on how this build was done: what I designed and coded directly, what I
delegated to Claude Code, where the agent's output was wrong, and what I'd
systematise for future runs.

## Overview

I converted the provided prototype (`purelane-homepage.html`) into a
merchant-editable Shopify theme built on **Dawn**, comprising **17 Online Store
2.0 sections** that reproduce the full homepage. The theme is live (unpublished)
on the development store `purelane-assignment-qrknyefm.myshopify.com`.

I did the design work and wrote/edited the production code myself. Claude Code
handled the volume work I delegated, including repetitive scaffolding,
mechanical extraction, and generating structured output from specs I gave it.
I reviewed every section's Liquid and schema, multiple times each, before any
push.

## Process, step by step

1. **Recovered the prototype.** The assignment page delivers the file as a
   base64 blob inside a JS download handler. I decoded it directly and
   verified the SHA-256 against the embedded payload, rather than relying on
   the browser download.
2. **Extracted the design system.** I pulled both `<style>` blocks and the
   behaviour `<script>` out verbatim into `assets/purelane-base.css` and
   `assets/purelane.js`, so the output would stay byte-faithful to the
   prototype as a single source of visual truth.
3. **Decomposed the page myself.** I mapped every `<section>`/`<header>`/
   `<footer>` in the prototype to a target OS 2.0 section by hand, deciding
   what should be merchant-editable (settings vs. blocks) and recording that
   in `SPEC.md` before any code was written.
4. **Delegated section scaffolding, then reviewed and corrected it.** Once the
   spec was fixed, I had Claude Code generate the first-draft Liquid + schema
   for each repeating element (badges, slides, cards, combos, tiers, reviews,
   ingredients, stats, footer columns) as blocks with presets matching the
   prototype. I reviewed and edited every section against the spec; this is
   where the three Liquid-specific bugs below were caught and fixed.
5. **Verified locally.** I had a small LiquidJS harness render every section
   with its real block data into a full `preview.html`, and checked it
   against the prototype myself before touching the store.
6. **Vendored real Dawn and integrated it myself.** I cloned stock Dawn,
   dropped in the sections/snippets/assets, and made four surgical edits to
   `layout/theme.liquid` so the Purelane CSS/JS/background load only on the
   index template and Dawn's own header/footer are suppressed there. The rest
   of the Dawn store is untouched.
7. **Pushed via Shopify CLI.** `shopify theme push --unpublished` created the
   theme; I re-pushed fixes to the same theme id as I caught issues.
8. **Ran a whole-page structural diff.** I wrote a script comparing headings
   and section ids between the prototype and the rendered page to prove
   nothing was missing; this is what caught the sections I hadn't built yet.

## What I delegated to AI

- **Bulk section scaffolding**: first-draft markup, schema, and presets for
  17 sections. Repetitive and mechanical once the spec is fixed, and a good
  fit for an agent, but every draft went through my review before it counted
  as done.
- **Schema authoring from a spec I wrote**: turning "this repeats N times
  with these fields" (my decomposition from step 3) into blocks, settings,
  options, and presets.
- **Mechanical recovery**: base64 decode plus integrity check, CSS/JS
  extraction, generating `index.json` from section presets programmatically.
- **Structural diff scripting**: I designed the check (compare headings/ids
  between prototype and render); the agent wrote the comparison script.

## Where it failed me, and how I caught it

These are the cases where the agent's first draft was wrong in ways that only
showed up against the real platform, not against the local LiquidJS harness.
I diagnosed each of these myself from the `theme check` / `theme push` output
and told the agent how to fix them; the harness alone wouldn't have caught
any of these three.

- **Shopify Liquid is stricter than LiquidJS.** Two constructs rendered fine
  locally but failed on `theme push`:
  - Filters inside bracket lookups, such as
    `block.settings['pix' | append: i]`, are rejected by Shopify's Liquid
    engine. I traced this to LiquidJS being a looser implementation than
    production Shopify Liquid, and had it fixed by building the key in a
    separate `assign` first (`assign k = 'pix' | append: i`, then
    `block.settings[k]`).
  - `range` settings must span **at least 3 steps**; a `min:2 max:3` control
    was invalid on the real platform. I widened the range.
- **Preset blocks don't auto-populate in a JSON template.** Presets only
  apply when a merchant adds a section through the theme editor UI; they're
  not automatically pulled in when a section is placed directly in
  `templates/index.json`. The first draft placed sections with no blocks,
  which rendered every block-driven part empty (hero product stage, all the
  cards). I caught this by comparing the rendered store against the local
  preview and traced it to how Shopify resolves presets vs. static templates.
  Fix: bake the blocks into `index.json` (generated from each section's
  preset), so the homepage renders complete on load and stays editable.
- **CSS load order collision with Dawn.** Dawn's `base.css` was loading
  *after* the Purelane stylesheet, so Dawn's global reset and its own
  `.card` / `.price` / `.badge` classes were overriding the Purelane design;
  the page "looked changed" even though the markup was correct. I diagnosed
  this as a specificity/load-order issue by inspecting computed styles on the
  live store, not something visible in the local harness. Fixed by loading
  `purelane-base.css` **last** in `<head>`, scoped to the index template, so
  Purelane wins every shared class name.
- **Only the graded sections existed at first.** I initially scoped the build
  to the 5 named sections (hero, product grid, combos, bundles, reviews). The
  structural diff I wrote in step 8 showed **9 more** sections in the
  prototype (ingredients, how-it-works, proof, range, why-bundles,
  categories, trust, signup, footer) plus the mobile sticky CTA, all
  subsequently built and ordered to match. Without that check I'd have shipped
  an incomplete page and not known it.

## Verification approach

- **LiquidJS harness**: I set this up to render sections with real block
  data into a full `preview.html`, for fast local visual checks without a
  store round-trip. It catches layout/markup issues but not Shopify-specific
  Liquid or platform behaviour, per the cases above.
- **`shopify theme check`**: static analysis on every push; the theme ships
  with zero errors on the Purelane files.
- **Structural diff**: a script I wrote comparing heading text and
  `<section>` ids between prototype and render; used as the objective "is
  anything missing?" gate, since eyeballing alone missed the 9 sections
  above.

## What I'd systematise for the next twenty of these

- **A pre-push Shopify Liquid lint pass**, not just local LiquidJS rendering.
  The bracket-lookup and range-step bugs are both known Shopify Liquid quirks
  I'd now check for by default rather than discover on push.
- **A standard "preset vs. template" checklist** for any section with blocks:
  confirm `index.json` actually carries the preset's block data before first
  push, instead of finding empty sections live.
- **CSS load order as a first-class integration step**, not an afterthought.
  I'd bake "load the custom stylesheet last, scoped to its template" into the
  Dawn-integration step from the start rather than debugging it after the
  fact.
- **The structural diff as a standing pre-delivery gate**, run before any
  "done" claim, not just once I suspected something was missing. It's cheap
  to run and it's the only check that caught the scope gap.
- **A tighter division of labour going in**: spec and section decomposition
  stay mine from the start (as they were here); first-draft scaffolding goes
  to the agent; every diff against the spec and every platform-specific bug
  gets diagnosed and signed off by me before a push counts as verified.

## What's still manual / limitations

- **Product art is illustrative.** The prototype ships inline SVG art (no
  photography); I exposed it as labelled `select` settings and a parametric
  bottle snippet rather than binding to real product images. A production
  install would swap these for `product` / `image_picker` bindings.
- **Add-to-cart is not yet wired to real products.** Buttons are currently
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
