---
name: ui-conventions
description: Use when making UI, component, or styling changes in the IT Asset Portal so that color tokens, sentence-case text, unit tests, and verification checks are followed consistently.
---

# UI Conventions

Follow these rules for every UI, component, or styling change in the IT Asset Portal.

## Steps

1. **Use shared status color tokens**
   - Always use the shared CSS custom properties (`--color-sf-*`, for example `--color-sf-fg-primary`) for colors.
   - Never use hardcoded color values (hex, `rgb()`, or named colors) in components.

2. **Write UI text in sentence case**
   - Write all labels, headings, button text, tooltips, and messages in sentence case (capitalize only the first word and proper nouns).

3. **Add or update unit tests**
   - Add or update a unit test in `react/src/__tests__/` for every visible UI change.

4. **Run verification checks before finishing**
   - Run `npm run lint`, `npm run build`, and `npm test` in `react/` and ensure all three pass.

## Done when

- [ ] Shared status color tokens (`--color-sf-*`) are used everywhere, with no hardcoded colors.
- [ ] All UI text is written in sentence case.
- [ ] A unit test in `react/src/__tests__/` is added or updated for every visible change.
- [ ] `npm run lint`, `npm run build`, and `npm test` all pass in `react/`.
