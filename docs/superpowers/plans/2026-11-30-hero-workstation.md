# Workstation Hero Implementation Plan

> **For agentic workers:** use superpowers:executing-plans, task by task.

**Goal:** Replace the home hero with a headline, the audit form and an animated 3D workstation.

**Spec:** `docs/superpowers/specs/2026-11-30-hero-workstation-design.md`

**Tech:** React 19, three.js (installed), vitest. No new dependencies, no downloaded models.

## Global constraints
- Home hero only. Do not change the audit flow, customer map logic, routes or SEO metadata.
- The audit form stays a plain GET to `/audit?domain=&platform=`.
- Screens show only step titles, step kinds and step descriptions from `src/data/workflowMap.ts`.
- three.js and the map data load by dynamic import only. Inter only, teal only, no em dashes in copy.
- Server render and first client render must match. No push, merge or deploy.

## Review focus
Reduced motion keeps the still image. No WebGL or a failed import keeps the still image. Phone width has
no sideways scroll. Rendering stops when idle or off screen. Leaving the home page disposes the scene.

### Task 1: Screen content (tested)
**Files:** create `src/components/site/hero/screens.ts` and `screens.test.ts`.
**Produces:** `heroSteps(): { title: string; kind: string; description: string }[]` (the `jobs` type's stages,
kind as its user facing label); `timeline(ms): { lid: number; steps: number; phone: number }` with lid and
phone in 0..1 and steps the count shown; `SEQUENCE_MS`; `drawLaptop(ctx, w, h, shown)`; `drawPhone(ctx, w, h, on)`.
- [ ] Failing tests: four steps with the data's titles and no tool names; timeline at 0 is closed, 0 steps,
      phone 0; at `SEQUENCE_MS` and beyond is 1, 4, 1; values never go backwards.
- [ ] Implement, run `npm test`.

### Task 2: Scene
**Files:** create `src/components/site/hero/workstationScene.ts`.
**Produces:** `createWorkstation(canvas: HTMLCanvasElement, opts: { onLost(): void }): { play(): void; showFinal(): void; dispose(): void }`.
Studio wall, desk, laptop with hinged lid, phone, a close foreground edge; one directional key light from the
upper left with shadows plus ambient fill; pixel ratio capped at 2; renders only while animating, on resize or
pointer parallax; stops when off screen or hidden; narrow canvases frame the screen tighter.

### Task 3: React wrapper and hero
**Files:** create `src/components/site/hero/Workstation.tsx`; modify `Hero.tsx`, `PageShell.tsx`
(`glow?: boolean`, default true), `Home.tsx` (`glow={false}`); add `public/hero-workstation.webp`.
- [ ] Still image always rendered; canvas fades in over it. Reduced motion never imports the scene.
      Desktop loads at idle after `load`; coarse pointers on first touch or scroll. Replay button.
- [ ] Hero: larger headline, form as the only primary button, booking as a text link, caption to `/workflow-map`.
- [ ] Capture the still image from the finished scene.

### Task 4: Verify
`npm test`, `npm run typecheck`, `npx eslint src`, `npm run build`; browser at desktop and 375px, reduced
motion, forced WebGL failure, console on the built page; Lighthouse before and after if the tool is available.
