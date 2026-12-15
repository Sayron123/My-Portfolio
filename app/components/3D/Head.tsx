"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ball, cached, cachedMaterial, drawn, Part, ring, Solid, tube } from "./kit";
import { bentSolid, clamp, degToRad, ellipsoid, grain, lerp, paint, profile, radToDeg, sculpt, smax, smin, smoothstep, vinyl, type V3 } from "./vinyl";

/**
 * Say's head, looking down +z, about 1 unit in radius. The face is printed on the skin like on a
 * real vinyl figure; the hair is one thick mass with
 * chunky clumps modelled on it.
 */

const SKIN = "#F2C9A5";
const HAIR = "#1A1A1A";
const HEADSET = "#3a3f52";
const HEADSET_DARK = "#26272f";

const SKIN_LOOK = { roughness: 0.6, sheen: 0.2, sheenRoughness: 0.6, sheenColor: "#FFD9C0", specularIntensity: 0.3, grain: 0.08 };

export const skinMaterial = () => cachedMaterial("skin", () => vinyl(SKIN, SKIN_LOOK));
/** Matte. Scene.tsx hands it the studio reflections, because three only obeys `envMapIntensity` on a material's own map. */
export const hairMaterial = () =>
  cachedMaterial("hair", () => vinyl(HAIR, { roughness: 0.7, clearcoat: 0, specularIntensity: 0.6, envMapIntensity: 0.3, grain: 0.03, side: THREE.DoubleSide, shadowSide: THREE.BackSide })) as THREE.MeshPhysicalMaterial;

// ── skull ──────────────────────────────────────────────────────────────

const SKULL: V3 = [0, 0.06, -0.02];

const scalpShape = (x: number, y: number, z: number) =>
  smin(ellipsoid(x, y, z, SKULL, [1.07, 0.93, 0.99]), ellipsoid(x, y, z, [0, -0.38, 0.12], [1.0, 0.6, 0.86]), 0.35);

const EAR = { at: [1.1, -0.2, -0.04], r: [0.15, 0.27, 0.19] };

function earShape(x: number, y: number, z: number) {
  const { at, r } = EAR;
  // leans out and back
  const c = Math.cos(0.42);
  const s = Math.sin(0.42);
  const u = (x - at[0]) * c + (z - at[2]) * s;
  const v = y - at[1];
  const w = (at[0] - x) * s + (z - at[2]) * c;
  const shell = ellipsoid(u, v, w, [0, 0, 0], [r[0], r[1] * (v < 0 ? 0.9 : 1.1), r[2]]);
  const hollow = ellipsoid(u, v, w, [r[0] * 0.55, 0.02, r[2] * 0.62], [r[0] * 0.62, r[1] * 0.58, r[2] * 0.62]);
  return smax(shell, -hollow, 0.06);
}

function headShape(x: number, y: number, z: number) {
  let d = scalpShape(x, y, z);
  d = smin(d, ellipsoid(x, y, z, [0, -0.86, 0.2], [0.2, 0.12, 0.2]), 0.3); // chin
  d = smin(d, ellipsoid(x, y, z, [0, -0.37, 0.95], [0.034, 0.026, 0.034]), 0.07); // nose
  const ax = Math.abs(x);
  return ax > 0.7 ? smin(d, earShape(ax, y, z), 0.07) : d;
}

const FACE_SPAN = 1.2; // the drawing covers -1.2 to 1.2

const headGeometry = () =>
  cached("head", () => {
    const g = sculpt(headShape, [-1.42, -1.12, -1.15], [1.42, 1.12, 1.2], 0.04);
    // a second layout for the face drawing, laid on from straight ahead
    const p = g.getAttribute("position");
    const uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      // at the back, stretch to the edge of the drawing, where it is plain skin
      const k = p.getZ(i) < 0 ? 1.19 / Math.max(Math.hypot(p.getX(i), p.getY(i)), 1e-3) : 1;
      uv[i * 2] = (p.getX(i) * k) / FACE_SPAN / 2 + 0.5;
      uv[i * 2 + 1] = (p.getY(i) * k) / FACE_SPAN / 2 + 0.5;
    }
    g.setAttribute("uv1", new THREE.BufferAttribute(uv, 2));
    // shadow where the chin sits in the collar: darkest at the rim, gone a little way up the jaw
    const shade = g.getAttribute("color");
    for (let i = 0; i < p.count; i++) {
      const out = Math.hypot(p.getX(i), p.getZ(i)) - 0.49;
      const up = p.getY(i) + 0.82; // the collar's rim, seen from the middle of the head
      const away = out < 0 && up < 0 ? 0 : Math.hypot(Math.max(out, 0), Math.max(up, 0));
      shade.setXYZ(i, ...(new Array(3).fill(shade.getX(i) * (1 - 0.75 * (1 - smoothstep(away, 0, 0.32)))) as V3));
    }
    return g;
  });

// ── face ───────────────────────────────────────────────────────────────

export type Eyes = "open" | "closed";

const EYE = { x: 0.42, y: -0.2, w: 0.195, h: 0.244 };

/** An open eye: an upright oval with no white, 1 wide and 1 high either way. `side` is -1 for his right. */
function openEye(ctx: CanvasRenderingContext2D, side: number, lash: string) {
  // the lower half turns down, away from the light, so its paint is mixed brighter to look right
  const shade = ctx.createLinearGradient(0, 0.8, 0, -1);
  shade.addColorStop(0, paint("#262626").getStyle());
  shade.addColorStop(1, paint("#4A4A4A").multiplyScalar(1.95).getStyle());
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();

  // a tiny soft highlight, in the viewer's upper left of both eyes
  const x = -0.36 * side;
  const light = ctx.createRadialGradient(x, 0.4, 0, x, 0.4, 0.17);
  light.addColorStop(0, "rgba(255,255,255,0.5)");
  light.addColorStop(0.4, "rgba(255,255,255,0.35)");
  light.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = light;
  ctx.fillRect(x - 0.2, 0.2, 0.4, 0.4);

  // thick upper lash line over the top 15%, with a flick at the outer corner
  ctx.fillStyle = lash;
  ctx.fill(
    new Path2D("M -.93 .36 C -.98 .78 -.58 1.08 0 1.08 C .5 1.08 .84 .86 1.02 .6 C 1.12 .58 1.2 .6 1.3 .66 C 1.26 .42 1.14 .26 .97 .2 C .92 .46 .72 .66 .4 .7 C 0 .74 -.6 .72 -.93 .36 Z"),
  );
}

function faceTexture(eyes: Eyes) {
  const texture = drawn(`face:${eyes}`, 1024, (ctx, size) => {
    ctx.fillStyle = paint(SKIN).getStyle();
    ctx.fillRect(0, 0, size, size);
    const k = size / 2 / FACE_SPAN;
    ctx.setTransform(k, 0, 0, -k, size / 2, size / 2); // head units, y up
    ctx.lineCap = ctx.lineJoin = "round";
    const lash = paint("#141213").getStyle();

    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1); // x now points away from the nose

      const blush = ctx.createRadialGradient(0.62, -0.46, 0, 0.62, -0.46, 0.22);
      blush.addColorStop(0, "rgba(226,110,84,0.1)");
      blush.addColorStop(1, "rgba(226,110,84,0)");
      ctx.fillStyle = blush;
      ctx.fillRect(0.3, -0.75, 0.65, 0.6);

      ctx.save();
      ctx.translate(EYE.x, EYE.y);
      ctx.scale(EYE.w, EYE.h);
      if (eyes === "open") openEye(ctx, side, lash);
      else {
        ctx.fillStyle = lash;
        ctx.fill(new Path2D("M -1.05 .02 C -.6 -.5 .5 -.55 1.1 .02 L 1.42 .1 C 1.2 -.14 1.1 -.2 1 -.28 C .4 -.78 -.6 -.72 -1.05 .02 Z"));
      }
      ctx.restore();

      ctx.save();
      ctx.translate(0.43, 0.19); // just under the fringe
      ctx.rotate(degToRad(6)); // the inner end sits lower
      ctx.scale(1, 0.6);
      ctx.fillStyle = paint("#2A2A2A").getStyle();
      ctx.fill(new Path2D("M -.135 -.005 C -.135 .03 -.105 .045 -.054 .05 C 0 .055 .088 .05 .135 .0025 C .101 -.0225 .027 -.0375 -.054 -.0475 C -.105 -.0525 -.135 -.0375 -.135 -.005 Z"));
      ctx.restore();
      ctx.restore();
    }

    ctx.strokeStyle = paint("#54302A").getStyle();
    ctx.lineWidth = 0.02;
    ctx.stroke(new Path2D("M -.115 -.548 C -.104 -.625 -.014 -.625 0 -.56 C .014 -.625 .104 -.625 .115 -.548"));

    // the mole under his right eye
    ctx.fillStyle = paint("#4A2C22").getStyle();
    ctx.beginPath();
    ctx.arc(-0.56, -0.5, 0.017, 0, Math.PI * 2);
    ctx.fill();
  });
  texture.channel = 1;
  return texture;
}

const faceMaterial = (eyes: Eyes) =>
  cachedMaterial(`face:${eyes}`, () => {
    const map = faceTexture(eyes);
    // the drawing also masks the sheen, so the eyes stay properly dark
    const m = vinyl("#ffffff", { ...SKIN_LOOK, sheenColorMap: map, map, specularIntensity: 0.22 });
    m.color.set(1, 1, 1);
    return m;
  });

function Skull({ eyes }: { eyes: Eyes }) {
  const ref = useRef<THREE.Mesh>(null);
  const nextBlink = useRef(2);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (t > nextBlink.current + 0.13) nextBlink.current = t + 2 + Math.random() * 2.5;
    const shut = eyes === "closed" || t > nextBlink.current;
    if (ref.current) ref.current.material = faceMaterial(shut ? "closed" : "open");
  });

  return <Solid ref={ref} geo={headGeometry()} material={faceMaterial(eyes)} />;
}

// ── hair ───────────────────────────────────────────────────────────────

/** Around: 0 is the front, 90 his left. Up: 90 is the top. In degrees. */
type Angle = [around: number, up: number];

function direction([around, up]: Angle) {
  const a = degToRad(around);
  const e = degToRad(up);
  return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
}

/** Hair volume added on the crown and the back of the head, so the outline is not an even helmet. */
const fullness = (dir: THREE.Vector3) =>
  0.07 * smoothstep(dir.y, 0.5, 0.95) + 0.1 * smoothstep(-dir.z, 0, 0.85) * smoothstep(dir.y, -0.75, 0.05);

/** The point on the scalp in that direction, raised by `lift`. */
function onScalp(dir: THREE.Vector3, lift: number) {
  let near = 0.5;
  let far = 1.4;
  for (let i = 0; i < 12; i++) {
    const m = (near + far) / 2;
    if (scalpShape(SKULL[0] + dir.x * m, SKULL[1] + dir.y * m, SKULL[2] + dir.z * m) < 0) near = m;
    else far = m;
  }
  return new THREE.Vector3(...SKULL).addScaledVector(dir, near + lift);
}

function slerp(a: THREE.Vector3, b: THREE.Vector3, t: number) {
  const angle = a.angleTo(b);
  if (angle < 1e-4) return a.clone();
  return a
    .clone()
    .multiplyScalar(Math.sin((1 - t) * angle) / Math.sin(angle))
    .addScaledVector(b, Math.sin(t * angle) / Math.sin(angle));
}

type Clump = {
  from: Angle;
  to: Angle;
  /** Half width. */
  w: number;
  /** How far it bulges off the scalp. */
  lift: number;
  /** How far the tip kicks out. */
  flick: number;
  /** Sideways curve. */
  bow?: number;
  /** Higher keeps it wide for longer before the tip. */
  blunt?: number;
};

function clump({ from, to, w, lift, flick, bow = 0, blunt = 2.8 }: Clump) {
  const a = direction(from);
  const b = direction(to);
  const across = new THREE.Vector3().crossVectors(a, b).normalize();
  return bentSolid({
    frame(t) {
      const out = slerp(a, b, t)
        .addScaledVector(across, bow * Math.sin(t * Math.PI))
        .normalize();
      // the root rests on the mass below it, so neighbours overlap at the whorl instead of sinking out of sight
      const seat = Math.max(0.03, massAt(out) * 0.72 * (1 - smoothstep(t, 0.1, 0.6)));
      const raise = seat + lift * Math.sin(Math.min(1, t * 1.5 + 0.12) * Math.PI * 0.5) * (1 - 0.35 * t * t) + flick * smoothstep(t, 0.6, 1);
      return { center: onScalp(out, raise + fullness(out)), out };
    },
    width: (t) => w * smoothstep(t, -0.004, 0.05) * Math.min(1, 0.4 + t * 1.1) * Math.sqrt(1 - Math.pow(t, blunt)), // a soft round tip
    flat: 0.5,
    groove: 0.045,
    tipDetail: 1.8,
  });
}

const CROWN: Angle = [180, 80]; // the whorl, a little behind the top

/** A root near the whorl. `up` 90 is right on it. */
function rooted(around: number, up: number): Angle {
  const d = slerp(direction(CROWN), direction([around, 0]), (90 - up) / 90);
  return [radToDeg(Math.atan2(d.x, d.z)), radToDeg(Math.asin(clamp(d.y, -1, 1)))];
}

/** How far down the solid mass grows at each angle around the head. The clumps hang past it and hide its edge. */
const HAIRLINE: [number, number][] = [[0, 32], [45, 28], [62, 16], [80, 25], [104, 24], [122, -8], [138, -54], [155, -68], [180, -68]];

/** Degrees above the hairline in that direction, and above the horizon. */
function heights(dir: THREE.Vector3) {
  const up = radToDeg(Math.asin(clamp(dir.y, -1, 1)));
  return { up, above: up - profile(HAIRLINE, Math.abs(radToDeg(Math.atan2(dir.x, dir.z)))) };
}

/** Thickness of the solid mass in a direction: nothing at the hairline, swelling towards the top. */
function massAt(dir: THREE.Vector3) {
  const { up, above } = heights(dir);
  return lerp(0.09, 0.21, smoothstep(up, 8, 62)) * smoothstep(above, -2, 24);
}

/** The solid mass that joins the clumps. It sinks below the skin where no hair grows. */
function hairCap() {
  const ball = new THREE.SphereGeometry(1, 96, 72);
  ball.deleteAttribute("uv");
  ball.deleteAttribute("normal");
  const g = mergeVertices(ball, 1e-5); // one closed skin, without the seam of a sphere
  const p = g.getAttribute("position");
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const { above } = heights(v);
    const q = onScalp(v, lerp(-0.14, 0.015 + massAt(v) + fullness(v) * smoothstep(above, 0, 24), smoothstep(above, -8, 2)));
    p.setXYZ(i, q.x, q.y, q.z);
  }
  g.computeVertexNormals();
  return grain(g);
}

function clumps(): Clump[] {
  const row = (around: number[], up: number, start: number, by: number[], rest: Pick<Clump, "w" | "lift" | "flick" | "blunt">) =>
    around.map((a, i): Clump => ({ from: rooted(a, start), to: [a + (i % 2 ? 4 : -3), up + by[i % by.length]], bow: i % 2 ? 0.03 : -0.03, ...rest }));

  // back: four staggered layers, longest underneath
  const back = [
    ...row([131, 143, 156, 168, 180, 192, 204, 217, 229], -51, 10, [1, -7, 2, -4], { w: 0.25, lift: 0.09, flick: 0.07, blunt: 3 }),
    ...row([127, 145, 163, 182, 200, 218, 233], -30, 50, [2, -5, 0, -3, 3], { w: 0.29, lift: 0.13, flick: 0.1 }),
    ...row([126, 149, 172, 194, 216, 234], -9, 82, [2, 5, -4, 2], { w: 0.31, lift: 0.17, flick: 0.11 }),
    ...row([138, 163, 188, 213], 16, 88, [0, 6, -3, 4], { w: 0.3, lift: 0.2, flick: 0.12 }),
  ];

  // sides: three locks in front of each ear to the top of the cheek, three behind it that give the
  // back its edge, and three on top that end just above the ear
  const sides = [-1, 1].flatMap((s): Clump[] => [
    { from: rooted(70 * s, 50), to: [71 * s, -7], w: 0.14, lift: 0.04, flick: 0, blunt: 5 },
    { from: rooted(62 * s, 55), to: [64 * s, -14], w: 0.16, lift: 0.06, flick: 0, blunt: 4.5 },
    { from: rooted(54 * s, 60), to: [56 * s, -5], w: 0.16, lift: 0.08, flick: 0.01, blunt: 4.5 },
    { from: rooted(132 * s, 40), to: [133 * s, -47], w: 0.24, lift: 0.07, flick: 0.04 },
    { from: rooted(122 * s, 55), to: [123 * s, -36], w: 0.23, lift: 0.08, flick: 0.03 },
    { from: rooted(112 * s, 70), to: [114 * s, -19], w: 0.21, lift: 0.1, flick: 0.02 },
    { from: rooted(70 * s, 85), to: [75 * s, 10], w: 0.26, lift: 0.11, flick: 0.01, bow: 0.02 * s },
    { from: rooted(88 * s, 85), to: [91 * s, 11], w: 0.28, lift: 0.12, flick: 0.02 },
    { from: rooted(106 * s, 78), to: [107 * s, 5], w: 0.27, lift: 0.12, flick: 0.02 },
  ]);

  // shorter locks that break up the dome
  const crown: Clump[] = [
    { from: rooted(-64, 88), to: [-70, 29], w: 0.28, lift: 0.17, flick: 0.08, bow: -0.05 },
    { from: rooted(64, 88), to: [72, 31], w: 0.28, lift: 0.17, flick: 0.08, bow: 0.05 },
    { from: rooted(112, 88), to: [110, 27], w: 0.28, lift: 0.17, flick: 0.08, bow: 0.03 },
    { from: rooted(248, 88), to: [250, 29], w: 0.28, lift: 0.17, flick: 0.08, bow: -0.03 },
    { from: rooted(-20, 88), to: [-48, 33], w: 0.24, lift: 0.21, flick: 0.03, bow: 0.02 },
    { from: rooted(48, 88), to: [34, 35], w: 0.23, lift: 0.2, flick: 0.04, bow: 0.08 },
  ];

  // fringe: seven thick clumps with uneven tips, over a shorter row that closes the gaps
  const under = [-50, -35, -15, 8, 30, 50].map(
    (a, i): Clump => ({ from: rooted(a * 0.8, 40), to: [a, [9, 11, 13, 11, 13, 10][i]], w: 0.26, lift: 0.1, flick: 0.01, blunt: 2.8 }),
  );
  const fringe: Clump[] = [
    { from: rooted(-54, 85), to: [-59, -1], w: 0.27, lift: 0.14, flick: 0.02, bow: -0.04 },
    { from: rooted(48, 85), to: [60, 1], w: 0.28, lift: 0.14, flick: 0.02, bow: 0.04 },
    { from: rooted(36, 85), to: [42, 8], w: 0.27, lift: 0.18, flick: 0.04, bow: 0.1 },
    { from: rooted(-30, 85), to: [-49, 4], w: 0.31, lift: 0.17, flick: 0.03, bow: -0.01 },
    { from: rooted(26, 85), to: [17, 6], w: 0.31, lift: 0.18, flick: 0.03, bow: 0.12 },
    { from: rooted(-6, 85), to: [-29, 6], w: 0.32, lift: 0.2, flick: 0.04, bow: 0.07 },
    { from: rooted(14, 85), to: [-8, -2], w: 0.3, lift: 0.22, flick: 0.03, bow: 0.12 },
  ];

  return [...back, ...sides, ...crown, ...under, ...fringe.map((c) => ({ ...c, blunt: 3 }))];
}

/** One of the two small curved strands that stand up on the very top. Points are in strand heights. */
function strand(points: V3[], w: number) {
  const top = onScalp(direction([0, 87]), 0.34);
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p).multiplyScalar(0.2).add(top)));
  const out = new THREE.Vector3(0, 0, 1);
  return bentSolid({ frame: (t) => ({ center: curve.getPointAt(t), out }), width: (t) => w * Math.sqrt(clamp(t * 12, 0, 1)) * Math.pow(1 - t ** 2.4, 0.55), flat: 0.8, tipDetail: 1.6 });
}

const hairGeometry = () => cached("hair", () => mergeGeometries([hairCap(), ...clumps().map(clump)]));

const strandsGeometry = () =>
  cached("strands", () =>
    mergeGeometries([
      strand([[-0.1, -0.35, 0.1], [-0.18, 0.5, 0.15], [-0.45, 1.05, 0.2], [-1, 1.25, 0.28]], 0.046),
      // shorter, and curving the other way
      strand([[0.2, -0.35, -0.15], [0.3, 0.35, -0.2], [0.6, 0.75, -0.3], [1.05, 0.85, -0.42]], 0.04),
    ]),
  );

// ── headset ────────────────────────────────────────────────────────────

function Headset() {
  return (
    <group>
      <Part geo={ring(1.36, 0.07, Math.PI)} color={HEADSET} position={[0, -0.06, 0]} scale={[1, 1.17, 2]} />
      {([-1, 1] as const).map((s) => (
        <group key={s} position={[1.3 * s, -0.2, 0]}>
          <Part geo={ball()} color={HEADSET_DARK} scale={[0.17, 0.36, 0.35]} />
          <Part geo={ball()} color={HEADSET} scale={[0.15, 0.31, 0.3]} position={[0.11 * s, 0, 0]} />
          <Part geo={ring(0.17, 0.014)} color={HEADSET_DARK} position={[0.25 * s, 0, 0]} rotation={[0, Math.PI / 2, 0]} />
        </group>
      ))}
      <Part geo={tube("mic", [[1.32, -0.45, 0.12], [1.28, -0.72, 0.42], [0.98, -0.8, 0.84], [0.55, -0.76, 1.08]], { width: () => 0.028 })} color={HEADSET_DARK} />
      <Part geo={ball()} color={HEADSET_DARK} scale={[0.12, 0.07, 0.07]} position={[0.48, -0.75, 1.1]} rotation={[0, 0.4, 0]} />
    </group>
  );
}

// ── all together ───────────────────────────────────────────────────────

export function Head({ eyes = "open", headset = false }: { eyes?: Eyes; headset?: boolean }) {
  return (
    <group>
      <Skull eyes={eyes} />
      <Solid geo={hairGeometry()} material={hairMaterial()} />
      {/* the headset band presses the loose strands flat */}
      {headset ? <Headset /> : <Solid geo={strandsGeometry()} material={hairMaterial()} />}
    </group>
  );
}
