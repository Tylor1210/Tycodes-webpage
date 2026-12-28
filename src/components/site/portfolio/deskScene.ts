/*
 * The dark desk scene on /portfolio: wall, desk and one laptop whose screen shows the project being read.
 * Loaded by dynamic import from PortfolioStage.tsx only. Shares laptopModel.ts with the home hero.
 * CONSTRAINT: one key light, from the upper left. The wall falloff must agree with it.
 * CONSTRAINT: no constant render loop. Frames are drawn only while the camera is still catching up.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { box, buildLaptop, solid, standard } from "../hero/laptopModel";
import { stageAt } from "./stage";

export interface DeskScene {
  /** intro: 0 at the top of the page, 1 once the chapters fill the screen. progress: 0 to 1 through the chapters. */
  set(state: { intro: number; progress: number }): void;
  dispose(): void;
}

const LAPTOP_WIDTH = 4.2;
const TARGET = new THREE.Vector3(0, 1.3, -0.4);
const mix = THREE.MathUtils.lerp;

/** Wall lit from the upper left, fading to the page color. */
function wallTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 288;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(190, 60, 10, 190, 60, 380);
  g.addColorStop(0, "#5b7384");
  g.addColorStop(0.45, "#2b3a46");
  g.addColorStop(1, "#111a22");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 288);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export async function createDeskScene(
  canvas: HTMLCanvasElement,
  { images, onLost }: { images: string[]; onLost: () => void },
): Promise<DeskScene> {
  const loader = new THREE.TextureLoader();
  const textures = await Promise.all(images.map((src) => loader.loadAsync(src)));
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  for (const t of textures) {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    renderer.initTexture(t); // Upload now, so the first crossfade does not stutter.
  }

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0b1117");
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.16;

  const key = new THREE.DirectionalLight("#ffffff", 3.4);
  key.position.set(-5, 8, 5);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(coarse ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 24 });
  key.shadow.bias = -0.0004;
  key.shadow.radius = 6;
  scene.add(key);

  // Far: the wall. Mid: the laptop on the desk. Close: the front edge of the desk.
  const wall = solid(
    new THREE.PlaneGeometry(34, 19),
    new THREE.MeshStandardMaterial({ map: wallTexture(), roughness: 1 }),
    scene,
  );
  wall.position.set(0, 4.5, -4.2);
  wall.castShadow = false;
  solid(box(30, 0.3, 6.4, 0.04), standard("#25323d", 0.62, 0.1), scene).position.set(0, -0.15, -1);
  solid(box(30, 0.12, 0.12, 0.03), standard("#0f766e", 0.5, 0.2), scene).position.set(0, -0.06, 2.24);
  solid(box(30, 3, 0.1, 0.03), standard("#141d26", 0.85), scene).position.set(0, -1.62, 2.18);

  const { group: laptop, hinge, screen, keys } = buildLaptop(textures[0]);
  hinge.rotation.x = -0.2;
  scene.add(laptop);
  // The next project's screen sits just in front of the current one and fades in.
  const nextMaterial = new THREE.MeshBasicMaterial({ map: textures[0], toneMapped: false, transparent: true, opacity: 0 });
  const next = new THREE.Mesh(screen.geometry, nextMaterial);
  next.position.copy(screen.position);
  next.position.z += 0.002;
  hinge.add(next);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const goal = { intro: 0, dolly: 0, px: 0, py: 0 };
  const now = { ...goal };
  let wide = true;
  let frame = 0;
  let last = 0;
  let disposed = false;

  const draw = () => {
    // Share of the stage width the laptop fills, from the opening to the last chapter.
    const share = wide ? mix(0.36, 0.44, now.intro) + 0.04 * now.dolly : mix(0.6, 0.8, now.intro);
    const reach = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // The second value keeps the whole laptop inside short, wide stages.
    const distance = Math.max(LAPTOP_WIDTH / (share * camera.aspect * reach), 3.5 / reach);
    const yaw = mix(-0.5, mix(-0.3, 0.26, now.dolly), now.intro) + now.px * 0.08;
    const pitch = mix(0.27, 0.13, now.intro) + now.py * 0.04;
    camera.position
      .set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
      .multiplyScalar(distance)
      .add(TARGET);
    camera.lookAt(TARGET);
    renderer.render(scene, camera);
  };

  const tick = (time: number) => {
    frame = 0;
    // Frame rate independent easing, so 60Hz and 120Hz screens feel the same.
    const k = 1 - Math.exp(-Math.min(64, time - last || 16) / 110);
    last = time;
    let moving = false;
    for (const name of ["intro", "dolly", "px", "py"] as const) {
      now[name] += (goal[name] - now[name]) * k;
      if (Math.abs(goal[name] - now[name]) > 0.0005) moving = true;
      else now[name] = goal[name];
    }
    draw();
    if (moving) request();
  };
  const request = () => {
    if (!frame && !disposed) frame = requestAnimationFrame(tick);
  };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h || disposed) return;
    renderer.setSize(w, h, false);
    wide = window.innerWidth >= 1024;
    camera.aspect = w / h;
    // Desktop text sits on the left, so slide the view until the laptop is centered in the right part.
    if (wide) camera.setViewOffset(w, h, -w * 0.21, 0, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    draw();
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    goal.px = (e.clientX / window.innerWidth) * 2 - 1;
    goal.py = 1 - (e.clientY / window.innerHeight) * 2;
    request();
  };
  const onContextLost = (e: Event) => {
    e.preventDefault();
    onLost();
  };
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  canvas.addEventListener("webglcontextlost", onContextLost);
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  resize();

  return {
    set({ intro, progress }) {
      const state = stageAt(progress, textures.length);
      goal.intro = intro;
      goal.dolly = state.dolly;
      const following = textures[Math.min(state.index + 1, textures.length - 1)];
      const current = screen.material as THREE.MeshBasicMaterial;
      if (current.map !== textures[state.index]) current.map = textures[state.index];
      if (nextMaterial.map !== following) nextMaterial.map = following;
      nextMaterial.opacity = state.blend;
      request();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        const material = o.material as THREE.MeshStandardMaterial;
        material.map?.dispose();
        material.dispose();
      });
      textures.forEach((t) => t.dispose());
      keys.dispose();
      room.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
