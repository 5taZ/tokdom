# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

static HTML5 / CSS3 / Vanilla ES6+ JavaScript (no frameworks, no build step)

## Users

Owners of apartments in new residential complexes, secondary housing owners, private house / cottage / townhouse owners, and people facing urgent electrical faults in Minsk and the Minsk Region.

## Product Purpose

**tokdom** — electrical installation service in Minsk and Minsk Region. The landing page builds immediate engineering trust and routes every visitor directly into the Telegram bot `@TokDombot` with a task-specific `?start=<key>` deep link. No phone numbers or long contact forms are used.

## Positioning

Clean, engineered electrical installation: dust-free wall chasing with industrial vacuum extraction, maintenance-free GML copper sleeve crimping with heat-shrink insulation, GOST VVGng-LS cabling, laser-leveled backboxes, and structured distribution panels with voltage relays and RCD protection.

## Operating Context

- Service area: Minsk (including Minsk Mir, Novaya Borovaya, Levada, and all city districts) and Minsk Region (Kolodishchi, Borovlyany, Zaslavl, Ratomka, and nearby suburbs).
- Lead capture: solely via `https://t.me/TokDombot` with 11 contextual `?start=` parameters (`calc`, `novostroyka`, `vtorichka`, `dom`, `shchit`, `rozetki`, `led`, `tehnika`, `svet`, `shtroblenie`, `avariynyi`).

## Capabilities and Constraints

- Single source of truth for bot handle: `const BOT_USERNAME = 'TokDombot';` in `script.js`.
- No telephone numbers, no `+375` placeholders, no `tel:` links, no callback forms.
- Full verbatim coverage of all 4 service categories and 10 individual service items.
- Interactive 2-step quick task picker updating the Telegram deep-link dynamically without page reload.

## Brand Commitments

- Name: `tokdom` (lowercase wordmark).
- Palette: `#F6F6F3` warm architectural light grey, `#FFFFFF` surfaces, `#121316` graphite ink & high-contrast sections, `#E4E4DF` engineering hairlines, `#D95D1E` copper accent (`#B84B14` hover).
- Typography: `Manrope` (headings), `Golos Text` (body), `JetBrains Mono` (technical markers).
- Aesthetic: engineering-architectural minimalism, uniform `stroke-width: 1.5` monochrome inline SVGs, zero emojis, zero neon gradients or stock lightning clipart.
