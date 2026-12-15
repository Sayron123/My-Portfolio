import * as THREE from "three";

/**
 * Tools for the vinyl-toy look: colours that survive tone mapping, matte materials with a fine
 * grain, and soft shapes sculpted from distance functions.
 */

export type V3 = [number, number, number];
type Sdf = (x: number, y: number, z: number) => number;

export const { clamp, lerp, smoothstep, degToRad, radToDeg } = THREE.MathUtils;

/** Scene.tsx lights the figure to these numbers, and `paint` balances colours against them. */
export const LIGHT = {
  /** Paints are mixed for an exposure of 1, so less than that darkens the figure. */
  exposure: 0.85,
  /** How bright a white surface facing the key light gets. */
  white: 2.9,
  /** Light that bounces off a surface whatever its colour. */
  glare: 0.016,
};

// ── colour ─────────────────────────────────────────────────────────────

const ACES_IN = new THREE.Matrix3(0.59719, 0.35458, 0.04823, 0.076, 0.90834, 0.01566, 0.0284, 0.13383, 0.83777).invert();
const ACES_OUT = new THREE.Matrix3(1.60475, -0.53108, -0.07367, -0.10208, 1.10813, -0.00605, -0.00327, -0.07276, 1.07602).invert();

/**
 * ACES tone mapping bleaches and shifts colours. This runs it backwards, so a surface facing the
 * key light shows the given colour on screen.
 */
export function paint(color: string) {
  const c = new THREE.Color(color);
  const v = new THREE.Vector3(c.r, c.g, c.b).applyMatrix3(ACES_OUT);
  const curve = (y: number) => {
    const a = y * 0.983729 - 1;
    const b = y * 0.432951 - 0.0245786;
    const k = y * 0.238081 + 0.000090537;
    return (-b - Math.sqrt(b * b - 4 * a * k)) / (2 * a);
  };
  v.set(curve(v.x), curve(v.y), curve(v.z))
    .applyMatrix3(ACES_IN)
    .multiplyScalar(0.6);
  const channel = (x: number) => clamp((x - LIGHT.glare) / LIGHT.white, 0.002, 0.96);
  return new THREE.Color().setRGB(channel(v.x), channel(v.y), channel(v.z));
}

// ── material ───────────────────────────────────────────────────────────

const GRAIN_SCALE = 1.6;
let grainMap: THREE.CanvasTexture | undefined;

/** Tileable bumpy-clay normal map. */
function noiseNormalMap() {
  if (grainMap) return grainMap;
  const size = 256;
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const height = new Float32Array(size * size);
  for (const [cells, amount] of [[16, 0.5], [40, 0.8], [96, 0.7]]) {
    const lattice = Float32Array.from({ length: cells * cells }, random);
    const at = (a: number, b: number) => lattice[(a % cells) + (b % cells) * cells];
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const u = (x / size) * cells;
        const v = (y / size) * cells;
        const i = Math.floor(u);
        const j = Math.floor(v);
        const s = smoothstep(u - i, 0, 1);
        const t = smoothstep(v - j, 0, 1);
        height[x + y * size] += amount * lerp(lerp(at(i, j), at(i + 1, j), s), lerp(at(i, j + 1), at(i + 1, j + 1), s), t);
      }
  }
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const h = (x: number, y: number) => height[((x + size) % size) + ((y + size) % size) * size];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const nx = h(x - 1, y) - h(x + 1, y);
      const ny = h(x, y + 1) - h(x, y - 1);
      const k = 127.5 / Math.hypot(nx, ny, 0.7);
      const i = (x + y * size) * 4;
      img.data[i] = nx * k + 127.5;
      img.data[i + 1] = ny * k + 127.5;
      img.data[i + 2] = 0.7 * k + 127.5;
      img.data[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  grainMap = new THREE.CanvasTexture(canvas);
  grainMap.wrapS = grainMap.wrapT = THREE.RepeatWrapping;
  grainMap.anisotropy = 8;
  return grainMap;
}

/** Matte vinyl. Use it on shapes that went through `grain`, which lays out the texture. */
export function vinyl(color: string, { grain: depth = 0.16, ...options }: THREE.MeshPhysicalMaterialParameters & { grain?: number } = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: paint(color),
    normalMap: noiseNormalMap(),
    normalScale: new THREE.Vector2(depth, depth),
    vertexColors: true,
    ...options,
  });
}

/** Lays the grain on from the side each triangle faces, so it never stretches or shows a seam. */
export function grain(geometry: THREE.BufferGeometry) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  const p = g.getAttribute("position");
  const n = g.getAttribute("normal");
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i += 3) {
    const ax = Math.abs(n.getX(i) + n.getX(i + 1) + n.getX(i + 2));
    const ay = Math.abs(n.getY(i) + n.getY(i + 1) + n.getY(i + 2));
    const az = Math.abs(n.getZ(i) + n.getZ(i + 1) + n.getZ(i + 2));
    const fromSide = ax > ay && ax > az;
    const fromTop = !fromSide && ay > az;
    for (let v = i; v < i + 3; v++) {
      uv[v * 2] = (fromSide ? p.getZ(v) : p.getX(v)) * GRAIN_SCALE;
      uv[v * 2 + 1] = (fromTop ? p.getZ(v) : p.getY(v)) * GRAIN_SCALE;
    }
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  if (!g.getAttribute("color")) g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(p.count * 3).fill(1), 3));
  return g;
}

// ── distance functions (negative inside) ───────────────────────────────

export function smin(a: number, b: number, k: number) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}
export const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);

/** Much faster than Math.hypot, and sculpting calls it millions of times. */
export const length = (x: number, y: number, z = 0) => Math.sqrt(x * x + y * y + z * z);

export function ellipsoid(x: number, y: number, z: number, at: V3, r: V3) {
  const a = (x - at[0]) / r[0];
  const b = (y - at[1]) / r[1];
  const c = (z - at[2]) / r[2];
  const k0 = length(a, b, c);
  const k1 = length(a / r[0], b / r[1], c / r[2]);
  return k1 < 1e-6 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
}

/** Distance to the line from a to b. */
export function segment(x: number, y: number, z: number, a: V3, b: V3) {
  const ux = b[0] - a[0];
  const uy = b[1] - a[1];
  const uz = b[2] - a[2];
  const px = x - a[0];
  const py = y - a[1];
  const pz = z - a[2];
  const t = clamp((px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz), 0, 1);
  return length(px - ux * t, py - uy * t, pz - uz * t);
}

/** Smooth curve through [position, value] pairs. */
export function profile(points: [number, number][], x: number) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    if (x > points[i][0]) continue;
    const p0 = points[Math.max(0, i - 2)][1];
    const [x1, p1] = points[i - 1];
    const [x2, p2] = points[i];
    const p3 = points[Math.min(points.length - 1, i + 1)][1];
    const t = (x - x1) / (x2 - x1);
    return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3);
  }
  return points[points.length - 1][1];
}

// ── shapes ─────────────────────────────────────────────────────────────

const CORNERS = [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [c & 1, (c >> 1) & 1, c >> 2]);
const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];

/**
 * Skins a distance function (surface nets), snaps each vertex onto the true surface, and darkens
 * creases where the shape closes in on itself.
 */
export function sculpt(sdf: Sdf, min: V3, max: V3, cell: number) {
  const [nx, ny, nz] = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / cell) + 1);
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  const value = new Float32Array(nx * ny * nz);
  for (let k = 0; k < nz; k++)
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) value[at(i, j, k)] = sdf(min[0] + i * cell, min[1] + j * cell, min[2] + k * cell);

  const id = new Int32Array(value.length).fill(-1);
  const position: number[] = [];
  const normal: number[] = [];
  const color: number[] = [];
  const index: number[] = [];
  const h = cell * 0.4;
  const v = new Float32Array(8);

  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let inside = 0;
        for (let c = 0; c < 8; c++) {
          v[c] = value[at(i + CORNERS[c][0], j + CORNERS[c][1], k + CORNERS[c][2])];
          if (v[c] < 0) inside++;
        }
        if (inside === 0 || inside === 8) continue;
        let x = 0;
        let y = 0;
        let z = 0;
        let n = 0;
        for (const [a, b] of EDGES) {
          if (v[a] < 0 === v[b] < 0) continue;
          const t = v[a] / (v[a] - v[b]);
          x += lerp(CORNERS[a][0], CORNERS[b][0], t);
          y += lerp(CORNERS[a][1], CORNERS[b][1], t);
          z += lerp(CORNERS[a][2], CORNERS[b][2], t);
          n++;
        }
        x = min[0] + (i + x / n) * cell;
        y = min[1] + (j + y / n) * cell;
        z = min[2] + (k + z / n) * cell;
        let gx = 0;
        let gy = 0;
        let gz = 0;
        for (let step = 0; step < 3; step++) {
          gx = (sdf(x + h, y, z) - sdf(x - h, y, z)) / (2 * h);
          gy = (sdf(x, y + h, z) - sdf(x, y - h, z)) / (2 * h);
          gz = (sdf(x, y, z + h) - sdf(x, y, z - h)) / (2 * h);
          if (step === 2) break;
          const d = clamp(sdf(x, y, z) / Math.max(gx * gx + gy * gy + gz * gz, 0.2), -cell * 0.5, cell * 0.5);
          x -= gx * d;
          y -= gy * d;
          z -= gz * d;
        }
        const len = Math.hypot(gx, gy, gz) || 1;
        gx /= len;
        gy /= len;
        gz /= len;
        // open space just above the surface: 1 on a bulge, less in a crease
        let open = 0;
        for (const reach of [0.04, 0.1]) open += clamp(sdf(x + gx * reach, y + gy * reach, z + gz * reach) / (reach * len), 0, 1) / 2;
        const shade = 0.35 + 0.65 * open;
        id[at(i, j, k)] = position.length / 3;
        position.push(x, y, z);
        normal.push(gx, gy, gz);
        color.push(shade, shade, shade);
      }

  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (flip) index.push(a, c, b, a, d, c);
    else index.push(a, b, c, a, c, d);
  };
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const s = value[at(i, j, k)] < 0;
        if (s !== value[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s);
        if (s !== value[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s);
        if (s !== value[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s);
      }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  g.setIndex(index);
  return grain(g);
}

type Bent = {
  /** The middle of the solid at t (0 to 1), and which way is "out". */
  frame: (t: number) => { center: THREE.Vector3; out: THREE.Vector3 };
  /** Half width along the way. */
  width: (t: number) => number;
  /** Depth compared with width. */
  flat?: number;
  /** Depth of the sculpted strand lines. */
  groove?: number;
  /** Above 1, packs the rings closer together near the end, for a smooth round tip. */
  tipDetail?: number;
  segments?: number;
  radial?: number;
};

/** A tapered, bent solid: clumps of hair, piping, zips. */
export function bentSolid({ frame, width, flat = 1, groove = 0, tipDetail = 1, segments = 24, radial = 16 }: Bent) {
  const pos: number[] = [];
  const index: number[] = [];
  const at = (i: number) => 1 - Math.pow(1 - i / segments, tipDetail);
  const frames = Array.from({ length: segments + 1 }, (_, i) => frame(at(i)));
  const tangent = new THREE.Vector3();
  const side = new THREE.Vector3();
  const up = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i <= segments; i++) {
    const { center, out } = frames[i];
    tangent.subVectors(frames[Math.min(segments, i + 1)].center, frames[Math.max(0, i - 1)].center).normalize();
    side.crossVectors(tangent, out).normalize();
    up.crossVectors(side, tangent).normalize();
    const w = Math.max(width(at(i)), 1e-4);
    for (let j = 0; j < radial; j++) {
      const angle = (j / radial) * Math.PI * 2;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      const r = 1 - groove * Math.max(0, s) * (0.5 + 0.5 * Math.cos(c * Math.PI * 3.2 + 0.6)); // strand lines, outer face only
      v.copy(center)
        .addScaledVector(side, c * w * r)
        .addScaledVector(up, s * w * flat * r);
      pos.push(v.x, v.y, v.z);
      if (i < segments) {
        const p = i * radial + j;
        const q = i * radial + ((j + 1) % radial);
        index.push(p, p + radial, q, q, p + radial, q + radial);
      }
    }
  }
  // close both ends
  for (const ring of [0, segments]) {
    const { center } = frames[ring];
    const middle = pos.length / 3;
    pos.push(center.x, center.y, center.z);
    for (let j = 0; j < radial; j++) {
      const p = ring * radial + j;
      const q = ring * radial + ((j + 1) % radial);
      index.push(middle, ring ? q : p, ring ? p : q);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return grain(g);
}

/** Even-width strip or cord through points. */
export function cord(points: V3[], width: number, flat = 1, out: V3 = [0, 0, 1]) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const outward = new THREE.Vector3(...out);
  return bentSolid({
    frame: (t) => ({ center: curve.getPointAt(t), out: outward }),
    width: (t) => width * Math.sqrt(clamp(Math.min(t, 1 - t) * 30, 0, 1)),
    flat,
    segments: 32,
    radial: 10,
  });
}

/** Turned ring with a fat rounded edge, standing on y = 0: cuffs and the jacket hem. */
export function band(rOuter: number, rInner: number, height: number, round: number) {
  const pts = [new THREE.Vector2(rInner, 0)];
  for (const [y, from] of [[round, -Math.PI / 2], [height - round, 0]])
    for (let i = 0; i <= 5; i++) {
      const a = from + (i / 5) * (Math.PI / 2);
      pts.push(new THREE.Vector2(rOuter - round + Math.cos(a) * round, y + Math.sin(a) * round));
    }
  pts.push(new THREE.Vector2(rInner, height));
  return grain(new THREE.LatheGeometry(pts, 40));
}
