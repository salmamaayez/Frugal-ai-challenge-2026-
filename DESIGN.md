---
name: Musée 2046
description: A classic museum, played straight: white walls, ink, bronze and gold hairlines, dated object records.
colors:
  wall-white: "#ffffff"
  stone-panel: "#f5f5f2"
  ink: "#1c1b19"
  caption-grey: "#57534a"
  bronze: "#7a5512"
  stone-hover: "#ecebe6"
  gold-hairline: "#b8963e"
  rule-grey: "#d9d7d0"
  field-edge: "#6f6a5f"
  status-real: "#1d6b35"
  status-projection: "#8a5300"
  status-fiction: "#6b2fa3"
  focus-ember: "#b4470f"
typography:
  display:
    fontFamily: "Iowan Old Style, Palatino Linotype, Book Antiqua, Palatino, Georgia, Noto Serif, serif"
    fontSize: "clamp(2.1rem, 1.3rem + 3.2vw, 3.4rem)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.015em"
  heading:
    fontFamily: "Iowan Old Style, Palatino Linotype, Book Antiqua, Palatino, Georgia, Noto Serif, serif"
    fontSize: "1.6rem"
    fontWeight: 500
    lineHeight: 1.25
  year:
    fontFamily: "Iowan Old Style, Palatino Linotype, Book Antiqua, Palatino, Georgia, Noto Serif, serif"
    fontSize: "2.1rem"
    fontWeight: 500
    lineHeight: 1
  body:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Noto Sans, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Noto Sans, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 600
    letterSpacing: "0.08em"
rounded:
  control: "2px"
  none: "0px"
spacing:
  xs: "0.5rem"
  sm: "1rem"
  md: "1.5rem"
  lg: "2.75rem"
  date-column: "7.5rem"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.wall-white}"
    rounded: "{rounded.control}"
    padding: "0.45rem 1.6rem"
    height: "56px"
  button-primary-hover:
    backgroundColor: "{colors.bronze}"
  button-secondary:
    backgroundColor: "{colors.wall-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0.45rem 0.9rem"
    height: "44px"
  button-secondary-hover:
    backgroundColor: "{colors.stone-hover}"
  input-question:
    backgroundColor: "{colors.wall-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0.6rem 0.9rem"
    height: "56px"
  notice-panel:
    backgroundColor: "{colors.stone-panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "1.25rem 1.5rem"
---

# Design System: Musée 2046

## Overview
A classic museum, played straight, at the finish level of the Louvre's website: white walls, black ink, one bronze accent, and gold used only as a hairline. Visitors walk a timeline of dated object records (cartels): the year sits in its own column, the title reads in serif, the status mark sits under the title. Legibility comes first: the reading column is a calm sans at a real measure, and nothing performs behind the text. Light theme by use scene: visitors read on phones in daylight, in classrooms and in the museum.

## Colors
Restrained strategy: neutrals plus one accent.
- **Wall white** is the page; **stone panel** carries framed notices (the museum's answer, the verdict, the simulator, the mode choice).
- **Ink** for all text and the primary button; **caption grey** for intros, captions and metadata (7:1 on white).
- **Bronze** is the only accent: links, room numbers, the current-page underline, slider thumbs.
- **Gold hairline** is decoration only (header rule, top rule of lists and timelines, quotation rule); it never carries text.
- **Status colours** (real green, projection amber, fiction violet) always travel with a shape and a word.
- High-contrast mode swaps every role: black ground, white text, yellow accent, cyan focus.

## Typography
System fonts only, nothing downloaded. Serif (Iowan Old Style → Palatino → Georgia) for titles, years, room numbers and slider values; system sans for reading and controls. Arabic and Hassaniya switch to Naskh serif and Arabic sans stacks, with no letter-spacing and a taller line height (1.85). Display titles balance their lines; body paragraphs stop at 68ch.

## Layout
One centred column of 50rem. Timelines and room lists share one grid: a 7.5rem date column, then the record. Below 40rem the date moves above the record. More space above a heading (2.75rem) than below it (0.75rem). Logical properties throughout, so the layout mirrors itself in right-to-left languages.

## Elevation & Depth
Flat. No shadows on content. Depth comes from hairlines and the stone panel tint; a highlighted record (the answer, the step being read aloud) gets a white panel and a bronze outline.

## Shapes
Square: controls have a 2px radius, panels none. Status marks are geometry drawn in CSS: circle (real), triangle (projection), diamond (fiction). Icons are authored SVG in the text colour.

## Components
- **Header**: white band, museum name in serif capitals with wide tracking, navigation as plain text links with a bronze underline on the current page, quiet square settings controls, gold rule below.
- **Question**: serif label, white field with a 5:1 edge, black "Demander" button; suggestions as a vertical list of underlined links; a live "Réponse probable" line under the field.
- **Room plan**: ruled list, bronze room number in the date column ("Salle 1", or the game period), serif title, grey summary, step count.
- **Cartel (timeline step)**: serif year in the date column; serif title; status mark; reading text; "Obstacles et technologies" disclosure; sources and links as captions; listen button with the speaker icon.
- **Notice panel**: stone panel with a hairline; the museum's answer uses a bronze edge, the verdict a 2px edge in the verdict colour.
- **Simulator**: notice panel holding a grid of labelled range sliders with serif output values.

## Do's and Don'ts
- Do keep the reading column calm and in the sans; let the serif carry titles, dates and numbers.
- Do mark every status with shape and word as well as colour.
- Do use gold only for hairlines.
- Don't add shadows, rounded cards or card grids; records are rows on a ruled wall.
- Don't use emoji or glyphs as icons; draw them in SVG.
- Don't put a label above a heading; status and dates live beside or below the title.
- Don't download fonts or images: the museum must stay under 60 KB gzip.
