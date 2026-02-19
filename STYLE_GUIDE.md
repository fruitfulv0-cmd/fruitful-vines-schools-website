# Portal Style Guide

This guide keeps the secure portal visually aligned with the existing Fruitful Vines website.

## Source Of Truth

1. If present, `WEBSITE_STYLE.md` is authoritative.
2. Otherwise use:
   - `/design/design-tokens.md`
   - `/design/theme.css`
   - Existing website components in `/src/components/site/*`

## Core Rules

- Keep the existing purple + navy identity.
- Use `Plus Jakarta Sans` for body and `Sora` for headings.
- Use soft cards, rounded corners, and restrained shadows (no glass-heavy effects).
- Maintain high contrast for text and controls in both light and dark mode.

## Layout Rules

- Portal pages use `RoleShell` with:
  - Sidebar (role navigation)
  - Main panel content area
- Keep tables/forms simple and dense enough for school admin workflows.
- Mobile behavior:
  - Stack filters/forms vertically
  - Avoid overflow except for intentional table scroll containers

## Component Conventions

- Use `brand-btn-primary` for major actions.
- Use `portal-input`, `portal-select`, `portal-textarea` for form controls.
- Use `portal-panel` for page sections and `portal-card` for stat blocks.
- Use `portal-kicker` for metadata labels (TOTAL, AVERAGE, ROLE tags).

## Portal-Specific UX

- Always display role-aware navigation and action visibility.
- Show explicit empty states (for no results, no linked students, no announcements).
- Keep filters visible above result tables.
- Include a direct PDF action only when data is available.

## Accessibility Checklist

- Input/label relationships must remain explicit.
- Keyboard tab order should match visual order.
- Focus ring should be visible on all interactive controls.
- Use semantic table markup (`thead`, `tbody`, `th`) for results grids.
