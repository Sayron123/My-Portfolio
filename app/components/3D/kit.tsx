"use client";

import type { ThreeElements } from "@react-three/fiber";
import type { ReactNode } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { LIGHT, type V3 } from "./vinyl";

/**
 * The kit: shapes and matte paint that every scene shares.
 * Geometries and materials are cached, so switching scenes doesn't rebuild them.
 */

export type { V3 };

// ── cache ──────────────────────────────────────────────────────────────

const geometries = new Map<string, THREE.BufferGeometry>();
const materials = new Map<string, THREE.Material>();

export function cached(key: string, make: () => THREE.BufferGeometry) {
  let g = geometries.get(key);
  if (!g) geometries.set(key, (g = make()));
  return g;
}

export function cachedMaterial<T extends THREE.Material>(key: string, make: () => T) {
  let m = materials.get(key);
  if (!m) materials.set(key, (m = make()));
  return m as T;
}

// ── paint ──────────────────────────────────────────────────────────────

/**
 * Props skip tone mapping and are scaled to the light instead, so pale floors and fabrics keep
 * their colour under the bright studio light the figure needs.
 */
const matte = (color: string, map: THREE.Texture | null = null) =>
  new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(1 / LIGHT.white), map, roughness: 0.8, toneMapped: false });

export const painted = (color: string) => cachedMaterial(`paint:${color}`, () => matte(color));

/** A drawing on a matte surface. */
export const printed = (map: THREE.Texture) =>
  cachedMaterial(`map:${map.uuid}`, () => matte("#ffffff", map));

/** Unlit colour, for screens and other things that glow. */
const glowing = (color: string) => cachedMaterial(`flat:${color}`, () => new THREE.MeshBasicMaterial({ color, toneMapped: false }));

// ── the building blocks ────────────────────────────────────────────────

const noRaycast = () => null;

type PartProps = Omit<ThreeElements["mesh"], "geometry" | "material" | "args"> & {
  geo: THREE.BufferGeometry;
  color?: string;
  map?: THREE.Texture;
  glow?: boolean;
  children?: ReactNode;
};

/** A painted shape. */
export function Part({ geo, color = "#ffffff", map, glow = false, children, ...mesh }: PartProps) {
  return (
    <mesh geometry={geo} material={map ? printed(map) : glow ? glowing(color) : painted(color)} castShadow={!glow} receiveShadow={!glow} {...mesh}>
      {children}
    </mesh>
  );
}

type SolidProps = Omit<ThreeElements["mesh"], "geometry" | "args"> & { geo: THREE.BufferGeometry; material: THREE.Material };

/** A piece of the figure, with a material of its own. */
export const Solid = ({ geo, ...mesh }: SolidProps) => <mesh geometry={geo} castShadow receiveShadow {...mesh} />;

// ── shapes ─────────────────────────────────────────────────────────────

export const box = (w: number, h: number, d: number, r = 0.03) =>
  cached(`box:${w}:${h}:${d}:${r}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)));

export const ball = (r = 1) => cached(`ball:${r}`, () => new THREE.SphereGeometry(r, 28, 20));

export const ring = (r: number, tube: number, arc = Math.PI * 2) =>
  cached(`ring:${r}:${tube}:${arc}`, () => new THREE.TorusGeometry(r, tube, 12, 40, arc));

/** Turned shape from a side profile, listed bottom to top: [radius, height]. */
export function lathe(key: string, profile: [number, number][], opts: { smooth?: boolean; start?: number; sweep?: number } = {}) {
  return cached(`lathe:${key}`, () => {
    let pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
    if (opts.smooth) pts = new THREE.SplineCurve(pts).getPoints(36).map((p) => p.setX(Math.max(0, p.x)));
    return new THREE.LatheGeometry(pts, 40, opts.start ?? 0, opts.sweep ?? Math.PI * 2);
  });
}

/** Cylinder or cone with softened rims, standing on y = 0. */
export function can(rBottom: number, rTop: number, h: number, bevel = 0.02) {
  const b = Math.min(bevel, h / 3, rBottom * 0.9, rTop * 0.9);
  return lathe(`can:${rBottom}:${rTop}:${h}:${bevel}`, [
    [0, 0],
    [rBottom - b, 0],
    [rBottom, b],
    [rTop, h - b],
    [rTop - b, h],
    [0, h],
  ]);
}

/** Rounded, puffy box with plenty of vertices, so it can be bent: pillows and blankets. */
export function puff(key: string, half: V3, squareness: number, bend?: (p: THREE.Vector3) => void) {
  return cached(`puff:${key}`, () => {
    const sphere = new THREE.SphereGeometry(1, 72, 48);
    sphere.deleteAttribute("uv");
    sphere.deleteAttribute("normal");
    const g = mergeVertices(sphere, 1e-4);
    const pos = g.getAttribute("position");
    const p = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i);
      const n = 2 / squareness;
      const k = Math.pow(Math.abs(p.x) ** n + Math.abs(p.y) ** n + Math.abs(p.z) ** n, -1 / n);
      p.multiplyScalar(k).multiply(new THREE.Vector3(...half));
      bend?.(p);
      pos.setXYZ(i, p.x, p.y, p.z);
    }
    g.computeVertexNormals();
    return g;
  });
}

type TubeOptions = {
  /** Half width along the tube, t from 0 to 1. */
  width: (t: number) => number;
  /** Thickness compared to width: 1 is round, less is flat. */
  flat?: number;
  /** Flat tubes lie against a ball centred on 0,0,0 (hair on a head). */
  hug?: boolean;
  /** Close the ends with a round cap. */
  round?: boolean;
  segments?: number;
  radial?: number;
};

/** A tube through points: sleeves, trouser legs, cables and locks of hair. */
export function tube(key: string, points: V3[], { width, flat = 1, hug = false, round = false, segments = 26, radial = 14 }: TubeOptions) {
  return cached(`tube:${key}`, () => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    const length = curve.getLength();
    const frames = curve.computeFrenetFrames(segments, false);
    const positions: number[] = [];
    const index: number[] = [];
    const p = new THREE.Vector3();
    const n = new THREE.Vector3();
    const b = new THREE.Vector3();
    const v = new THREE.Vector3();

    for (let i = 0; i <= segments; i++) {
      // rings bunch up at the ends so caps stay round
      const t = round ? 0.5 - 0.5 * Math.cos((Math.PI * i) / segments) : i / segments;
      curve.getPointAt(t, p);
      const tangent = curve.getTangentAt(t);
      if (hug) {
        n.copy(p).normalize();
        b.crossVectors(tangent, n).normalize();
        n.crossVectors(b, tangent).normalize();
      } else {
        n.copy(frames.normals[Math.round(t * segments)]);
        n.addScaledVector(tangent, -n.dot(tangent)).normalize();
        b.crossVectors(tangent, n).normalize();
      }
      let w = width(t);
      if (round) {
        const end = Math.min(1, (Math.min(t, 1 - t) * length) / w);
        w *= Math.sqrt(Math.max(0, 1 - (1 - end) ** 2));
      }
      w = Math.max(w, 1e-4);
      for (let j = 0; j < radial; j++) {
        const a = (j / radial) * Math.PI * 2;
        v.copy(p)
          .addScaledVector(b, Math.cos(a) * w)
          .addScaledVector(n, Math.sin(a) * w * flat);
        positions.push(v.x, v.y, v.z);
        if (i < segments) {
          const j2 = (j + 1) % radial;
          const a0 = i * radial + j;
          const a1 = i * radial + j2;
          index.push(a0, a0 + radial, a1, a1, a0 + radial, a1 + radial);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return g;
  });
}

export const cable = (key: string, points: V3[], r = 0.02) => tube(key, points, { width: () => r, segments: 40 });

/** Flat drawing with some depth: stars, the moon, a lightning bolt. */
export function cutout(key: string, draw: (s: THREE.Shape) => void, depth = 0.08, bevel = 0.025) {
  return cached(`cutout:${key}`, () => {
    const s = new THREE.Shape();
    draw(s);
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 24 });
    g.translate(0, 0, -depth / 2);
    return g;
  });
}

// ── hand-drawn textures ────────────────────────────────────────────────

const textures = new Map<string, THREE.CanvasTexture>();

export function drawn(key: string, size: number, draw: (ctx: CanvasRenderingContext2D, size: number) => void) {
  let t = textures.get(key);
  if (!t) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    draw(c.getContext("2d")!, size);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    textures.set(key, t);
  }
  return t;
}

/** Soft round light or shadow. */
export function Blob({ color, opacity, size, ...group }: { color: string; opacity: number; size: number | [number, number] } & Omit<ThreeElements["mesh"], "args">) {
  const map = drawn(`blob:${color}`, 128, (ctx, s) => {
    const c = new THREE.Color(color);
    const rgb = c.getStyle().replace("rgb(", "").replace(")", "");
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, `rgba(${rgb},1)`);
    g.addColorStop(0.45, `rgba(${rgb},0.45)`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
  const [w, h] = typeof size === "number" ? [size, size] : size;
  return (
    <mesh raycast={noRaycast} {...group}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={map} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}
