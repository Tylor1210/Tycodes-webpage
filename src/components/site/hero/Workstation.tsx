/*
 * The hero visual: still images first, then the live 3D workstation on top of them.
 * Used by Hero.tsx. Loads workstationScene.ts by dynamic import.
 * CONSTRAINT: this file must not import the scene, screens or map data statically (they would join the main bundle).
 * GOTCHA: two still images on purpose. Visitors who will get the animation see its first frame (lid closed), so
 * the swap to 3D does not jump. Reduced motion, no JavaScript and any 3D failure show the finished frame.
 * The .motion-only / .reduced-only classes (index.css and the noscript block in index.html) pick between them.
 */
import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import type { Workstation as Scene } from "./workstationScene";

const ALT =
  "A laptop on a desk showing the four steps of a customer map for service calls, with a phone beside it showing one of the steps.";

function Still({ name, className, priority }: { name: "start" | "final"; className: string; priority?: boolean }) {
  return (
    <picture className={className}>
      <source media="(max-width: 639px)" srcSet={`/hero/workstation-${name}-square.webp`} />
      <img
        src={`/hero/workstation-${name}-wide.webp`}
        alt={ALT}
        width={1200}
        height={900}
        fetchPriority={priority ? "high" : "auto"}
        // WHY: lazy keeps the hidden finished still from downloading for visitors who never see it.
        loading={priority ? "eager" : "lazy"}
        className="absolute inset-0 h-full w-full object-cover"
      />
    </picture>
  );
}

export default function Workstation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let started = false;
    let idle = 0;
    let delay = 0;
    let playDelay = 0;
    const events = ["scroll", "pointerdown", "keydown", "touchstart", "wheel"] as const;

    const fail = () => {
      if (disposed) return;
      setReady(false);
      setFailed(true);
    };

    const start = async () => {
      if (started) return;
      started = true;
      events.forEach((e) => window.removeEventListener(e, start));
      try {
        const [{ createWorkstation }] = await Promise.all([
          import("./workstationScene"),
          // The screens are drawn to a canvas, so the font must be ready before the first frame.
          document.fonts.load("600 72px Inter"),
        ]);
        if (disposed) return;
        sceneRef.current = createWorkstation(canvas, { onLost: fail });
        setReady(true);
        // Let the canvas finish fading in over the matching still before anything moves.
        playDelay = window.setTimeout(() => sceneRef.current?.play(), 500);
      } catch {
        fail();
      }
    };

    // Phones wait for a first touch or scroll. Desktop starts once the page has loaded and gone idle.
    const whenIdle = () => {
      if (window.requestIdleCallback) idle = window.requestIdleCallback(() => void start(), { timeout: 2500 });
      else delay = window.setTimeout(() => void start(), 1200);
    };
    if (window.matchMedia("(pointer: coarse)").matches) {
      events.forEach((e) => window.addEventListener(e, start, { passive: true }));
      if (window.scrollY > 0) void start();
    } else if (document.readyState === "complete") {
      whenIdle();
    } else {
      window.addEventListener("load", whenIdle, { once: true });
    }

    return () => {
      disposed = true;
      events.forEach((e) => window.removeEventListener(e, start));
      window.removeEventListener("load", whenIdle);
      if (idle) window.cancelIdleCallback(idle);
      window.clearTimeout(delay);
      window.clearTimeout(playDelay);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  return (
    <div className="relative aspect-square overflow-hidden rounded-xl bg-[#dde4e8] shadow-[14px_28px_56px_-28px_rgba(15,23,42,0.45)] sm:aspect-[4/3]">
      <Still name="start" priority className={failed ? "hidden" : "motion-only"} />
      <Still name="final" className={failed ? "block" : "reduced-only"} />
      <canvas
        ref={canvasRef}
        aria-hidden
        className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${ready ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      {ready && (
        <button
          type="button"
          onClick={() => sceneRef.current?.play()}
          data-analytics-id="hero-replay"
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white/95 px-3 py-2 text-sm font-medium text-slate-800 hover:border-slate-500"
        >
          <RotateCcw size={14} aria-hidden /> Replay
        </button>
      )}
    </div>
  );
}
