# Motion system

## Stack and behavior

- `motion` powers the mobile route-menu height/opacity transition and event-card layout, entrance, exit, and hover transitions.
- Existing CSS hero reveals remain in place; global CSS already disables/reduces animation and transition duration for `prefers-reduced-motion`.
- Character canvases mount only near the viewport. When reduced motion is preferred, the animated canvas is replaced with a static CSS character fallback.
- Event cards provide a heart toggle with an accessible pressed state and visible color feedback.

## Limits

- No route-wide page transition or modal system was added.
- Favorites remain component state and do not persist between pages.
- Motion quality and performance still need browser profiling on low-end Android hardware.
