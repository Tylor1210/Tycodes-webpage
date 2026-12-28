/** Maps scroll progress through the Work section to what the 3D stage shows. Used by PortfolioStage.tsx. */
export interface StageState {
  /** Chapter on screen. */
  index: number;
  /** 0 to 1: crossfade from this chapter's screen to the next one. */
  blend: number;
  /** 0 to 1: how far the camera has moved in. */
  dolly: number;
}

const FADE = 0.2;

export function stageAt(progress: number, count: number): StageState {
  const p = Math.min(1, Math.max(0, progress));
  const position = p * count;
  const index = Math.min(count - 1, Math.floor(position));
  const within = position - index;
  const blend = index === count - 1 ? 0 : Math.max(0, (within - (1 - FADE)) / FADE);
  return { index, blend, dolly: p };
}
