# Design Tokens (Portal)

These tokens mirror the existing Fruitful Vines website look and should be reused for all portal screens.

## Colors

- `--brand-primary`: `#5b2b7e` (main purple accents, action states)
- `--brand-primary-strong`: `#462062` (hover/active purple)
- `--brand-secondary`: `#d7a928` (highlight chips, emphasis)
- `--brand-navy`: `#0b1f3a` (headline and primary text on light)
- `--bg-base`: light `#f7f8fc`, dark `#050e1d`
- `--bg-elevated`: light `#ffffff`, dark `#0c1f3b`
- `--bg-muted`: light `#eef1f8`, dark `#122746`
- `--text-base`: light `#1d2840`, dark `#f4f7ff`
- `--text-muted`: light `#5b6470`, dark `#c6d0e0`
- `--border-soft`: light `#d9dfec`, dark `rgba(255,255,255,0.16)`
- `--border-accent`: light `#b79acd`, dark `rgba(173,137,214,0.9)`

## Typography

- Body font: `Plus Jakarta Sans`
- Display/headings: `Sora`
- Heading style: semibold/bold with tight tracking for section titles
- Kicker style: uppercase, letter spacing `0.16em`, muted text color

## Spacing

- Section shell max width: `max-w-7xl` with responsive horizontal padding
- Cards/panels: `p-4` to `p-6`
- Table cells: `px-3 py-2`
- Form vertical rhythm: `gap-2` or `space-y-2`

## Radius

- Main panels: `--radius-card` (`1rem`)
- Form controls: `0.6rem`
- Pills/chips: full rounded

## Shadows

- Default panel shadow: `--shadow-card`
  - Light: `0 14px 30px rgba(11, 31, 58, 0.10)`
  - Dark: `0 18px 34px rgba(0, 0, 0, 0.35)`

## Components

- Buttons:
  - Primary: dark navy background, white text, purple hover
  - Secondary/ghost: bordered with muted text and light hover fill
- Cards:
  - `portal-panel` for major surfaces
  - `portal-card` for stat and nested cards
- Tables:
  - Light purple header tint
  - Soft row separators using `--border-soft`
- Inputs:
  - `portal-input`, `portal-select`, `portal-textarea`
  - Purple focus ring and border on focus

## Usage Rules

- Do not introduce new base colors without adding them here.
- Prefer existing `brand-btn-*` classes for CTA buttons.
- For new portal pages, start with `portal-bg` root and `portal-panel` containers.
