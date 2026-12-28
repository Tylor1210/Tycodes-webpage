/*
 * What the hero workstation shows: the screen content, the animation timeline and the 2D drawing used as
 * screen textures. Imported only by workstationScene.ts (and tests), so it stays out of the home bundle.
 * CONSTRAINT: screens show only step titles, step kinds and descriptions from the customer map data.
 * No tool names, prices, states or numbers about results.
 */
import { BUSINESS_TYPES, STAGE_KIND_LABEL } from "@/data/workflowMap";

export interface HeroStep {
  title: string;
  kind: string;
  description: string;
}

const TYPE = BUSINESS_TYPES.find((t) => t.id === "jobs")!;

export function heroSteps(): HeroStep[] {
  return TYPE.stages.map((s) => ({ title: s.title, kind: STAGE_KIND_LABEL[s.kind], description: s.description }));
}

/** Which step the phone shows (index into heroSteps). */
const PHONE_STEP = 1;

const LID_MS = 1400;
const FIRST_STEP_MS = 1550;
const STEP_GAP_MS = 450;
const PHONE_MS = 3400;
export const SEQUENCE_MS = 4200;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** lid: 0 closed to 1 open. steps: how many cards are on screen. phone: 0 dark to 1 lit. */
export function timeline(ms: number): { lid: number; steps: number; phone: number } {
  const count = heroSteps().length;
  return {
    lid: easeInOut(clamp01(ms / LID_MS)),
    steps: ms < FIRST_STEP_MS ? 0 : Math.min(count, Math.floor((ms - FIRST_STEP_MS) / STEP_GAP_MS) + 1),
    phone: easeInOut(clamp01((ms - PHONE_MS) / (SEQUENCE_MS - PHONE_MS))),
  };
}

/* ---------- drawing ---------- */

const INK = "#0f172a";
const MUTED = "#475569";
const TEAL = "#0f766e";
const font = (weight: number, px: number) => `${weight} ${px}px Inter, system-ui, sans-serif`;

/** Draw wrapped text and return the y below the last line. */
function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number) {
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else {
      line = next;
    }
  }
  ctx.fillText(line, x, y);
  return y + lineHeight;
}

function card(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 20);
}

/** Laptop screen, designed for a 1600 x 1000 canvas: the first `shown` steps as a two by two map. */
export function drawLaptop(ctx: CanvasRenderingContext2D, shown: number) {
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(0, 0, 1600, 1000);

  ctx.fillStyle = INK;
  ctx.font = font(600, 64);
  ctx.fillText(TYPE.label, 60, 108);
  ctx.fillStyle = TEAL;
  ctx.fillRect(60, 140, 120, 10);

  heroSteps().forEach((step, i) => {
    const x = 60 + (i % 2) * 760;
    const y = 200 + Math.floor(i / 2) * 385;
    card(ctx, x, y, 720, 345);
    if (i >= shown) {
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 4;
      ctx.stroke();
      return;
    }
    const newest = i === shown - 1 && shown < heroSteps().length;
    ctx.fillStyle = newest ? TEAL : "#ffffff";
    ctx.fill();
    ctx.strokeStyle = newest ? TEAL : "#cbd5e1";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = newest ? "#ccfbf1" : TEAL;
    ctx.font = font(600, 44);
    ctx.fillText(`Step ${i + 1}`, x + 44, y + 76);
    ctx.fillStyle = newest ? "#ffffff" : INK;
    ctx.font = font(600, 76);
    wrap(ctx, step.title, x + 44, y + 166, 632, 84);
    ctx.fillStyle = newest ? "#ccfbf1" : MUTED;
    ctx.font = font(500, 40);
    ctx.fillText(step.kind, x + 44, y + 308);
  });
}

/** Phone screen, designed for a 600 x 1200 canvas: the detail of one step. */
export function drawPhone(ctx: CanvasRenderingContext2D) {
  const step = heroSteps()[PHONE_STEP];
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 600, 1200);
  ctx.fillStyle = TEAL;
  ctx.fillRect(0, 0, 600, 26);

  ctx.font = font(600, 40);
  ctx.fillText(`Step ${PHONE_STEP + 1}`, 52, 170);
  ctx.fillStyle = INK;
  ctx.font = font(600, 72);
  let y = wrap(ctx, step.title, 52, 270, 500, 82);

  ctx.fillStyle = TEAL;
  card(ctx, 52, y - 20, 420, 80);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = font(600, 36);
  ctx.fillText(step.kind, 82, y + 33);

  ctx.fillStyle = MUTED;
  ctx.font = font(400, 44);
  y = wrap(ctx, step.description, 52, y + 160, 496, 66);
}
