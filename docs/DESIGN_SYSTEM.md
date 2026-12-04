# Eventia design system

## Current brand foundation

Eventia uses a warm editorial look: ink `#1e1c1b`, cream `#fbfaf8`, coral `#f36d4f`, violet `#6f5ce7`, gold `#f5c457`, mint `#b8dfc9`, and a pale sky tone. The primary typeface is Arial/Helvetica with Georgia italics as an accent. The 10vw desktop gutters and 6vw mobile gutters are already present in CSS.

## Shared conventions to keep

- Use ink for primary content and high contrast buttons; coral for actions and key accents; violet/gold for named promotional or organizer blocks.
- Use an 8px spacing rhythm for new components. Keep readable content widths near 1200px and form widths near 720px.
- Keep rounded pill styling for primary actions and small, sharp-edged editorial cards for event content; avoid adding a new radius style without reason.
- Preserve the existing responsive breakpoints near 1000px, 700px and 390px; add targeted rules instead of changing all pages at once.
- Use clear page headings, uppercase small section labels, muted descriptive text, and concise demo/status callouts.
- Buttons need visible hover/focus/disabled states. Inputs need explicit labels, visible focus, native validation and error feedback.
- Respect `prefers-reduced-motion`; do not use continuous 3D movement as the only way to convey state.

## Current status

The palette and page-level styling are consistent enough to extend, but CSS variables and component recipes are not yet centralized. `app/globals.css` mixes reset, home page, marketplace, dashboard, character fallback and responsive rules. Tokenizing the current values and splitting route styles is future cleanup; this pass avoids a wholesale stylesheet rewrite that could regress the visual baseline.
