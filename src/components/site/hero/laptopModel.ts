/*
 * The laptop used by both 3D scenes: the home hero (workstationScene.ts) and the portfolio desk (deskScene.ts).
 * Callers place the group, set hinge.rotation.x to open the lid, and own disposal (traverse the scene, plus keys.dispose()).
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const standard = (color: string, roughness: number, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

export const box = (w: number, h: number, d: number, radius: number) => new RoundedBoxGeometry(w, h, d, 4, radius);

export function solid(geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D) {
  const m = new THREE.Mesh(geometry, material);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function buildLaptop(screenTexture: THREE.Texture) {
  const aluminium = standard("#7d8894", 0.42, 0.75);
  const graphite = standard("#1e293b", 0.5, 0.35);
  const keycap = standard("#273345", 0.7, 0.1);

  const group = new THREE.Group();
  solid(box(4.2, 0.15, 2.8, 0.06), aluminium, group).position.y = 0.085;
  solid(box(3.75, 0.02, 1.5, 0.008), graphite, group).position.set(0, 0.165, -0.38);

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
  group.add(keys);
  solid(box(1.4, 0.012, 0.8, 0.005), standard("#8e99a5", 0.35, 0.7), group).position.set(0, 0.165, 0.88);

  const hinge = new THREE.Group();
  hinge.position.set(0, 0.19, -1.36);
  group.add(hinge);
  solid(box(4.2, 2.74, 0.08, 0.035), aluminium, hinge).position.set(0, 1.37, 0);
  solid(new THREE.PlaneGeometry(4.1, 2.64), standard("#0b1220", 0.3, 0.2), hinge).position.set(0, 1.37, 0.042);
  // WHY: basic material and no tone mapping, because a screen gives off its own light and must stay readable.
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(3.96, 2.475),
    new THREE.MeshBasicMaterial({ map: screenTexture, toneMapped: false }),
  );
  screen.position.set(0, 1.38, 0.045);
  hinge.add(screen);

  return { group, hinge, screen, keys };
}
