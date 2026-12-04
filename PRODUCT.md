# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Every visitor of the museum, reaching it through the other team's application (the game *Museum of Humanity*), plus the jury of the Nuit de l'Info 2026 and of the Frugal AI Challenge (FST, Université de Nouakchott), who evaluate it in a live demo. Visitors read in French, English, Arabic or Hassaniya, often on modest phones and often without Internet; the reading level switches between child and adult.

## Product Purpose
Musée 2046 answers a visitor's question by walking time backwards: from an imagined 2046, through projections, down to real, sourced discoveries made before 2026. Linked to the game, it reads each game item's description and reconstructs how humanity could get there, with a plausibility view and a "What if…?" simulator. Success: a visitor understands how an innovation happened (or could happen), and can tell what is real, projected or fictional.

## Positioning
An AI that runs entirely on the visitor's device, without Internet, in under 60 KB gzip for the museum: it walks a hand-written, sourced tree and refuses to invent ("Pas encore dans notre musée") instead of generating answers.

## Operating Context
Opened by double-click from a USB copy, from a local Wi-Fi server in a classroom, or as an installed web app; every visit after the first costs 0 bytes of network. Demoed to a jury online, then with Wi-Fi off. Two modes: museum only, or museum + game (game extension loaded on demand).

## Capabilities and Constraints
- Static HTML/CSS/JS, no framework, no build, no dependency; must open over file://.
- Budgets checked by `node tools/budget.js`: museum ≤ 200 KB raw / 60 KB gzip; game extension ≤ 100 / 30 KB.
- No downloaded fonts or heavy images; system fonts, CSS and SVG only.
- Every step is tagged Réel (sourced, before 2026), Projection (2027–2045) or Fiction (2046).
- Settings that must keep working: language (fr / en / ar / has, right-to-left for Arabic), child/adult reading level, text size A− / A+, high-contrast mode, audioguide (system speech synthesis), offline mode.

## Brand Commitments
- Name: « Musée 2046 » / « Une IA accessible à tous, même sans Internet ». Icon: `icone.svg`.
- The museum has its own identity; it does not copy the game's per-level looks. The link to the game is through content (rooms, items).
- Standing preference (chosen by the user on 2026-12-04, replacing the earlier classic white museum): a night museum in the colours of the Nuit de l'Info 2026 national subject (night-blue sky, moon yellow, CSS starfield and moon) with a 2006 → 2026 → 2046 time-travel band on the home page. Legibility and the 60 KB gzip budget still come first.

## Evidence on Hand
Two sourced museum rooms (14 steps), 23 technology bricks with real origins, the game's two rooms (8 items) in `tools/jeu/*.json`, test scripts with measured results (`tools/tester-recherche.js`, `tools/tester-analyse.js`, `tools/budget.js`). No user testimonials or usage statistics exist; none may be invented.

## Product Principles
1. Legibility first: a design that reads less well is a failed design, however beautiful.
2. Never invent: real, projected and fictional are always told apart.
3. Frugal by proof: every byte is measured.
4. Works without the network, even the first time.

## Accessibility & Inclusion
WCAG 2.2 AA contrast; a high-contrast mode; text scaling; full keyboard use; screen-reader announcements; right-to-left layout for Arabic and Hassaniya; reduced motion respected; touch targets of at least 44 px.
