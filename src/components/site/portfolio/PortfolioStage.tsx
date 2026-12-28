/*
 * The 3D desk behind the opening and the four project chapters on /portfolio.
 * Used by src/pages/Portfolio.tsx. Loads deskScene.ts by dynamic import so three.js stays out of the main bundle.
 * GOTCHA: until the first live frame is drawn (and for good with reduced motion, no JavaScript or a WebGL failure)
 * the stage is a plain still that scrolls away, and each chapter shows its own screenshot. The live state only changes
 * `position` and hides those screenshots, so the page never shifts when it arrives.
 */
import { useEffect, useRef, type RefObject } from "react";
import { PROJECTS } from "@/data/portfolio";
import type { DeskScene } from "./deskScene";

interface Props {
  /** Wrapper that gets data-live="true" while the 3D scene is running. */
  rootRef: RefObject<HTMLDivElement | null>;
  /** Element holding the four chapters. Its position drives the scene. */
  chaptersRef: RefObject<HTMLDivElement | null>;
}

export default function PortfolioStage({ rootRef, chaptersRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    const chapters = chaptersRef.current;
    if (!canvas || !root || !chapters || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let started = false;
    let scene: DeskScene | null = null;
    let idle = 0;
    let delay = 0;
    const events = ["scroll", "pointerdown", "keydown", "touchstart", "wheel"] as const;

    const update = () => {
      if (!scene) return;
      const rect = chapters.getBoundingClientRect();
      const vh = window.innerHeight;
      // On phones the stage covers the top of the screen, so the chapter being read sits lower.
      const readingLine = vh * (window.innerWidth < 1024 ? 0.7 : 0.5);
      scene.set({
        intro: Math.min(1, Math.max(0, (vh - rect.top) / vh)),
        progress: (readingLine - rect.top) / rect.height,
      });
    };

    const stop = () => {
      delete root.dataset.live;
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      scene?.dispose();
      scene = null;
    };

    const start = async () => {
      if (started) return;
      started = true;
      events.forEach((e) => window.removeEventListener(e, start));
      try {
        const { createDeskScene } = await import("./deskScene");
        const created = await createDeskScene(canvas, { images: PROJECTS.map((p) => p.image), onLost: stop });
        if (disposed) return created.dispose();
        scene = created;
        update();
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        root.dataset.live = "true";
      } catch {
        stop();
      }
    };

    // Same rule as the home hero: idle after load on desktop, first interaction on touch.
    const whenIdle = () => {
      if (window.requestIdleCallback) idle = window.requestIdleCallback(() => void start(), { timeout: 2500 });
      else delay = window.setTimeout(() => void start(), 1200);
    };
    if (window.matchMedia("(pointer: coarse)").matches) {
      events.forEach((e) => window.addEventListener(e, start, { passive: true }));
      if (window.scrollY > 0) void start();
    } else if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });

    return () => {
      disposed = true;
      events.forEach((e) => window.removeEventListener(e, start));
      window.removeEventListener("load", whenIdle);
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(delay);
      stop();
    };
  }, [rootRef, chaptersRef]);

  return (
    <div className="portfolio-stage relative top-14 z-10 h-[38svh] overflow-hidden bg-[#0b1117] lg:z-0 lg:h-[calc(100svh-3.5rem)]">
      <picture>
        <source media="(max-width: 1023px)" srcSet="/portfolio/desk-phone.webp" />
        <img
          src="/portfolio/desk-wide.webp"
          alt="A laptop on a dark desk, its screen showing Job Fit Agent."
          width={1600}
          height={900}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </picture>
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-500" />
      {/* Darkens the side the text sits on. It falls away from the light, so it still reads as one light source. */}
      <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-r from-[#0b1117] via-[#0b1117]/70 via-35% to-transparent to-60% lg:block" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0b1117] to-transparent lg:h-32" />
    </div>
  );
}
