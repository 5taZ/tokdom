---
name: tokdom
description: Engineering-architectural electrical installation landing page for Minsk and Minsk Region
colors:
  bg: "#F6F6F3"
  surface: "#FFFFFF"
  ink: "#121316"
  ink-2: "#4A4C52"
  line: "#E4E4DF"
  line-dark: "#2A2C31"
  accent: "#D95D1E"
  accent-hover: "#B84B14"
typography:
  display:
    fontFamily: "Manrope, sans-serif"
    fontSize: "clamp(2.1rem, 1.2rem + 3.6vw, 4rem)"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Golos Text, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  mono:
    fontFamily: "JetBrains Mono, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: "4px"
  md: "6px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "48px"
  xl: "80px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
    padding: "14px 24px"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
---

## Overview

Single-line diagram / architectural blueprint aesthetic inspired by an accurately wired electrical distribution panel: crisp 1px `#E4E4DF` grid hairlines, corner crosshair ticks on schematic modules, tabular numerals, and copper `#D95D1E` reserved for active states, primary actions, and circuit markers.

## Colors

- Ground `#F6F6F3` (`--bg`) and crisp `#FFFFFF` (`--surface`) cards.
- Primary ink `#121316` (`--ink`) and secondary ink `#4A4C52` (`--ink-2`, 7.9:1 contrast on `#F6F6F3`).
- High-contrast graphite sections `#121316` with `#F6F6F3` foreground and `#C8CAD0` secondary text.
- Copper accent `#D95D1E` (large bold text >= 19px or non-text indicators) and deep copper `#B84B14` (normal-size white-text pills/CTAs >= 4.5:1 contrast).

## Typography

- `Manrope` (600, 700, 800) for display and section headings (`text-wrap: balance`).
- `Golos Text` (400, 500, 600) for body copy, lists, and UI labels.
- `JetBrains Mono` (400, 500) strictly for technical markings (`380V`, `ВВГнг-LS`, `ГМЛ`, `QF1`, `?start=...`).

## Layout

- Centered `max-width: 1200px` container with 1px hairline dividers, generous section rhythm, and zero horizontal overflow from `360px` to `1440px+`.

## Shapes

- Sharp architectural corners (`4px` buttons/chips, `6px` cards/panels), no soft SaaS drop shadows, no gradients, no one-sided accent bars.

## Components

- Buttons use `cubic-bezier(0.23, 1, 0.32, 1)` transitions on color/transform and `:active { transform: scale(0.98); }`.
- Interactive tabs, accordion, mobile drawer, and 2-step quick task picker with full keyboard support and `aria-` state management.

## Do's and Don'ts

- Do use uniform `stroke-width: 1.5` monochrome inline SVG icons.
- Do not use emojis, lightning clipart, neon glows, phone numbers, or all-caps eyebrow kickers.
