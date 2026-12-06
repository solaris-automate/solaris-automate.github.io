---
name: Solaris
description: A neutral lightbox where each project is laid out in its own colour and Solaris owns only the type.
colors:
  paper-grey: "#f3f3f0"
  sheet-white: "#ffffff"
  near-black-ink: "#17181a"
  graphite-ink: "#53565b"
  hairline: "#d9dad5"
  hairline-strong: "#b9bbb5"
  night-table: "#111214"
  charcoal-sheet: "#1b1c1f"
  chalk-ink: "#ececea"
  ash-ink: "#a9abaf"
  night-hairline: "#2d2f33"
  night-hairline-strong: "#46494e"
  night-bezel: "#2f3135"
typography:
  display:
    fontFamily: "'Schibsted Grotesk Variable', 'Schibsted Grotesk', ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.45rem, 1.5rem + 4.2vw, 5.1rem)"
    fontWeight: 760
    lineHeight: 1.05
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "'Schibsted Grotesk Variable', 'Schibsted Grotesk', ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.9rem, 1.4rem + 2vw, 2.9rem)"
    fontWeight: 760
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  title:
    fontFamily: "'Schibsted Grotesk Variable', 'Schibsted Grotesk', ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.45rem, 1.2rem + 0.9vw, 1.85rem)"
    fontWeight: 760
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  title-sm:
    fontFamily: "'Schibsted Grotesk Variable', 'Schibsted Grotesk', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 760
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  lead:
    fontFamily: "'Schibsted Grotesk Variable', 'Schibsted Grotesk', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.45
  body:
    fontFamily: "'Schibsted Grotesk Variable', 'Schibsted Grotesk', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "'Schibsted Grotesk Variable', 'Schibsted Grotesk', ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  wordmark:
    fontFamily: "'Schibsted Grotesk Variable', 'Schibsted Grotesk', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.4rem"
    fontWeight: 820
    letterSpacing: "-0.045em"
rounded:
  s: "8px"
  m: "14px"
  phone: "22px"
  l: "28px"
  bezel: "44px"
  pill: "999px"
spacing:
  s-1: "0.5rem"
  s-2: "0.75rem"
  s-3: "1rem"
  s-4: "1.5rem"
  s-5: "2.5rem"
  s-6: "4rem"
  s-7: "clamp(4.5rem, 3rem + 6vw, 8rem)"
  gutter: "clamp(1rem, 0.6rem + 2vw, 2.5rem)"
  wrap: "76rem"
components:
  button-primary:
    backgroundColor: "{colors.near-black-ink}"
    textColor: "{colors.paper-grey}"
    rounded: "{rounded.pill}"
    padding: "0.7rem 1.3rem"
    height: "48px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.near-black-ink}"
    rounded: "{rounded.pill}"
    padding: "0.7rem 1.3rem"
    height: "48px"
  button-ghost-hover:
    backgroundColor: "{colors.near-black-ink}"
    textColor: "{colors.paper-grey}"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.graphite-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0.2rem 0.6rem"
  filter-option:
    backgroundColor: "transparent"
    textColor: "{colors.near-black-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 1rem"
    height: "44px"
  filter-option-selected:
    backgroundColor: "{colors.near-black-ink}"
    textColor: "{colors.paper-grey}"
  nav-link:
    textColor: "{colors.graphite-ink}"
    padding: "0 0.45rem"
    height: "44px"
  nav-link-current:
    textColor: "{colors.near-black-ink}"
  project-card:
    backgroundColor: "{colors.sheet-white}"
    rounded: "{rounded.l}"
  screen-frame:
    backgroundColor: "{colors.sheet-white}"
    rounded: "{rounded.m}"
  phone-frame:
    rounded: "{rounded.phone}"
---

# Design System: Solaris

## Overview

**Creative North Star: "The Lightbox"**

The site is a neutral viewing table. A cool paper-grey ground, white sheets and near-black ink make up the whole of Solaris's own palette; colour only arrives when a project is laid on the table, and then it arrives in that project's own primary, as a tall slab behind a phone, the field behind a card's screenshot, a pale wash behind a case-study hero, or a fully drenched demo section. Solaris owns the type: one variable grotesk, set heavy and tight at display sizes, carries the identity without a logo.

Density is calm and screenshot-led. Product screens are the imagery; they sit in thin frames on project-coloured fields, and phones stand up off the page with the one soft shadow. Motion is sparse and purposeful: slabs rise once on load, the demo bench's device frame morphs between desktop and phone, and interactive surfaces give small state feedback. Everything else holds still.

Dark mode ships as a first-class twin, not an inversion: the table turns to near-black, sheets to charcoal, and every project tint is re-derived so its text colour still passes WCAG AA against the dark ground.

**Key Characteristics:**
- Neutral table, coloured work: Solaris's chrome never takes a hue.
- One family (Schibsted Grotesk Variable), heavy (760) and negatively tracked for headings.
- Project colour is computed, not picked: wash, ink, fill and on-fill are derived per project and pushed to 4.6:1.
- Three radii carry meaning: 14px screens, 28px slabs and cards, pills for every control.
- Flat sheets with hairline borders; shadow only lifts product devices.

## Colors

A restrained cool-neutral base whose only hues are borrowed, per project, from the work itself.

### Primary
- **Project Tint (derived per project):** Solaris has no brand hue. Each project's `primary` from its project.json is turned into a tint set by `src/lib/color.ts`: **fill** (the primary itself, darkened toward black only if neither white nor ink reaches 4.6:1 on it) for slabs, card media fields, the demo bench and the next-project panel; **on-fill** and **on-fill-muted** (white or near-black ink, plus a softer step still held at 4.6:1) for text on fill; **ink** (primary pushed toward black until 4.6:1 against paper-grey, white and the wash) for coloured links, tagline, list markers and the outcomes rule; **ink-dark** (pushed toward white for the dark page); **wash** (primary mixed 87% toward white) as the light case-study hero ground; **wash-dark** (14% primary into night-table) as its dark counterpart. Tints are scoped by the `tinted` class and inline custom properties, never set globally.

### Neutral
- **Paper Grey** (light page ground): the viewing table; also the light theme-color.
- **Sheet White** (light surface): cards, the services band, screen frames, the demo device.
- **Near-Black Ink** (light text, focus ring, primary button, phone bezel): all headings and body text, and the solid fill of the one primary button shape.
- **Graphite Ink** (secondary text): leads, taglines, metadata, nav links at rest, chips.
- **Hairline** (light borders): card borders, section and footer rules, frame borders.
- **Hairline Strong** (light emphasis borders): chip outlines, card hover border, filter options, language toggle, meta rule.
- **Night Table / Charcoal Sheet / Chalk Ink / Ash Ink / Night Hairline / Night Hairline Strong**: the dark-mode twins of the six roles above, in the same order of use.
- **Night Bezel** (dark-mode phone frame border): softens the near-black phone bezel on the dark table.

### Named Rules
**The Work Is The Colour Rule.** Site chrome (header, nav, buttons, footer, chips, filters) uses neutrals only. A hue on the page must belong to a specific project and be scoped to that project's element.

**The Derived Tint Rule.** Never hand-pick a project's text or field colour. Run the project's primary through the tint derivation so ink, on-fill and on-fill-muted all clear 4.6:1 in both modes; a new tinted surface uses the existing `--p-*` roles, not raw project hex.

**The Drench Once Rule.** A full field of project colour behind body content (the demo bench) appears once per page; slabs, card media and the next-project panel are bounded shapes, not page-wide fields.

## Typography

**Display Font:** Schibsted Grotesk Variable (with ui-sans-serif, system-ui, sans-serif)
**Body Font:** Schibsted Grotesk Variable (same family)

**Character:** A single news-grotesk used across its weight axis: 760 with tight negative tracking for headings so they read as dense, confident blocks; 400 for comfortable body copy; 820 for the type-only wordmark. Self-hosted and preloaded.

### Hierarchy
- **Display** (760, clamp 2.45rem to 5.1rem, 1.05, -0.04em): page H1s on Work, About and Contact, the demo bench heading, and the home closer. The home hero H1 uses a slightly smaller clamp (2.45rem to 4.3rem) at line-height 0.98 and a 13ch measure so it holds four lines beside the slabs.
- **Headline** (760, clamp 1.9rem to 2.9rem, 1.05, -0.03em): section headings, case-study H1, wide card titles, next-project name.
- **Title** (760, clamp 1.45rem to 1.85rem, 1.12, -0.025em): card titles, service names, story subheads, case-study tagline (at 560 weight, tinted ink).
- **Title Small** (760, 1.25rem, 1.2, -0.015em): H3s, persona names (720), principle terms.
- **Lead** (400, 1.25rem, 1.45, graphite): one-sentence introductions, capped at 40 to 68ch.
- **Body** (400, 1.0625rem, 1.55): running text, max 52 to 68ch.
- **Label** (400 to 650, 0.875rem, 1.5): chips, metadata, figcaptions, legends, toolbar buttons, footer. Sentence case; no uppercase, no tracking-out.

### Named Rules
**The One Family Rule.** Every role is Schibsted Grotesk; hierarchy comes from weight (400 / 560-650 / 760 / 820), size and tracking, never from a second face.

**The Tight Heading Rule.** Headings set at 760 with negative tracking (-0.015em to -0.04em) and balanced wrapping; body text never inherits that tracking.

**The Tabular Numbers Rule.** Numbers in data contexts and all `time` elements use tabular figures.

## Layout

A single centred column (`wrap`: 76rem max, fluid gutter 1rem to 2.5rem). Vertical rhythm comes from one seven-step space scale; sections are separated by the largest fluid step (4.5rem to 8rem). Text is held to measures between 13ch (hero H1) and 70ch.

Grids are asymmetric 5/7 splits at 960px and up: the home hero (copy left, slabs right) and the case-study hero. Below that they stack, copy first. Work grids are one column on phones and two from 760px, with the featured card spanning both columns and splitting internally 1.55fr / 1fr from 960px. The three hero slabs stay in a row of three at every width, with staggered field heights (26%, 6%, 38% from the top) and the middle slab raised.

Breakpoints observed: 400px (wordmark shrinks), 759/760px (two-column grids; demo defaults to phone below), 860px (story and gallery splits), 960px (hero splits, wide cards). Every interactive target is at least 44px tall; buttons 48px; persona buttons 56px.

## Elevation & Depth

Flat sheets on a flat table. Depth is conveyed by surface change (paper-grey to white or charcoal), 1px hairline borders, and project-colour fields behind screenshots. Shadow is reserved for product devices that stand off the page.

### Shadow Vocabulary
- **Device Lift** (`0 1px 2px rgb(10 12 14 / 0.08), 0 18px 40px -18px rgb(10 12 14 / 0.35)`; dark: `0 1px 2px rgb(0 0 0 / 0.4), 0 18px 40px -18px rgb(0 0 0 / 0.7)`): phone frames, the case-study hero's lead screenshot, and the bench's floating status pills.
- **Bench Device** (`0 30px 60px -30px rgb(0 0 0 / 0.55)`): only the live demo device frame on the drenched bench, where it needs to separate from a saturated field.

### Named Rules
**The Devices Float Rule.** Shadows belong to product screens and devices, never to cards, buttons, nav or text panels. Cards are separated by hairlines.

## Shapes

Three radii, each tied to a material. Screens are 14px-radius frames with a 1px hairline (desktop) or a 22px-radius phone body with a 5px near-black bezel (thinner and smaller on the hero slabs). Slabs, project cards and the next-project panel are 28px. Every control (buttons, chips, filter options, segmented toggle, language toggle, status pills) is a full pill. The live demo phone uses a 44px radius with a 10px bezel. Small radii (8px) appear only on utility affordances like the skip link. Screenshots inside card media are flush to the card's bottom edge: their bottom corners and border drop away so the screen reads as rising out of the colour field.

## Components

### Buttons
Solid, rounded and few.
- **Shape:** full pill, 48px minimum height, 1.5px border.
- **Primary:** near-black ink fill with paper-grey text, weight 620, optional trailing 18px arrow icon.
- **Hover / Focus:** lifts 1px (0.2s, ease-out-expo curve); returns on press. Focus is the global 3px ink outline at 3px offset.
- **Ghost:** transparent with ink border and text; fills to ink on hover.
- **Project variant:** on case-study heroes the primary button takes the project fill and on-fill text ("Try the demo").
- **Text link:** 600 weight, 44px tall, underlined with a 1px line that thickens to 2px on hover. Links everywhere follow this underline grammar (offset 0.22em).

### Chips
- **Style:** metadata only (stack tags), transparent with a hairline-strong pill border, label size, graphite text. Never interactive.
- **Filter options:** the interactive sibling on the Work page: 44px pills with a 1.5px hairline-strong border, ink border on hover, solid ink with paper-grey text when checked. Built on visually hidden native checkboxes/radios.

### Cards / Containers
- **Corner Style:** 28px.
- **Background:** white (charcoal in dark) body under a media panel filled with the project's fill colour.
- **Shadow Strategy:** none; see Elevation.
- **Border:** 1px hairline, hairline-strong on hover.
- **Internal Padding:** media 1rem to 2.25rem fluid; body 1.5rem block, 1.25rem to 2.25rem inline.
- **Behaviour:** the whole card links to the case study via the title link's stretched hit area; the "Try the demo" link sits above it. On hover the screenshot rises 4px (0.5s) and "Read the case study" (project ink) underlines. Focus outlines the whole card.

### Navigation
Wordmark left (820 weight, -0.045em), three text links and a language toggle right. Links are graphite at rest, ink on hover; the current page is ink with a 2px underline. The language toggle is a 44px pill with a 1.5px hairline-strong border and a two-letter code in 700 weight. The nav stays a single row down to 360px.

### Project Slabs (signature)
Three phone screenshots stand on rounded 28px fields of their project's fill colour, each field starting at a different height. Labels (project name 700, industry in on-fill-muted) sit inside the field in on-fill colour. Slabs rise 28px into place once on load (0.9s, staggered 90ms), and stay still under reduced motion.

### Demo Bench (signature)
A full-width section drenched in the project's fill with on-fill text. Persona buttons are 14px-radius outlined tiles (2px on-fill border) that invert to on-fill background on hover and when pressed. A pill segmented toggle switches desktop/phone; the device frame (white sheet with a 32px URL bar, or a 44px-radius phone with a 10px bezel) morphs by animating its real width and the viewport height over 420ms on the expo ease-out curve, and switches instantly under reduced motion. Without JavaScript each persona is a plain link to the demo.

### Next-Project Panel
A 28px project-fill panel ending each case study, with the next project's name at headline size in on-fill; the name underlines (3px) on hover.

## Do's and Don'ts

### Do:
- **Do** keep chrome neutral and let colour enter only through a project's derived tint roles (fill, on-fill, ink, wash).
- **Do** put product screenshots in the 14px hairline frame (desktop) or the 22px bezelled phone frame.
- **Do** use a full pill for every control and 28px for slabs and cards.
- **Do** set headings in Schibsted Grotesk 760 with negative tracking, body at 400 and 1.55 line-height.
- **Do** keep touch targets at 44px minimum (48px for buttons) and the 3px ink focus outline at 3px offset; on project-fill fields switch the focus colour to on-fill.
- **Do** honour reduced motion: slab rise, card lift transition, smooth scroll and the bench morph all switch off.
- **Do** ship every new surface in both light and dark, using the dark neutral twins and re-derived dark tint values.

### Don't:
- **Don't** give Solaris a brand accent colour or tint the header, footer or buttons with a hue of their own.
- **Don't** use a project's raw primary as text on the page; use its derived ink.
- **Don't** add shadows to cards, buttons or text panels; shadow is for devices only.
- **Don't** add a second typeface or set labels in tracked-out uppercase.
- **Don't** build a dark gradient hero, abstract 3D blobs or a row of three equal service cards.
- **Don't** animate beyond the slab rise, the bench morph and small hover state feedback.
