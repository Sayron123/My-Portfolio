"use client";

import type { ReactNode, Ref } from "react";
import * as THREE from "three";
import { skinMaterial } from "./Head";
import { ball, box, cached, cachedMaterial, Part, Solid, tube } from "./kit";
import { band, clamp, cord, ellipsoid, grain, length, lerp, profile, sculpt, segment, smax, smin, smoothstep, vinyl, type V3 } from "./vinyl";

/** Softly padded navy jacket, black trousers, brown shoes. Feet at y = 0, the head sits at HEAD_Y. */

export const HEAD_Y = 2.92;

const CLOTH = { roughness: 0.9, specularIntensity: 0.25, grain: 0.24 };
const LEATHER = { roughness: 0.6, specularIntensity: 0.3 };
const jacket = () => cachedMaterial("jacket", () => vinyl("#405782", CLOTH));
const trim = () => cachedMaterial("trim", () => vinyl("#32466d", CLOTH));
const tape = () => cachedMaterial("tape", () => vinyl("#141C38", CLOTH));
const pants = () => cachedMaterial("pants", () => vinyl("#303033", CLOTH));
const shoe = () => cachedMaterial("shoe", () => vinyl("#403936", LEATHER));
const sole = () => cachedMaterial("sole", () => vinyl("#2A211D", LEATHER));
const metal = () => cachedMaterial("metal", () => vinyl("#6A6D74", { roughness: 0.38, metalness: 0.75, grain: 0.02 }));

/** A plain shape, with the grain laid on. */
const grained = (key: string, make: () => THREE.BufferGeometry) => cached(`grain:${key}`, () => grain(make()));

// ── jacket ─────────────────────────────────────────────────────────────

const HEM = 0.8;
const TOP = 1.95;
const DEPTH = 0.8; // front to back, compared with side to side
/** [height, half width] */
const TORSO: [number, number][] = [[0.78, 0.56], [0.95, 0.65], [1.2, 0.665], [1.45, 0.62], [1.7, 0.54], [1.95, 0.4]];

/** One broad swell on the chest and one on the back, split down the front by the zip. `facing` is 1 straight ahead or behind. */
function padding(x: number, y: number, z: number, facing: number) {
  const split = z > 0 ? 0.35 + 0.65 * smoothstep(Math.abs(x), 0.02, 0.22) : 1;
  return 0.075 * Math.exp(-(((y - 1.42) / 0.42) ** 2)) * facing * facing * split;
}

function torsoShape(x: number, y: number, z: number) {
  const rx = profile(TORSO, y);
  const rz = rx * DEPTH;
  const d = (length(x / rx, z / rz) - 1) * rz - padding(x, y, z, Math.min(1, Math.abs(z) / rz));
  return smax(smax(d, y - TOP, 0.2), HEM - y, 0.1);
}

/** The front of the jacket at that x and y. */
function front(x: number, y: number) {
  let a = 0;
  let b = 1;
  for (let i = 0; i < 18; i++) {
    const m = (a + b) / 2;
    if (torsoShape(x, y, m) < 0) a = m;
    else b = m;
  }
  return a;
}

const COLLAR = { bottom: 1.78, top: 2.1 };
const collarRadius = (y: number) => 0.408 + 0.06 * (1 - smoothstep(y, COLLAR.bottom, COLLAR.top));
const collarWall = (y: number) => 0.055 * (1 + 0.25 * Math.sin(clamp((y - COLLAR.bottom) / (COLLAR.top - COLLAR.bottom), 0, 1) * Math.PI));

/** Stand-up collar with a small V at the zip. */
function collarShape(x: number, y: number, z: number) {
  const r = collarRadius(y);
  let d = Math.abs((length(x / r, z / (r * 0.94)) - 1) * r) - collarWall(y);
  d = smax(d, Math.abs(y - (COLLAR.top + COLLAR.bottom) / 2) - (COLLAR.top - COLLAR.bottom) / 2, 0.07);
  const open = 0.012 + Math.max(0, y - COLLAR.bottom - 0.16) * 0.5;
  return z > 0 ? smax(d, open - Math.abs(x), 0.05) : d;
}

/** Where the zip lies: up the front of the jacket, then up the collar. */
const ZIP = new THREE.CatmullRomCurve3(
  Array.from({ length: 22 }, (_, i) => {
    const y = lerp(HEM - 0.02, COLLAR.bottom + 0.2, i / 21);
    const onCollar = y > COLLAR.bottom + 0.02 ? (collarRadius(y) + collarWall(y)) * 0.94 - 0.012 : 0;
    return new THREE.Vector3(0, y, Math.max(front(0, clamp(y, HEM + 0.07, TOP)), onCollar));
  }),
);

const zipStrip = (key: string, width: number, flat: number, raise: number) =>
  cached(key, () =>
    cord(
      ZIP.getPoints(50).map((p): V3 => [p.x, p.y, p.z + raise]),
      width,
      flat,
    ),
  );

/** The metal teeth, as one shape. */
const teethGeometry = () =>
  cached("zip-teeth", () => {
    const n = 64;
    const position: number[] = [];
    const normal: number[] = [];
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const p = ZIP.getPointAt(t);
      const dir = ZIP.getTangentAt(t);
      const tooth = new THREE.BoxGeometry(0.05, 0.0105, 0.02).toNonIndexed();
      tooth.rotateX(Math.atan2(dir.z, dir.y)).translate(0, p.y, p.z + 0.012);
      position.push(...tooth.getAttribute("position").array);
      normal.push(...tooth.getAttribute("normal").array);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
    return grain(g);
  });

/** Slanted slit pocket: used for the dark opening and for the padded edge beside it. */
const pocketStrip = (key: string, side: number, dx: number, raise: number, width: number, flat: number) =>
  cached(`${key}:${side}`, () =>
    cord(
      Array.from({ length: 9 }, (_, i): V3 => {
        const x = lerp(0.31, 0.46, i / 8) + dx;
        const y = lerp(1.3, 1.02, i / 8);
        return [(x + raise * 0.62) * side, y, front(x, y) + raise * 0.78];
      }),
      width,
      flat,
      [0.62 * side, 0, 0.78],
    ),
  );

const SLIDER = ZIP.getPointAt(0.9);
const SLIDER_DIR = ZIP.getTangentAt(0.9);
const SLIDER_TILT = Math.atan2(SLIDER_DIR.z, SLIDER_DIR.y);

export function Torso() {
  return (
    <group>
      <Solid geo={cached("torso", () => sculpt(torsoShape, [-0.8, 0.7, -0.66], [0.8, 2.04, 0.66], 0.034))} material={jacket()} />
      <Solid geo={cached("collar", () => sculpt(collarShape, [-0.68, 1.7, -0.64], [0.68, 2.18, 0.64], 0.027))} material={jacket()} />
      <Solid geo={cached("hem", () => band(profile(TORSO, HEM) + 0.035, 0.3, 0.13, 0.05))} material={trim()} position={[0, HEM - 0.045, 0]} scale={[1, 1, DEPTH + 0.02]} />
      <Solid geo={grained("neck", () => new THREE.CylinderGeometry(0.3, 0.34, 0.6, 28))} material={skinMaterial()} position={[0, 1.9, 0]} />
      {/* the dark inside of the collar, under the chin */}
      <Part geo={cached("collar-shade", () => new THREE.CylinderGeometry(0.405, 0.44, 0.16, 40))} color="#0b0908" glow position={[0, 1.9, 0]} />
      {/* the seat of his trousers */}
      <Solid geo={grained("ball", ball)} material={pants()} position={[0, 0.9, 0]} scale={[0.5, 0.2, 0.38]} />

      <Solid geo={zipStrip("zip-tape", 0.052, 0.28, 0)} material={tape()} />
      <Solid geo={zipStrip("zip-core", 0.017, 0.8, 0.008)} material={metal()} />
      <Solid geo={teethGeometry()} material={metal()} />
      <group position={[0, SLIDER.y, SLIDER.z + 0.03]} rotation={[SLIDER_TILT, 0, 0]}>
        <Solid geo={grained("slider", () => box(0.085, 0.085, 0.04, 0.018))} material={metal()} />
        {/* the pull tab hangs straight down */}
        <group position={[0, -0.02, 0.028]} rotation={[0.1 - SLIDER_TILT, 0, 0]}>
          <Solid geo={grained("pull", () => box(0.06, 0.15, 0.022, 0.01))} material={metal()} position={[0, -0.06, 0]} />
        </group>
      </group>

      {([-1, 1] as const).map((s) => (
        <group key={s}>
          <Solid geo={pocketStrip("slit", s, -0.016, 0.012, 0.024, 0.5)} material={tape()} />
          <Solid geo={pocketStrip("welt", s, 0.022, 0.014, 0.034, 0.75)} material={trim()} />
        </group>
      ))}
    </group>
  );
}

// ── arms ───────────────────────────────────────────────────────────────

const UP = new THREE.Vector3(0, 1, 0);
const DOWN = new THREE.Vector3(0, -1, 0);

const distance = (a: V3, b: V3) => length(b[0] - a[0], b[1] - a[1], b[2] - a[2]);

/** Mitten with a clearly separate thumb. Fingers point down -y, the thumb towards +z. */
const handGeometry = () =>
  cached("hand", () =>
    sculpt(
      (x, y, z) => {
        const palm = ellipsoid(x, y, z, [0, -0.08, -0.01], [0.1, 0.16, 0.13]);
        const fingers = ellipsoid(x, y, z, [0, -0.22, -0.035], [0.083, 0.154, 0.112]);
        const thumb = segment(x, y, z, [0, -0.03, 0.08], [0, -0.205, 0.166]) - 0.06; // a capsule, 40 degrees forward
        return smin(smin(palm, fingers, 0.08), thumb, 0.039);
      },
      [-0.2, -0.46, -0.2],
      [0.2, 0.14, 0.32],
      0.018,
    ),
  );

/** With no twist the thumb is on the inner side; `twist` turns the hand about the forearm. */
function Hand({ at, toward, side, twist }: { at: V3; toward: V3; side: 1 | -1; twist: number }) {
  const q = new THREE.Quaternion()
    .setFromUnitVectors(DOWN, new THREE.Vector3(...toward).normalize())
    .multiply(new THREE.Quaternion().setFromAxisAngle(DOWN, (Math.PI / 2) * side + twist));
  return <Solid geo={handGeometry()} material={skinMaterial()} position={at} quaternion={q} scale={1.03} />;
}

/**
 * One sleeve and hand, bent through an elbow. `swing` gets a group that turns about the shoulder.
 * Only the left side (+x) is described; side -1 mirrors it.
 */
export function Arm({
  side,
  elbow,
  wrist,
  reach,
  twist = 0,
  swing,
  children,
}: {
  side: 1 | -1;
  elbow: V3;
  wrist: V3;
  /** Direction the fingers point. Follows the forearm if left out. */
  reach?: V3;
  twist?: number;
  swing?: Ref<THREE.Group>;
  children?: ReactNode;
}) {
  const flip = ([x, y, z]: V3): V3 => [x * side, y, z];
  const shoulder = flip([0.46, 1.66, 0]);
  const e = flip(elbow);
  const w = flip(wrist);
  const forearm = new THREE.Vector3(...w).sub(new THREE.Vector3(...e)).normalize();
  const along = (d: number): V3 => [w[0] + forearm.x * d, w[1] + forearm.y * d, w[2] + forearm.z * d];
  const key = `sleeve:${[shoulder, e, w]}`;
  const sleeve = grained(key, () =>
    tube(key, [shoulder, e, w], {
      width: (t) => lerp(0.25, 0.212, t) + 0.006 * Math.sin(t * Math.PI),
      round: true,
      segments: 52,
      radial: 26,
    }),
  );
  return (
    <group position={shoulder} ref={swing}>
      <group position={[-shoulder[0], -shoulder[1], -shoulder[2]]}>
        <Solid geo={sleeve} material={jacket()} />
        {/* folded cuff, with the dark inside of the sleeve showing */}
        <group position={along(-0.09)} quaternion={new THREE.Quaternion().setFromUnitVectors(UP, forearm)}>
          <Solid geo={cached("cuff", () => band(0.225, 0.1, 0.138, 0.03))} material={trim()} />
          <Solid geo={cached("cuff-inside", () => band(0.198, 0.02, 0.08, 0.03))} material={tape()} position={[0, 0.085, 0]} />
        </group>
        <Hand at={along(0.07)} toward={reach ? flip(reach) : [forearm.x, forearm.y, forearm.z]} side={side} twist={twist * side} />
        {children}
      </group>
    </group>
  );
}

// ── legs ───────────────────────────────────────────────────────────────

const shoeGeometry = () =>
  cached("shoe", () =>
    sculpt(
      (x, y, z) => {
        const toe = ellipsoid(x, y, z, [0, 0.13, 0.2], [0.215, 0.175, 0.24]);
        const heel = ellipsoid(x, y, z, [0, 0.15, -0.07], [0.19, 0.2, 0.2]);
        return smax(smin(toe, heel, 0.12), 0.05 - y, 0.03);
      },
      [-0.3, -0.04, -0.36],
      [0.3, 0.42, 0.52],
      0.026,
    ),
  );

const soleGeometry = () =>
  cached("sole", () =>
    sculpt(
      (x, y, z) => {
        const w = lerp(0.2, 0.235, smoothstep(z, -0.15, 0.2));
        const d = segment((x * 0.22) / w, 0, z, [0, 0, -0.07], [0, 0, 0.225]) - 0.222;
        return smax(d, Math.abs(y - 0.045) - 0.042, 0.045);
      },
      [-0.32, -0.06, -0.36],
      [0.32, 0.15, 0.52],
      0.022,
    ),
  );

/** The ankle is 0.22 above the ground. `rise` lifts the hip by as much as the upper body was lifted, for longer legs. */
export function Leg({ side, knee, ankle, toe = [0, 0, 1], rise = 0 }: { side: 1 | -1; knee: V3; ankle: V3; toe?: V3; rise?: number }) {
  const flip = ([x, y, z]: V3): V3 => [x * side, y, z];
  const hip = flip([0.25, 0.86 + rise, 0]);
  const k = flip(knee);
  const a = flip(ankle);
  const total = distance(hip, k) + distance(k, a);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...flip(toe)).normalize());
  const key = `leg:${[hip, k, a]}`;
  const leg = grained(key, () =>
    tube(key, [hip, k, a], {
      width: (t) => {
        const end = clamp((Math.min(t, 1 - t) * total) / 0.05, 0, 1); // rounded hem
        const folds = 0.009 * Math.sin(t * total * 26) * smoothstep(t, 0.4, 0.8); // gathers above the shoe
        return (lerp(0.267, 0.222, t) + folds) * Math.sqrt(1 - (1 - end) ** 2);
      },
      segments: 48,
      radial: 24,
    }),
  );
  return (
    <group>
      <Solid geo={leg} material={pants()} />
      <group position={a} quaternion={q}>
        <group position={[0, -0.22, 0]} scale={1.04}>
          <Solid geo={shoeGeometry()} material={shoe()} />
          <Solid geo={soleGeometry()} material={sole()} />
        </group>
      </group>
    </group>
  );
}
