/*
 * The 3D workstation in the home hero: studio wall, desk, a laptop with a hinged lid and a phone on a stand.
 * Loaded by dynamic import from Workstation.tsx only, so three.js stays out of the main bundle.
 * Depends on screens.ts for screen content and timing.
 * CONSTRAINT: one key light, from the upper left. Anything that fakes light (the wall falloff) must agree with it.
 * CONSTRAINT: no constant render loop. A frame is drawn only while something is changing and the canvas is visible.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { SEQUENCE_MS, drawLaptop, drawPhone, timeline } from "./screens";

export interface Workstation {
  /** Run the opening sequence from the start. */
  play(): void;
  /** Draw one moment of the sequence immediately (used to capture the still images). */
  showAt(ms: number): void;
  dispose(): void;
}

const LID_CLOSED = Math.PI / 2;
const LID_OPEN = -0.2;
const TARGET = new THREE.Vector3(0.45, 1.12, 0);
const VIEW_DIRECTION = new THREE.Vector3(0, 0.27, 1).normalize();

function canvasTexture(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return { ctx, texture };
}

/** Studio wall paint: brightest at the upper left, to match the key light. */
function wallTexture() {
  const { ctx, texture } = canvasTexture(512, 512);
  const glow = ctx.createRadialGradient(110, 90, 20, 150, 140, 520);
  glow.addColorStop(0, "#ffffff");
  glow.addColorStop(0.55, "#e6ecef");
  glow.addColorStop(1, "#c9d3d9");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 512, 512);
  return texture;
}

export function createWorkstation(canvas: HTMLCanvasElement, { onLost }: { onLost: () => void }): Workstation {
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#dde4e8");
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04);
  scene.environment = env.texture;
  // WHY: the environment is only for soft metal reflections. Kept low so the key light stays the one light.
  scene.environmentIntensity = 0.35;

  const camera = new THREE.PerspectiveCamera(30, 4 / 3, 0.1, 60);

  scene.add(new THREE.HemisphereLight("#ffffff", "#9aa8b2", 0.9));
  const key = new THREE.DirectionalLight("#ffffff", 2.1);
  key.position.set(-5, 8, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 24 });
  key.shadow.bias = -0.0004;
  key.shadow.radius = 6;
  scene.add(key);

  const standard = (color: string, roughness: number, metalness = 0) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const aluminium = standard("#7d8894", 0.42, 0.75);
  const graphite = standard("#1e293b", 0.5, 0.35);
  const keycap = standard("#273345", 0.7, 0.1);
  const deskTop = standard("#b9c5cd", 0.78);
  const deskFront = standard("#8796a1", 0.85);
  const deskEdge = standard("#334155", 0.6, 0.2);
  const teal = standard("#0f766e", 0.45, 0.2);

  const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], parent: THREE.Object3D = scene) => {
    const m = new THREE.Mesh(geometry, material);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const box = (w: number, h: number, d: number, radius: number) => new RoundedBoxGeometry(w, h, d, 4, radius);

  // Far: the studio wall.
  const wall = mesh(new THREE.PlaneGeometry(26, 15), new THREE.MeshStandardMaterial({ map: wallTexture(), roughness: 1 }));
  wall.position.set(0, 4.5, -3.4);
  wall.castShadow = false;

  // Desk: pale top, a dark lip and a front face below it. The lip is the closest layer.
  mesh(box(15, 0.3, 5.5, 0.04), deskTop).position.set(0, -0.15, -0.65);
  mesh(box(15, 0.13, 0.12, 0.03), deskEdge).position.set(0, -0.065, 2.14);
  mesh(box(15, 2.4, 0.1, 0.03), deskFront).position.set(0, -1.33, 2.08);

  // Mid: the laptop.
  const laptop = new THREE.Group();
  laptop.position.set(-0.35, 0, -0.1);
  laptop.rotation.y = 0.12;
  scene.add(laptop);
  mesh(box(4.2, 0.15, 2.8, 0.06), aluminium, laptop).position.y = 0.085;
  const deck = mesh(box(3.75, 0.02, 1.5, 0.008), graphite, laptop);
  deck.position.set(0, 0.165, -0.38);

  const COLS = 14;
  const ROWS = 5;
  const keys = new THREE.InstancedMesh(box(0.22, 0.035, 0.22, 0.012), keycap, COLS * ROWS);
  const slot = new THREE.Object3D();
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      slot.position.set((c - (COLS - 1) / 2) * 0.26, 0.19, -0.92 + r * 0.27);
      slot.updateMatrix();
      keys.setMatrixAt(r * COLS + c, slot.matrix);
    }
  }
  keys.castShadow = true;
  keys.receiveShadow = true;
  laptop.add(keys);
  mesh(box(1.4, 0.012, 0.8, 0.005), standard("#8e99a5", 0.35, 0.7), laptop).position.set(0, 0.165, 0.88);

  const hinge = new THREE.Group();
  hinge.position.set(0, 0.19, -1.36);
  laptop.add(hinge);
  mesh(box(4.2, 2.74, 0.08, 0.035), aluminium, hinge).position.set(0, 1.37, 0);
  const bezel = mesh(new THREE.PlaneGeometry(4.1, 2.64), standard("#0b1220", 0.3, 0.2), hinge);
  bezel.position.set(0, 1.37, 0.042);
  const laptopScreen = canvasTexture(1600, 1000);
  // WHY: basic material and no tone mapping, because a screen gives off its own light and must stay readable.
  const laptopGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(3.96, 2.475),
    new THREE.MeshBasicMaterial({ map: laptopScreen.texture, toneMapped: false }),
  );
  laptopGlass.position.set(0, 1.38, 0.045);
  hinge.add(laptopGlass);

  // Close: the phone on its stand, in front of the laptop.
  const phone = new THREE.Group();
  phone.position.set(2.2, 0, 1.35);
  phone.rotation.y = -0.34;
  scene.add(phone);
  mesh(box(0.8, 0.12, 0.5, 0.04), teal, phone).position.y = 0.06;
  const handset = new THREE.Group();
  handset.position.set(0, 0.1, 0);
  handset.rotation.x = -0.16;
  phone.add(handset);
  mesh(box(0.98, 1.96, 0.09, 0.044), graphite, handset).position.y = 0.98;
  const phoneScreen = canvasTexture(600, 1200);
  const phoneMaterial = new THREE.MeshBasicMaterial({ map: phoneScreen.texture, toneMapped: false });
  const phoneGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.8), phoneMaterial);
  phoneGlass.position.set(0, 0.98, 0.047);
  handset.add(phoneGlass);
  drawPhone(phoneScreen.ctx);
  phoneScreen.texture.needsUpdate = true;

  /* ---------- state and rendering ---------- */

  let shownSteps = -1;
  let startedAt: number | null = null;
  let frame = 0;
  let visible = true;
  let disposed = false;
  let distance = 11;
  const pointer = new THREE.Vector2();
  const eased = new THREE.Vector2();

  const apply = (ms: number) => {
    const t = timeline(ms);
    hinge.rotation.x = LID_CLOSED + (LID_OPEN - LID_CLOSED) * t.lid;
    if (t.steps !== shownSteps) {
      shownSteps = t.steps;
      drawLaptop(laptopScreen.ctx, t.steps);
      laptopScreen.texture.needsUpdate = true;
    }
    // GOTCHA: this multiplies in linear light, so "off" has to be tiny or the text still reads on the dark screen.
    phoneMaterial.color.setScalar(0.004 + 0.996 * t.phone);
  };

  const draw = () => {
    camera.position.copy(VIEW_DIRECTION).multiplyScalar(distance).add(TARGET);
    camera.position.x += eased.x * 0.45;
    camera.position.y += eased.y * 0.2;
    camera.lookAt(TARGET);
    renderer.render(scene, camera);
  };

  const tick = (now: number) => {
    frame = 0;
    let again = false;
    if (startedAt !== null) {
      const ms = now - startedAt;
      apply(ms);
      if (ms < SEQUENCE_MS) again = true;
      else startedAt = null;
    }
    eased.lerp(pointer, 0.08);
    if (eased.distanceTo(pointer) > 0.002) again = true;
    draw();
    if (again) request();
  };
  const request = () => {
    if (!frame && visible && !disposed && !document.hidden) frame = requestAnimationFrame(tick);
  };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Fit a fixed width of the desk. Squarer stages frame tighter so the screen text stays readable.
    const width = camera.aspect < 1.15 ? 5.7 : 6.6;
    distance = Math.max(8, width / 2 / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect));
    camera.updateProjectionMatrix();
    draw();
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = canvas.getBoundingClientRect();
    pointer.set((e.clientX - r.left) / r.width - 0.5, 0.5 - (e.clientY - r.top) / r.height);
    request();
  };
  const onPointerLeave = () => {
    pointer.set(0, 0);
    request();
  };
  const onContextLost = (e: Event) => {
    e.preventDefault();
    onLost();
  };
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerleave", onPointerLeave);
  canvas.addEventListener("webglcontextlost", onContextLost);
  document.addEventListener("visibilitychange", request);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  const viewObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) request();
    else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  });
  viewObserver.observe(canvas);

  apply(0);
  resize();

  return {
    play() {
      startedAt = performance.now();
      apply(0);
      request();
    },
    showAt(ms) {
      startedAt = null;
      apply(ms);
      resize();
    },
    dispose() {
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      viewObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      document.removeEventListener("visibilitychange", request);
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const material of Array.isArray(o.material) ? o.material : [o.material]) {
          (material as THREE.MeshStandardMaterial).map?.dispose();
          material.dispose();
        }
      });
      keys.dispose();
      room.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
