# Code & Light

Sai Vamshi’s camera-themed portfolio for a software engineer and photographer based in Hyderabad.

## Stack

Next.js App Router, TypeScript, Tailwind, Framer Motion, and Lenis.

## Design rules

- Use the accent once per screen.
- Use generous spacing on a 4/8px scale.
- Avoid a template look and stat-card images.
- Design mobile-first and support keyboard navigation.
- Respect `prefers-reduced-motion`.
- Use easing and keep animations under 0.6s.

## Content rules

- Keep all copy in `/src/content`. Never hardcode copy in components.
- Never invent metrics, clients, or achievements. Use `[ADD]` for unknowns.

## Output rules

- Output code only, change only needed files, and end with a three-line summary.

## Responsive rules (apply to every milestone)

- Mobile-first. Test widths: 360, 390, 768, 1024, 1440, 1920. Cap content at max-w 1200px; on ultrawide screens, centre it.
- Fluid type and spacing with clamp(). No fixed pixel font sizes for headings.
- Use svh/dvh, never 100vh. Respect env(safe-area-inset-*).
- Touch targets at least 44x44px. No hover-only interactions: every hover effect needs a tap/focus equivalent. Use @media (hover:hover) and (pointer:fine) for cursor effects, and (pointer:coarse) for touch versions.
- No horizontal scroll at any width. Wide content scrolls inside its own container.
- Images: next/image with correct sizes attr, blur placeholder, lazy-load below fold.
- Performance on phones: no heavy effects on low-end devices; check prefers-reduced-motion and navigator.hardwareConcurrency <= 4 to simplify animation.
- Landscape phones and foldables must not break the hero layout.
