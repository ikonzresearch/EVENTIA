# 3D character system

## Explorer and Organizer

- Original procedural characters are composed from Three.js sphere, capsule, torus and box geometry with simple materials and directional/ambient lighting.
- The Explorer appears in the homepage hero; the Organizer appears in the organizer acquisition section.
- `@react-three/fiber` renders the scene. Small idle breathing, head-look and arm movement are driven by a bounded set of transforms in `useFrame`.
- The scene is dynamically imported with server rendering disabled and mounted only when close to the viewport.
- A React error boundary and CSS character fallback cover render failures. Reduced-motion users receive a static fallback.

## Limits

- Characters are stylized procedural figures, not imported rigged humanoid assets. Their animation is intentionally simple (idle movement and a gentle wave/presentation gesture), not the full set of requested distinct animations.
- WebGL performance, context-loss behavior, and visual quality have not been measured in a browser yet.
- No third-party 3D model or external asset license is involved.
