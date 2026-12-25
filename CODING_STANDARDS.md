# Coding standards

The rules for code in this repository. The factory's implement and review
runs read this file, and so should you. Tooling already enforces lint and
types (`npm run check`); this file covers what it cannot.

## The stack

Next.js app router, React, TypeScript (strict), Tailwind 3, framer-motion.
npm is the package manager. Do not add a second one, or a lockfile for it.

## Where code goes

- `app/sections/` — one file per page section (Hero, About, Projects, Skills,
  Experience, Contact). A section owns its layout and copy.
- `app/components/` — pieces used by more than one section, or by the layout
  (Navbar, Footer, ContactForm, VoiceAgent).
- `app/components/glass/` — the frosted-glass effects: the hand, the crowd of
  hands, the fog writing, the eyes. They talk to each other through
  `window` custom events named `glass:*`, not through imports.
- `app/api/<name>/route.ts` — server routes. Secrets are read here, from
  `process.env`, and nowhere else.

## Components

- Mark a component `'use client'` only when it needs state, effects, refs or
  browser APIs.
- Animation that runs every frame (pointer follow, springs) is written
  imperatively with `requestAnimationFrame` and refs, not React state.
  Re-rendering React at 60fps is a bug.
- Every `useEffect` that adds a listener, timer, observer or animation frame
  removes it in its cleanup.
- Respect `prefers-reduced-motion` in any new animation.
- No `mix-blend-mode` or `backdrop-filter` on full-screen layers. They made
  the production site janky once already.

## Styling

- Use the Tailwind theme colours: `satin`, `ink` (`ink-soft`, `ink-muted`),
  `rule`, `signal`. No new hex colours in components; add a token to
  `tailwind.config.js` if one is truly needed.
- Use the shared classes in `app/globals.css` (`.label`, `.display`, `.btn`,
  `.btn-solid`, `.btn-ghost`, `.btn-signal`) before writing new ones.
- Square corners. No `rounded-*` on buttons or cards.
- Every layout works at 375px wide as well as on desktop.

## Logic and tests

- Logic that can run without a browser (parsing, validation, maths, geometry)
  lives in a plain exported function, not inline in a component.
- Such a function gets a vitest test next to it, as `*.test.ts`.
- UI-only changes need no unit test; check them in the browser instead.

## Safety

- Never commit `.env` or any key. New environment variables go in
  `.env.example` with a placeholder value.
- Never log or render a secret, an email address from the form, or a
  visitor's input back into the page without escaping.
- API routes validate their input before using it.

## Accessibility

- Decorative layers (the hand, the crowd, the fog, the eyes) are
  `aria-hidden` and `pointer-events-none`.
- Interactive elements are real `<button>` or `<a>` elements with visible
  focus and a label.
