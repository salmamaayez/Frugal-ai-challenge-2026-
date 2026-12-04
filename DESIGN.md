---
name: Musée 2046
description: A night museum in the colours of the Nuit de l'Info 2026 subject: night-blue sky, moon yellow, a time-travel band from 2006 to 2046, dated object records on a glowing timeline.
colors:
  night: "#0b1535"
  sky-top: "#17296e"
  panel: "#121f4a"
  text: "#f4f1e8"
  caption: "#b9c1de"
  moon-yellow: "#ffd45c"
  field-edge: "#8a95c4"
  status-real: "#6fe3a1"
  status-projection: "#ffa86b"
  status-fiction: "#cdb2ff"
  focus: "#5ce1ff"
typography:
  display: "Iowan Old Style, Palatino Linotype, Georgia, serif · clamp(2.1rem, 1.3rem + 3.2vw, 3.5rem) · 500"
  brand: "system sans · 800 · uppercase · 0.1em tracking"
  body: "system-ui sans · 1.0625rem / 1.65"
  label: "system sans · 0.78rem · 700 · uppercase · 0.08em"
---

# Design System: Musée 2046

## Overview
The museum of Humanity's achievements, open at night. It takes its palette from the Nuit de l'Info 2026 subject: a night-blue sky that fades down the page, a moon-yellow accent, a few CSS stars and, on wide screens, the moon from the subject's poster. The national subject's story (a trip to 2046 and back to 2026) is told by the **time-travel band** on the home page: 2006 → 2026 (real, green) → 2046 (projection then fiction), with a pulsing "Today" marker on 2026.

Legibility comes first: warm white text on night blue (15:1), captions at 9:1, a reading column of 68ch, and the décor sits behind the page, fading out before the content starts.

## Colors
- **Night** is the page and **sky top** its gradient; **panel** carries framed notices (answer, verdict, simulator, mode).
- **Moon yellow** is the single accent: links, dates, the primary button (night text on yellow), the current page, the kicker label.
- **Status colours** (real green, projection orange, fiction violet) always travel with a shape and a word: circle, triangle, diamond.
- **High-contrast mode** keeps the identity (deep night blue #050a1f, the moon) but removes the stars and the gradient: pure white text (19:1), bright yellow accent, sharper edges, cyan focus. Never pure black.

## Typography
System fonts only, nothing downloaded. Serif for titles, years and values; system sans for reading and controls; heavy uppercase sans for the brand next to the crescent. Arabic and Hassaniya switch to Naskh and Arabic sans stacks, without letter-spacing and with a taller line height.

## Components
- **Header**: crescent + MUSÉE 2046, network status, text navigation (current page in yellow, underlined), settings controls, a thin yellow rule.
- **Kicker**: a yellow, slightly tilted label "Musée des réussites de l'Humanité · 2006 – 2046", like the labels on the subject's poster.
- **Time-travel band**: decorative (`aria-hidden`), mirrored in right-to-left languages.
- **Timeline (frise)**: year column in yellow serif, a vertical line, one status shape per step. Years still to come (projection, fiction) are drawn in outline: "your memories of the future are fading".
- **Proof figures**: three yellow serif figures under the title (< 1 ms per answer, 0 bytes sent, 100 % offline).
- **Question prompt**: one rounded bar (prompt sign ›, field, yellow button) that glows when focused: the "prompt of an obscure AI" from the national subject.
- **Example questions**: pill buttons with a thin yellow edge.
- **Room cards**: rounded cards with a yellow top edge that lights up on hover, and a mini-timeline of the room's steps (one status shape per step, first year → 2046).
- **Settings bar**: one discreet pill holding language, reading level, text size and contrast.
- **Footer**: the challenge (Nuit de l'Info 2026 · Frugal AI Challenge, FST Nouakchott) and the privacy promise.
- **Notices**: panel with 6px corners; the museum's answer has a yellow edge and a soft glow.

## Frugality rules
- Décor is gradients and pseudo-elements only: 0 images, 0 fonts, 0 extra requests.
- The moon is drawn only on screens ≥ 76rem, where it never sits behind text.
- Motion, all off under `prefers-reduced-motion`, and only on opacity and transform (composited by the GPU, no relayout) except the one small "Today" marker: staggered hero entrance, the kicker landing like a stamp, a light sweep across the title, the time band drawing itself from 2006 to 2046 while "Today" travels to 2026, twinkling stars, a shooting star, a floating moon, the prompt typing the example questions, room cards and their mini-timelines lighting up, a time-jump zoom between pages, the answer panel lighting up, timeline steps revealed while scrolling (scroll-driven animations where supported).
- The museum must stay under 60 KB gzip (`node tools/budget.js`).
