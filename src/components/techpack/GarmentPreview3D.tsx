"use client";

/**
 * The live 3D garment for the tech pack hero: the hoodie model, recoloured, washed, scaled for the fit and
 * decorated with the visitor's placements as it is specified.
 *
 * Performance: frameloop "demand" (a frame renders only when something changes, during a drag or while a short
 * tween settles), "never" while offscreen; DPR capped at 1.5 on phones; colour and wash are uniforms, so a change
 * never recompiles a shader; nothing per-frame goes through React state. three/R3F/drei load only with this chunk.
 * Model: "Classic Black Flame Hoodie" by klir, CC BY 4.0 (credited in the footer and on /credits).
 */
import { Canvas, useFrame, useThree, type RootState } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import * as THREE from "three";
import { DecalGeometry } from "three/examples/jsm/geometries/DecalGeometry.js";
import type { WashId } from "@/content/techpack";
import { makeDecalLook, type DecalLook } from "./decalArt";
import { artInk, type PreviewPlacement, type PreviewSpec } from "./preview";

const MODEL_URL = "/models/hoodie.glb";
useGLTF.preload(MODEL_URL, false, true);

/** One inch in the model's normalised space (garment 1 unit tall; HPS to hem ≈ 29 in on a size L). */
const INCH = 0.0245;
const WASH_INDEX: Record<WashId, number> = { none: 0, acid: 1, mineral: 2, enzyme: 3, distressed: 4 };

export interface TurnRequest {
  angle: number;
  key: number;
}

interface Props {
  spec: PreviewSpec;
  turn: TurnRequest;
  /** False when the preview is offscreen: rendering stops completely. */
  active: boolean;
  reduced: boolean;
  onReady: () => void;
  /** Called when a drag ends, with the side now facing the viewer. */
  onSide: (side: "front" | "back") => void;
  /** DOM callout for the neck label, positioned next to the neck. */
  labelRef: RefObject<HTMLDivElement | null>;
}

/* ---------- animation state (mutated outside React, never stored in React state per frame) ---------- */

interface Anim {
  angle: number;
  goal: number;
  dragging: boolean;
  lastX: number;
  fit: THREE.Vector3;
  fitGoal: THREE.Vector3;
  colour: THREE.Color;
  colourGoal: THREE.Color;
  washFrom: number;
  washTo: number;
  washT: number;
  reduced: boolean;
  showLabel: boolean;
  invalidate: () => void;
}

function createAnim(angle: number, reduced: boolean): Anim {
  return {
    angle: angle - (reduced ? 0 : 0.9),
    goal: angle,
    dragging: false,
    lastX: 0,
    fit: new THREE.Vector3(1, 1, 1),
    fitGoal: new THREE.Vector3(1, 1, 1),
    colour: new THREE.Color("#111111"),
    colourGoal: new THREE.Color("#111111"),
    washFrom: 0,
    washTo: 0,
    washT: 1,
    reduced,
    showLabel: false,
    invalidate: () => {},
  };
}

const wrapPi = (a: number) => THREE.MathUtils.euclideanModulo(a + Math.PI, Math.PI * 2) - Math.PI;

function requestTurn(a: Anim, angle: number) {
  a.goal = a.angle + wrapPi(angle - a.angle);
  if (a.reduced) a.angle = a.goal;
  a.invalidate();
}

function setColour(a: Anim, hex: string) {
  a.colourGoal.set(hex);
  if (a.reduced) a.colour.copy(a.colourGoal);
  a.invalidate();
}

function setWash(a: Anim, wash: WashId) {
  const next = WASH_INDEX[wash];
  if (next === a.washTo) return;
  a.washFrom = a.washT >= 1 ? a.washTo : a.washFrom;
  a.washTo = next;
  a.washT = a.reduced ? 1 : 0;
  a.invalidate();
}

function setFit(a: Anim, fit: PreviewSpec["fit"], drop: boolean) {
  const [x, y, z] =
    fit === "oversized" ? [1.1, 1.03, 1.08] : fit === "boxy" ? [1.12, 0.95, 1.06] : fit === "cropped" ? [1.03, 0.86, 1.0] : [1, 1, 1];
  a.fitGoal.set(x * (drop ? 1.04 : 1), y, z);
  if (a.reduced) a.fit.copy(a.fitGoal);
  a.invalidate();
}

/* ---------- component ---------- */

export default function GarmentPreview3D(props: Props) {
  const { active, reduced } = props;
  const [anim] = useState(() => createAnim(props.turn.angle, reduced));
  const [dpr] = useState(() => Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1.5 : 1.75));

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => dragStart(anim, e);
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => dragMove(anim, e);
  const onPointerEnd = () => {
    if (dragEnd(anim)) props.onSide(Math.cos(anim.angle) >= 0 ? "front" : "back");
  };

  return (
    <div
      className="tpv-canvas"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onLostPointerCapture={onPointerEnd}
    >
      <Canvas
        dpr={dpr}
        frameloop={active ? "demand" : "never"}
        camera={{ fov: 26, position: [0, 0.04, 4.2], near: 0.1, far: 20 }}
        gl={{ antialias: true, alpha: true, powerPreference: "default" }}
        style={{ touchAction: "pan-y pinch-zoom" }}
        onCreated={({ gl, invalidate }) => {
          gl.toneMapping = THREE.NeutralToneMapping;
          gl.toneMappingExposure = 1.0;
          gl.setClearColor(0x000000, 0);
          setInvalidate(anim, invalidate);
        }}
      >
        <Suspense fallback={null}>
          <Scene {...props} anim={anim} />
        </Suspense>
      </Canvas>
    </div>
  );
}

function setInvalidate(a: Anim, fn: () => void) {
  a.invalidate = fn;
}

function dragStart(a: Anim, e: ReactPointerEvent<HTMLDivElement>) {
  if (e.pointerType === "mouse" && e.button !== 0) return;
  a.dragging = true;
  a.lastX = e.clientX;
  e.currentTarget.setPointerCapture(e.pointerId);
}

function dragMove(a: Anim, e: ReactPointerEvent<HTMLDivElement>) {
  if (!a.dragging) return;
  const dx = e.clientX - a.lastX;
  a.lastX = e.clientX;
  a.angle += dx * 0.011;
  a.goal = a.angle;
  a.invalidate();
}

function dragEnd(a: Anim): boolean {
  if (!a.dragging) return false;
  a.dragging = false;
  return true;
}

/* ---------- model ---------- */

const NOISE_GLSL = /* glsl */ `
float acsHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float acsNoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(acsHash(i), acsHash(i + vec2(1.0, 0.0)), f.x), mix(acsHash(i + vec2(0.0, 1.0)), acsHash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float acsFbm(vec2 p) { return 0.6 * acsNoise(p) + 0.3 * acsNoise(p * 2.1) + 0.1 * acsNoise(p * 4.3); }
`;

/**
 * Wash treatments over the base colour (linear space). p = model-local position (-1..1), fr = fresnel,
 * seam = closeness to a stitch line (0..1).
 */
const WASH_GLSL = /* glsl */ `
vec3 acsWash(vec3 c, float mode, vec3 p, float fr, float seam) {
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  if (mode < 0.5) return c;
  if (mode < 1.5) {
    // Acid: marbled light blotches with darker veins.
    float m = acsFbm(p.xy * 4.2 + 1.7 * acsFbm(p.zy * 3.1 + 7.0));
    float bleach = smoothstep(0.43, 0.64, m);
    vec3 pale = c * 0.3 + vec3(0.46, 0.45, 0.43);
    vec3 col = mix(c * 0.82, pale, bleach);
    return col * (1.0 - 0.28 * (1.0 - smoothstep(0.0, 0.04, abs(m - 0.45))));
  }
  if (mode < 2.5) {
    // Mineral: a softer, cloudy fade.
    float cl = acsFbm(p.xy * 1.5 + vec2(p.z * 1.3, 3.0));
    vec3 soft = mix(c, vec3(l), 0.35) * 0.62 + vec3(0.15, 0.148, 0.142);
    return mix(c, soft, 0.3 + 0.6 * smoothstep(0.3, 0.8, cl));
  }
  if (mode < 3.5) {
    // Enzyme: slightly faded, softened colour.
    vec3 soft = mix(c, vec3(l), 0.28) * 0.8 + vec3(0.07, 0.068, 0.064);
    return soft * (0.96 + 0.08 * acsNoise(p.xy * 7.0 + p.z * 3.0));
  }
  // Distressed: worn and lighter at the edges and seams, with abrasion speckle.
  float wear = clamp(seam * 1.1 + fr * 0.6, 0.0, 1.0) * (0.45 + 0.8 * acsNoise(p.xy * 34.0 + p.z * 15.0));
  float speck = smoothstep(0.8, 0.9, acsNoise(p.xy * 110.0 + p.zx * 55.0));
  vec3 pale = c * 0.35 + vec3(0.4, 0.39, 0.37);
  vec3 col = mix(c * 0.9, pale, clamp(wear, 0.0, 1.0) * 0.9);
  return mix(col, pale, speck * 0.45);
}
`;

function createUniforms() {
  return {
    uColor: { value: new THREE.Color("#111111") },
    uWashA: { value: 0 },
    uWashB: { value: 0 },
    uWashT: { value: 1 },
  };
}
type Uniforms = ReturnType<typeof createUniforms>;

function garmentMaterial(source: THREE.MeshStandardMaterial, u: Uniforms): THREE.MeshPhysicalMaterial {
  // A plain knit: the flame print is dropped; the model's rib normal map and roughness carry the fabric grain.
  const mat = new THREE.MeshPhysicalMaterial({
    normalMap: source.normalMap,
    normalScale: new THREE.Vector2(0.9, 0.9),
    roughnessMap: source.roughnessMap,
    roughness: 0.92,
    metalness: 0,
    sheen: 0.6,
    sheenRoughness: 0.75,
    sheenColor: new THREE.Color("#8a857c"),
    side: THREE.DoubleSide,
  });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aSeam;\nvarying vec3 vAcsPos;\nvarying float vAcsSeam;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvAcsPos = position;\nvAcsSeam = aSeam;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vAcsPos; varying float vAcsSeam;
        uniform vec3 uColor; uniform float uWashA; uniform float uWashB; uniform float uWashT;
        ${NOISE_GLSL}
        ${WASH_GLSL}`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        vec3 acsNrm = normalize(vNormal);
        float acsFr = pow(1.0 - abs(dot(acsNrm, normalize(vViewPosition))), 2.2);
        vec3 acsA = acsWash(uColor, uWashA, vAcsPos, acsFr, vAcsSeam);
        vec3 acsB = acsWash(uColor, uWashB, vAcsPos, acsFr, vAcsSeam);
        float acsGrain = 0.95 + 0.09 * acsNoise(vAcsPos.xy * 210.0 + vAcsPos.z * 97.0);
        diffuseColor.rgb = mix(acsA, acsB, uWashT) * acsGrain;`,
      );
  };
  mat.customProgramCacheKey = () => "acs-techpack-garment";
  return mat;
}

interface Parts {
  /** Garment and stitches, each with its transform into the normalised space (centred, 1 unit tall). */
  garment: { geometry: THREE.BufferGeometry; matrix: THREE.Matrix4 };
  stitches: { geometry: THREE.BufferGeometry; matrix: THREE.Matrix4 };
  /** Garment vertex positions in normalised space (for decal projection). */
  posN: Float32Array;
  helper: THREE.Mesh;
  materials: { garment: THREE.MeshPhysicalMaterial; stitches: THREE.MeshStandardMaterial };
  uniforms: Uniforms;
  seamsDone: boolean;
  decalGeometries: Map<string, THREE.BufferGeometry | null>;
  dispose: () => void;
}

function buildParts(scene: THREE.Object3D): Parts {
  scene.updateMatrixWorld(true);
  const meshes: THREE.Mesh[] = [];
  scene.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
  });
  const stitchMesh = meshes.find((m) => /stitch/i.test(m.name));
  const garmentMesh = meshes.find((m) => m !== stitchMesh);
  if (!stitchMesh || !garmentMesh) throw new Error("hoodie.glb: expected a garment mesh and a stitches mesh");

  garmentMesh.geometry.computeBoundingBox();
  const box = garmentMesh.geometry.boundingBox!.clone().applyMatrix4(garmentMesh.matrixWorld);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const unit = 1 / size.y;
  const toN = new THREE.Matrix4().makeScale(unit, unit, unit).multiply(new THREE.Matrix4().makeTranslation(-center.x, -center.y, -center.z));
  const gMatrix = toN.clone().multiply(garmentMesh.matrixWorld);
  const sMatrix = toN.clone().multiply(stitchMesh.matrixWorld);

  const geo = garmentMesh.geometry;
  // Placeholder seam attribute (filled the first time the distressed wash is used).
  if (!geo.getAttribute("aSeam")) geo.setAttribute("aSeam", new THREE.BufferAttribute(new Float32Array(geo.getAttribute("position").count), 1));

  const pos = geo.getAttribute("position");
  const posN = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).applyMatrix4(gMatrix);
    posN[i * 3] = v.x;
    posN[i * 3 + 1] = v.y;
    posN[i * 3 + 2] = v.z;
  }
  const helper = new THREE.Mesh(geo);
  helper.matrixAutoUpdate = false;
  helper.matrix.copy(gMatrix);
  helper.matrixWorld.copy(gMatrix);

  const uniforms = createUniforms();
  const materials = {
    garment: garmentMaterial(garmentMesh.material as THREE.MeshStandardMaterial, uniforms),
    stitches: new THREE.MeshStandardMaterial({ color: "#2a2826", roughness: 0.7, metalness: 0, side: THREE.DoubleSide }),
  };
  const decalGeometries = new Map<string, THREE.BufferGeometry | null>();

  return {
    garment: { geometry: geo, matrix: gMatrix },
    stitches: { geometry: stitchMesh.geometry, matrix: sMatrix },
    posN,
    helper,
    materials,
    uniforms,
    seamsDone: false,
    decalGeometries,
    dispose: () => {
      Object.values(materials).forEach((m) => m.dispose());
      decalGeometries.forEach((g) => g?.dispose());
      decalGeometries.clear();
    },
  };
}

/**
 * Fills the garment's aSeam attribute: 1 on a stitch line, fading to 0 about an inch away. Uses a spatial hash
 * of the stitch vertices; runs once, the first time the distressed wash is chosen.
 */
function computeSeams(parts: Parts): void {
  if (parts.seamsDone) return;
  parts.seamsDone = true;
  const R = 0.028;
  const cell = R;
  const grid = new Map<number, number[]>();
  const key = (x: number, y: number, z: number) => ((x + 512) * 1024 + (y + 512)) * 1024 + (z + 512);
  const sPos = parts.stitches.geometry.getAttribute("position");
  const v = new THREE.Vector3();
  for (let i = 0; i < sPos.count; i += 2) {
    v.fromBufferAttribute(sPos, i).applyMatrix4(parts.stitches.matrix);
    const k = key(Math.floor(v.x / cell), Math.floor(v.y / cell), Math.floor(v.z / cell));
    let list = grid.get(k);
    if (!list) grid.set(k, (list = []));
    list.push(v.x, v.y, v.z);
  }
  const attr = parts.garment.geometry.getAttribute("aSeam") as THREE.BufferAttribute;
  const out = attr.array as Float32Array;
  const p = parts.posN;
  for (let i = 0; i < out.length; i++) {
    const x = p[i * 3]!;
    const y = p[i * 3 + 1]!;
    const z = p[i * 3 + 2]!;
    const cx = Math.floor(x / cell);
    const cy = Math.floor(y / cell);
    const cz = Math.floor(z / cell);
    let best = R * R;
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++)
        for (let dz = -1; dz <= 1; dz++) {
          const list = grid.get(key(cx + dx, cy + dy, cz + dz));
          if (!list) continue;
          for (let j = 0; j < list.length; j += 3) {
            const ex = list[j]! - x;
            const ey = list[j + 1]! - y;
            const ez = list[j + 2]! - z;
            const d = ex * ex + ey * ey + ez * ez;
            if (d < best) best = d;
          }
        }
    out[i] = 1 - Math.sqrt(best) / R;
  }
  attr.needsUpdate = true;
}

/* ---------- placement decals ---------- */

type Dir = "front" | "back" | "left" | "right";
/** Where each zone sits on the model (normalised space; the front faces +z, the wearer's left is +x). */
const ZONE_RAYS: Record<string, { a: number; y: number; dir: Dir; roll?: number; depth: number }> = {
  "left-chest": { a: 0.105, y: 0.19, dir: "front", depth: 0.1 },
  "centre-chest": { a: 0, y: 0.175, dir: "front", depth: 0.12 },
  "full-front": { a: 0, y: 0.045, dir: "front", depth: 0.14 },
  hood: { a: 0, y: 0.31, dir: "back", depth: 0.12 },
  "back-yoke": { a: 0, y: 0.095, dir: "back", depth: 0.1 },
  "full-back": { a: 0, y: -0.1, dir: "back", depth: 0.14 },
  "left-sleeve": { a: -0.04, y: -0.03, dir: "left", roll: 0.2, depth: 0.08 },
  "right-sleeve": { a: -0.04, y: -0.03, dir: "right", roll: -0.2, depth: 0.08 },
};

const DIRS: Record<Dir, THREE.Vector3> = {
  front: new THREE.Vector3(0, 0, 1),
  back: new THREE.Vector3(0, 0, -1),
  left: new THREE.Vector3(1, 0, 0),
  right: new THREE.Vector3(-1, 0, 0),
};

const raycaster = new THREE.Raycaster();

/** Projects a decal for a zone onto the garment. Cached per zone and size. */
function decalGeometry(parts: Parts, p: PreviewPlacement): THREE.BufferGeometry | null {
  const z = ZONE_RAYS[p.zone];
  if (!z) return null;
  const w = Math.round(p.w * 10) / 10;
  const h = Math.round(p.h * 10) / 10;
  const cacheKey = `${p.zone}|${w}|${h}`;
  const cached = parts.decalGeometries.get(cacheKey);
  if (cached !== undefined) return cached;

  const dir = DIRS[z.dir];
  const origin =
    z.dir === "front" || z.dir === "back" ? new THREE.Vector3(z.a, z.y, dir.z * 2) : new THREE.Vector3(dir.x * 2, z.y, z.a);
  raycaster.set(origin, dir.clone().negate());
  const hit = raycaster.intersectObject(parts.helper, false)[0];
  if (!hit) {
    parts.decalGeometries.set(cacheKey, null);
    return null;
  }
  const size = new THREE.Vector3(w * INCH, h * INCH, z.depth);
  // Only the triangles near the decal go through the (allocation-heavy) projection.
  const reach = Math.hypot(size.x, size.y) / 2 + z.depth;
  const sub = nearbyTriangles(parts, hit.point, reach);
  const m = new THREE.Matrix4().lookAt(dir, new THREE.Vector3(), new THREE.Vector3(0, 1, 0));
  if (z.roll) m.multiply(new THREE.Matrix4().makeRotationZ(z.roll));
  const orientation = new THREE.Euler().setFromRotationMatrix(m);
  const proxy = new THREE.Mesh(sub);
  const geometry = new DecalGeometry(proxy, hit.point, orientation, size);
  sub.dispose();
  parts.decalGeometries.set(cacheKey, geometry);
  return geometry;
}

function nearbyTriangles(parts: Parts, centre: THREE.Vector3, reach: number): THREE.BufferGeometry {
  const index = parts.garment.geometry.getIndex();
  const p = parts.posN;
  const r2 = reach * reach;
  const nrm = parts.garment.geometry.getAttribute("normal");
  const normalMatrix = new THREE.Matrix3().getNormalMatrix(parts.garment.matrix);
  const positions: number[] = [];
  const normals: number[] = [];
  const n = new THREE.Vector3();
  const count = index ? index.count : p.length / 3;
  for (let t = 0; t < count; t += 3) {
    const ids = index ? [index.getX(t), index.getX(t + 1), index.getX(t + 2)] : [t, t + 1, t + 2];
    const i0 = ids[0]! * 3;
    const dx = p[i0]! - centre.x;
    const dy = p[i0 + 1]! - centre.y;
    const dz = p[i0 + 2]! - centre.z;
    if (dx * dx + dy * dy + dz * dz > r2) continue;
    for (const id of ids) {
      positions.push(p[id * 3]!, p[id * 3 + 1]!, p[id * 3 + 2]!);
      n.fromBufferAttribute(nrm, id).applyMatrix3(normalMatrix).normalize();
      normals.push(n.x, n.y, n.z);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  return g;
}

interface DecalItem {
  key: string;
  geometry: THREE.BufferGeometry;
  material: THREE.MeshStandardMaterial;
  look: DecalLook;
}

function buildDecals(parts: Parts, placements: PreviewPlacement[], ink: string): DecalItem[] {
  const items: DecalItem[] = [];
  for (const p of placements) {
    const geometry = decalGeometry(parts, p);
    if (!geometry) continue;
    const look = makeDecalLook({
      zone: p.zone,
      n: p.n,
      technique: p.technique,
      aspect: p.w / p.h,
      ink,
      patchText: ink === "#0d0c0b" ? "#f4f2ee" : "#0d0c0b",
    });
    const material = new THREE.MeshStandardMaterial({
      map: look.map,
      bumpMap: look.bump,
      bumpScale: look.bumpScale,
      roughness: look.roughness,
      metalness: look.metalness,
      transparent: true,
      alphaTest: 0.03,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      side: THREE.DoubleSide,
    });
    items.push({ key: `${p.zone}-${p.technique}-${p.w}-${p.h}`, geometry, material, look });
  }
  return items;
}

/* ---------- hang tag and floor ---------- */

function tagTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 200;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#f4f2ee";
    ctx.fillRect(0, 0, 128, 200);
    ctx.fillStyle = "#ffe500";
    ctx.fillRect(0, 0, 128, 46);
    ctx.fillStyle = "#0d0c0b";
    ctx.beginPath();
    ctx.arc(64, 22, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(18, 74, 92, 14);
    ctx.fillRect(18, 100, 64, 8);
    ctx.fillRect(18, 116, 78, 8);
    ctx.fillRect(18, 160, 40, 18);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function shadowTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(0,0,0,0.85)");
    g.addColorStop(0.55, "rgba(0,0,0,0.35)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(c);
}

/* ---------- per-frame ---------- */

interface SceneObjects {
  root: THREE.Group | null;
  spin: THREE.Group | null;
  fit: THREE.Group | null;
  shadow: THREE.Mesh | null;
}

const NECK = new THREE.Vector3(0, 0.36, 0.02);
const STITCH = new THREE.Color();
const WHITE = new THREE.Color(1, 1, 1);
const BLACK = new THREE.Color(0, 0, 0);

/** Advances the tweens and writes them to the scene. Returns true while anything is still moving. */
function tick(state: RootState, delta: number, parts: Parts, o: SceneObjects, a: Anim, label: HTMLDivElement | null): boolean {
  const dt = Math.min(delta, 1 / 30);
  let moving = false;

  if (!a.dragging) {
    const before = a.angle;
    a.angle = a.reduced ? a.goal : THREE.MathUtils.damp(a.angle, a.goal, 5, dt);
    if (Math.abs(a.goal - a.angle) < 0.0005) a.angle = a.goal;
    moving ||= a.angle !== before;
  }
  const fitBefore = a.fit.x + a.fit.y + a.fit.z;
  a.fit.lerp(a.fitGoal, a.reduced ? 1 : 1 - Math.exp(-7 * dt));
  if (a.fit.distanceToSquared(a.fitGoal) < 1e-7) a.fit.copy(a.fitGoal);
  moving ||= a.fit.x + a.fit.y + a.fit.z !== fitBefore;

  const cBefore = a.colour.r + a.colour.g + a.colour.b;
  a.colour.lerp(a.colourGoal, a.reduced ? 1 : 1 - Math.exp(-9 * dt));
  if (Math.abs(a.colour.r - a.colourGoal.r) + Math.abs(a.colour.g - a.colourGoal.g) + Math.abs(a.colour.b - a.colourGoal.b) < 1e-4) a.colour.copy(a.colourGoal);
  moving ||= a.colour.r + a.colour.g + a.colour.b !== cBefore;

  if (a.washT < 1) {
    a.washT = Math.min(1, a.washT + dt * 2.6);
    moving = true;
  }

  const u = parts.uniforms;
  u.uColor.value.copy(a.colour);
  u.uWashA.value = a.washFrom;
  u.uWashB.value = a.washTo;
  u.uWashT.value = a.washT;
  // Tonal thread: a little lighter than dark fabric, a little darker than light fabric.
  const lum = a.colour.r * 0.2126 + a.colour.g * 0.7152 + a.colour.b * 0.0722;
  STITCH.copy(a.colour).lerp(lum > 0.25 ? BLACK : WHITE, lum > 0.25 ? 0.22 : 0.16);
  parts.materials.stitches.color.copy(STITCH);

  if (o.spin) o.spin.rotation.y = a.angle;
  if (o.fit) o.fit.scale.copy(a.fit);

  // Fit the garment into the stage, leaving room for the widest fit so the fit change reads as a change.
  const { width: vw, height: vh } = state.viewport;
  if (o.root) {
    const s = Math.min((vh * 0.84) / 1.04, (vw * 0.9) / 1.12);
    o.root.scale.setScalar(s);
    o.root.position.set(0, 0.02 * vh, 0);
  }
  if (o.shadow) {
    o.shadow.position.y = -0.5 * a.fit.y - 0.01;
    o.shadow.scale.set(0.95 * a.fit.x, 0.32 * a.fit.z, 1);
  }

  // Neck label callout, pinned to the top of the neck.
  if (label && o.root) {
    if (a.showLabel) {
      o.root.updateMatrixWorld();
      const p = NECK.clone().multiply(a.fit).applyMatrix4(o.root.matrixWorld).project(state.camera);
      const x = (p.x * 0.5 + 0.5) * state.size.width;
      const y = (-p.y * 0.5 + 0.5) * state.size.height;
      label.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      label.dataset.on = "true";
    } else {
      label.dataset.on = "false";
    }
  }
  return moving;
}

/* ---------- scene ---------- */

function Scene({ spec, turn, active, reduced, onReady, labelRef, anim }: Props & { anim: Anim }) {
  const gltf = useGLTF(MODEL_URL, false, true);
  const parts = useMemo(() => buildParts(gltf.scene), [gltf.scene]);
  const invalidate = useThree((s) => s.invalidate);
  const [objects] = useState<SceneObjects>(() => ({ root: null, spin: null, fit: null, shadow: null }));
  const [tag] = useState(() => ({ map: tagTexture(), shadow: shadowTexture() }));

  useEffect(() => () => parts.dispose(), [parts]);
  useEffect(() => () => {
    tag.map.dispose();
    tag.shadow.dispose();
  }, [tag]);

  // Two frames after mount the shaders are compiled and the first frame is on screen.
  useEffect(() => {
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => onReady());
    });
    return () => cancelAnimationFrame(id);
  }, [onReady]);

  useEffect(() => {
    if (active) invalidate();
  }, [active, invalidate]);
  useEffect(() => setReduced(anim, reduced), [anim, reduced]);
  useEffect(() => requestTurn(anim, turn.angle), [anim, turn.angle, turn.key]);
  useEffect(() => setColour(anim, spec.colour), [anim, spec.colour]);
  useEffect(() => setFit(anim, spec.fit, spec.drop), [anim, spec.fit, spec.drop]);
  useEffect(() => {
    if (spec.wash === "distressed") computeSeams(parts);
    setWash(anim, spec.wash);
  }, [anim, parts, spec.wash]);
  useEffect(() => setLabel(anim, spec.neckLabel === "woven" || spec.neckLabel === "printed"), [anim, spec.neckLabel]);

  // Decals: rebuilt only when the placements (zone, technique, size) or the ink colour change.
  const ink = artInk(spec.colour);
  const placementsKey = JSON.stringify(spec.placements);
  const decals = useMemo(
    () => buildDecals(parts, JSON.parse(placementsKey) as PreviewPlacement[], ink),
    [parts, placementsKey, ink],
  );
  useEffect(() => {
    invalidate();
    return () =>
      decals.forEach((d) => {
        d.material.dispose();
        d.look.dispose();
      });
  }, [decals, invalidate]);

  useFrame((state, delta) => {
    if (tick(state, delta, parts, objects, anim, labelRef.current)) state.invalidate();
  });

  const { garment, stitches, materials } = parts;
  return (
    <>
      {/* Soft studio light on ink: a warm-white key and fill, neutral back light, and a thin yellow rim. */}
      <ambientLight intensity={0.3} />
      <directionalLight position={[2.4, 2.6, 3.6]} intensity={1.9} color="#fffaf2" />
      <directionalLight position={[-3, 0.8, 2.4]} intensity={0.6} color="#f4f2ee" />
      <directionalLight position={[2.8, 1.2, -2.6]} intensity={1.0} color="#f4f2ee" />
      <directionalLight position={[-2.8, 1.4, -2.2]} intensity={0.7} color="#ffe500" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={1.2} position={[0, 3, 2]} scale={[6, 2, 1]} rotation-x={Math.PI / 2.4} />
        <Lightformer form="rect" intensity={0.6} position={[-4, 0.5, 1]} scale={[2, 4, 1]} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={0.5} position={[4, 0.5, 1]} scale={[2, 4, 1]} rotation-y={-Math.PI / 2} />
        <Lightformer form="ring" intensity={0.25} color="#ffe500" position={[-3.5, 0.5, -2.5]} scale={1.2} />
      </Environment>
      <group ref={(g) => setObject(objects, "root", g)}>
        <mesh ref={(m) => setObject(objects, "shadow", m)} rotation-x={-Math.PI / 2} renderOrder={-1}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={tag.shadow} transparent depthWrite={false} opacity={0.75} color="#000000" />
        </mesh>
        <group ref={(g) => setObject(objects, "spin", g)}>
          <group ref={(g) => setObject(objects, "fit", g)}>
            <group matrixAutoUpdate={false} matrix={garment.matrix}>
              <mesh geometry={garment.geometry} material={materials.garment} />
            </group>
            <group matrixAutoUpdate={false} matrix={stitches.matrix}>
              <mesh geometry={stitches.geometry} material={materials.stitches} />
            </group>
            {decals.map((d) => (
              <mesh key={d.key} geometry={d.geometry} material={d.material} renderOrder={1} />
            ))}
            {spec.hangTag && (
              <group position={[0.205, -0.37, 0.118]} rotation={[0.05, -0.35, 0.12]}>
                <mesh position={[0, -0.016, 0]}>
                  <boxGeometry args={[0.0018, 0.032, 0.0018]} />
                  <meshStandardMaterial color="#0d0c0b" roughness={0.8} />
                </mesh>
                <mesh position={[0, -0.068, 0]}>
                  <planeGeometry args={[0.046, 0.072]} />
                  <meshStandardMaterial map={tag.map} roughness={0.75} side={THREE.DoubleSide} />
                </mesh>
              </group>
            )}
          </group>
        </group>
      </group>
    </>
  );
}

function setObject<K extends keyof SceneObjects>(o: SceneObjects, k: K, v: SceneObjects[K]) {
  o[k] = v;
}

function setReduced(a: Anim, reduced: boolean) {
  a.reduced = reduced;
}

function setLabel(a: Anim, on: boolean) {
  a.showLabel = on;
  a.invalidate();
}
