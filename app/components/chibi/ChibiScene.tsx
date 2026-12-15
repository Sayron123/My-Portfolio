"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import type { Mood } from "./moods";

/**
 * A procedural chibi of Say, built from simple shapes with toon shading and ink outlines
 * so it matches the hand-drawn look of the site. Based on his sketch: messy black hair,
 * big dark eyes, a mole under the eye, navy zip jacket, black pants.
 */

const C = {
  skin: "#fde6d3",
  hair: "#1c1c22",
  jacket: "#2a3f86",
  jacketDark: "#1f2f66",
  pants: "#1f1f24",
  shoe: "#2c2c33",
  hand: "#fbf7f1",
  zip: "#c9cdd8",
  ink: "#121214",
  mouth: "#5b2025",
  tongue: "#e0717a",
  blush: "#ff8f9c",
};

const OUTLINE = 0.028;

// Ink is dark on paper; on the dark theme it turns light so he doesn't vanish.
const InkColor = createContext(C.ink);

// Three-step ramp for a flat, comic-style toon shade.
function useToonRamp() {
  return useMemo(() => {
    const data = new Uint8Array([185, 185, 185, 255, 228, 228, 228, 255, 255, 255, 255, 255]);
    const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  }, []);
}

type Ramp = THREE.DataTexture;

function Toon({ color, ramp }: { color: string; ramp: Ramp }) {
  return <meshToonMaterial color={color} gradientMap={ramp} />;
}

/**
 * Ink outline (inverted hull): a slightly bigger copy of the parent mesh's shape,
 * drawn inside out in ink, so only a rim shows around the edges like a pen line.
 */
function Ink({ thickness = OUTLINE }: { thickness?: number }) {
  const color = useContext(InkColor);
  const ref = useRef<THREE.Mesh>(null);
  useLayoutEffect(() => {
    const hull = ref.current;
    const parent = hull?.parent as THREE.Mesh | null;
    if (!hull || !parent?.geometry) return;
    hull.geometry = parent.geometry;
    parent.geometry.computeBoundingSphere();
    const r = parent.geometry.boundingSphere?.radius || 1;
    hull.scale.setScalar(1 + thickness / r);
  }, [thickness]);
  return (
    <mesh ref={ref} raycast={() => null}>
      <meshBasicMaterial color={color} side={THREE.BackSide} />
    </mesh>
  );
}

function Flat({ color, opacity = 1 }: { color: string; opacity?: number }) {
  return <meshBasicMaterial color={color} transparent={opacity < 1} opacity={opacity} toneMapped={false} />;
}

// ── face parts ─────────────────────────────────────────────────────────
// Head-local space: the head is a unit sphere; the face looks down +z.

function EyeOpen({ side, eyeRef }: { side: 1 | -1; eyeRef: (el: THREE.Group | null) => void }) {
  const x = 0.38 * side;
  return (
    <group position={[x, -0.12, 0.9]} ref={eyeRef}>
      <mesh scale={[0.17, 0.22, 0.07]}>
        <sphereGeometry args={[1, 24, 16]} />
        <Flat color={C.ink} />
      </mesh>
      <mesh position={[-0.06, 0.08, 0.07]}>
        <sphereGeometry args={[0.045, 12, 8]} />
        <Flat color="#ffffff" />
      </mesh>
      <mesh position={[0.05, -0.08, 0.065]}>
        <sphereGeometry args={[0.022, 10, 8]} />
        <Flat color="#ffffff" />
      </mesh>
    </group>
  );
}

/** A curved stroke: ∪ when flip is false, ∩ when flip is true. */
function Arc({ position, radius, tube = 0.026, flip = false, color = C.ink }: { position: [number, number, number]; radius: number; tube?: number; flip?: boolean; color?: string }) {
  return (
    <mesh position={position} rotation={[0, 0, flip ? 0 : Math.PI]}>
      <torusGeometry args={[radius, tube, 8, 24, Math.PI]} />
      <Flat color={color} />
    </mesh>
  );
}

function Face({ mood, eyeRefs, browRefs }: { mood: Mood; eyeRefs: RefObject<(THREE.Group | null)[]>; browRefs: RefObject<(THREE.Mesh | null)[]> }) {
  const setEye = (i: number) => (el: THREE.Group | null) => {
    eyeRefs.current[i] = el;
  };
  const setBrow = (i: number) => (el: THREE.Mesh | null) => {
    browRefs.current[i] = el;
  };

  return (
    <group>
      {/* eyes */}
      {mood === "sleepy" && (
        <>
          <Arc position={[-0.38, -0.08, 0.93]} radius={0.14} />
          <Arc position={[0.38, -0.08, 0.93]} radius={0.14} />
        </>
      )}
      {mood === "playing" && (
        <>
          <Arc position={[-0.38, -0.16, 0.93]} radius={0.14} flip />
          <Arc position={[0.38, -0.16, 0.93]} radius={0.14} flip />
        </>
      )}
      {mood === "productive" && (
        <>
          <EyeOpen side={-1} eyeRef={setEye(0)} />
          <EyeOpen side={1} eyeRef={setEye(1)} />
        </>
      )}

      {/* heavy upper lash line, like the sketch (hidden when the eyes are arcs) */}
      {mood === "productive" &&
        ([-1, 1] as const).map((s) => (
          <mesh key={s} position={[0.4 * s, 0.09, 0.93]} rotation={[0, 0.35 * s, Math.PI / 2 - 0.12 * s]}>
            <capsuleGeometry args={[0.032, 0.3, 4, 8]} />
            <Flat color={C.ink} />
          </mesh>
        ))}

      {/* brows, drawn over the bangs the anime way */}
      {([-1, 1] as const).map((s, i) => (
        <mesh key={s} ref={setBrow(i)} position={[0.36 * s, 0.24, 0.99]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.022, 0.13, 4, 8]} />
          <Flat color={C.ink} />
        </mesh>
      ))}

      {/* mouth */}
      {mood === "productive" && (
        <>
          <Arc position={[-0.055, -0.42, 0.905]} radius={0.055} tube={0.016} />
          <Arc position={[0.055, -0.42, 0.905]} radius={0.055} tube={0.016} />
        </>
      )}
      {mood === "sleepy" && (
        <mesh position={[0, -0.43, 0.9]}>
          <torusGeometry args={[0.04, 0.016, 8, 20]} />
          <Flat color={C.ink} />
        </mesh>
      )}
      {mood === "playing" && (
        <group position={[0, -0.36, 0.93]}>
          <mesh>
            <circleGeometry args={[0.13, 24, Math.PI, Math.PI]} />
            <Flat color={C.mouth} />
          </mesh>
          <mesh position={[0, -0.075, 0.002]} scale={[1, 0.6, 1]}>
            <circleGeometry args={[0.06, 16]} />
            <Flat color={C.tongue} />
          </mesh>
        </group>
      )}

      {/* mole under the eye */}
      <mesh position={[-0.56, -0.34, 0.76]}>
        <sphereGeometry args={[0.03, 10, 8]} />
        <Flat color={C.ink} />
      </mesh>

      {/* blush when he's having fun */}
      {mood === "playing" &&
        ([-1, 1] as const).map((s) => (
          <mesh key={s} position={[0.56 * s, -0.24, 0.8]} rotation={[0, 0.6 * s, 0]} scale={[0.13, 0.06, 0.02]}>
            <sphereGeometry args={[1, 16, 8]} />
            <Flat color={C.blush} opacity={0.45} />
          </mesh>
        ))}
    </group>
  );
}

// ── hair ───────────────────────────────────────────────────────────────

// Strands that hang over the forehead and sides: [angle around the head, length, width, tilt]
const STRANDS: [number, number, number, number][] = [
  [-1.45, 0.7, 0.22, 0.25],
  [-1.15, 0.6, 0.22, 0.2],
  [-0.82, 0.52, 0.21, 0.12],
  [-0.5, 0.5, 0.2, 0.05],
  [-0.18, 0.54, 0.21, -0.04],
  [0.14, 0.5, 0.2, 0.06],
  [0.46, 0.53, 0.21, -0.08],
  [0.8, 0.5, 0.21, -0.14],
  [1.12, 0.6, 0.22, -0.2],
  [1.42, 0.7, 0.22, -0.25],
];

// Spikes around the crown for a messy outline: [angle around, angle from top, length]
const SPIKES: [number, number, number][] = [
  [-2.6, 1.15, 0.36],
  [-1.9, 0.95, 0.34],
  [-1.2, 0.75, 0.3],
  [1.3, 0.8, 0.3],
  [2.0, 1.0, 0.34],
  [2.7, 1.2, 0.36],
  [3.14, 1.3, 0.38],
];

function Hair({ ramp }: { ramp: Ramp }) {
  return (
    <group>
      {/* volume: covers the top and back, hairline sits high at the front behind the bangs */}
      <mesh rotation={[-0.62, 0, 0]} scale={[1.08, 1.06, 1.08]}>
        <sphereGeometry args={[1, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        <meshToonMaterial color={C.hair} gradientMap={ramp} side={THREE.DoubleSide} />
        <Ink />
      </mesh>
      {/* bangs and side locks: flat cones hanging down, tips flicked out a little */}
      {STRANDS.map(([a, len, w, tilt], i) => (
        <group key={i} rotation={[0, a, 0]}>
          <mesh
            position={[0, 0.62 - len / 2 + 0.08, 0.99]}
            rotation={[Math.PI - 0.32, 0, Math.PI + tilt]}
            scale={[1, 1, 0.5]}
          >
            <coneGeometry args={[w, len, 12]} />
            <Toon color={C.hair} ramp={ramp} />
            <Ink thickness={0.022} />
          </mesh>
        </group>
      ))}
      {/* crown spikes */}
      {SPIKES.map(([a, polar, len], i) => (
        <group key={i} rotation={[0, a, 0]}>
          <group rotation={[polar, 0, 0]}>
            <mesh position={[0, 1.02 + len / 2 - 0.08, 0]} scale={[1, 1, 0.6]}>
              <coneGeometry args={[0.16, len, 10]} />
              <Toon color={C.hair} ramp={ramp} />
              <Ink thickness={0.02} />
            </mesh>
          </group>
        </group>
      ))}
      {/* cowlick on top */}
      <mesh position={[0.12, 1.12, 0.1]} rotation={[0.2, 0, -0.55]}>
        <coneGeometry args={[0.08, 0.4, 10]} />
        <Toon color={C.hair} ramp={ramp} />
        <Ink thickness={0.018} />
      </mesh>
      <mesh position={[-0.1, 1.1, 0]} rotation={[-0.3, 0, 0.65]}>
        <coneGeometry args={[0.07, 0.34, 10]} />
        <Toon color={C.hair} ramp={ramp} />
        <Ink thickness={0.018} />
      </mesh>
    </group>
  );
}

// ── body ───────────────────────────────────────────────────────────────

function Arm({ side, armRef, ramp }: { side: 1 | -1; armRef: RefObject<THREE.Group | null>; ramp: Ramp }) {
  return (
    <group position={[0.45 * side, 1.22, 0]} ref={armRef}>
      <mesh position={[0, -0.27, 0]}>
        <capsuleGeometry args={[0.12, 0.32, 6, 14]} />
        <Toon color={C.jacket} ramp={ramp} />
        <Ink />
      </mesh>
      <mesh position={[0, -0.6, 0]}>
        <sphereGeometry args={[0.14, 18, 14]} />
        <Toon color={C.hand} ramp={ramp} />
        <Ink />
      </mesh>
    </group>
  );
}

type Target = {
  armX: [number, number];
  armZ: [number, number];
  headX: number;
  headZ: number;
  breathe: number;
  breatheSpeed: number;
  look: number;
};

const TARGETS: Record<Mood, Target> = {
  productive: { armX: [-1.15, -1.15], armZ: [0.16, -0.16], headX: 0.16, headZ: 0, breathe: 0.015, breatheSpeed: 2, look: 0.6 },
  sleepy: { armX: [0.05, 0.05], armZ: [-0.1, 0.1], headX: 0.32, headZ: 0.22, breathe: 0.035, breatheSpeed: 1.2, look: 0.15 },
  playing: { armX: [-1.0, -1.0], armZ: [0.5, -0.5], headX: 0.05, headZ: 0, breathe: 0.02, breatheSpeed: 3, look: 0.4 },
};

function Chibi({
  mood,
  pointer,
  reducedMotion,
  onPick,
}: {
  mood: Mood;
  pointer: RefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  onPick: () => void;
}) {
  const ramp = useToonRamp();
  const ink = useContext(InkColor);
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const eyes = useRef<(THREE.Group | null)[]>([null, null]);
  const brows = useRef<(THREE.Mesh | null)[]>([null, null]);
  const pop = useRef(0);
  const nextBlink = useRef(2);

  // squash-and-stretch pop when the mood changes
  useEffect(() => {
    pop.current = 1;
  }, [mood]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 20);
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    const g = TARGETS[mood];
    const k = 1 - Math.exp(-dt * 7);
    const damp = (cur: number, to: number) => cur + (to - cur) * k;

    pop.current = Math.max(0, pop.current - dt * 2.6);
    const p = Math.sin(pop.current * Math.PI) * pop.current;

    // whole-body motion per mood
    let y = 0;
    let rz = 0;
    let lean = 0;
    if (mood === "playing") {
      y = Math.abs(Math.sin(t * 4.6)) * 0.12;
      rz = Math.sin(t * 2.4) * 0.12;
    } else if (mood === "sleepy") {
      rz = Math.sin(t * 0.8) * 0.05;
    } else {
      lean = 0.06;
      y = Math.abs(Math.sin(t * 3)) * 0.015;
    }

    if (root.current) {
      root.current.position.y = damp(root.current.position.y, y);
      root.current.rotation.z = damp(root.current.rotation.z, rz);
      root.current.rotation.x = damp(root.current.rotation.x, lean);
      const b = 1 + Math.sin(t * g.breatheSpeed) * g.breathe;
      root.current.scale.set(1 + p * 0.08, (1 - p * 0.12) * 1, 1 + p * 0.08);
      if (body.current) body.current.scale.set(1, b, 1);
    }

    if (shadow.current) {
      const s = 1 - (root.current?.position.y ?? 0) * 1.6;
      shadow.current.scale.set(s, s, s);
    }

    // arms
    [armL.current, armR.current].forEach((arm, i) => {
      if (!arm) return;
      const phase = i === 0 ? 0 : Math.PI;
      let jx = 0;
      if (mood === "productive") jx = Math.sin(t * 16 + phase) * 0.12 + Math.sin(t * 7.3 + phase) * 0.04;
      if (mood === "playing") jx = Math.sin(t * 22 + phase * 0.6) * 0.06;
      if (mood === "sleepy") jx = Math.sin(t * 0.9 + phase) * 0.04;
      arm.rotation.x = damp(arm.rotation.x, g.armX[i] + jx);
      arm.rotation.z = damp(arm.rotation.z, g.armZ[i]);
    });

    // head: follows the pointer, nods while typing, droops when sleepy
    if (head.current) {
      const px = pointer.current?.x ?? 0;
      const py = pointer.current?.y ?? 0;
      let hx = g.headX + py * 0.18 * g.look;
      let hz = g.headZ;
      if (mood === "productive") hx += Math.sin(t * 5) * 0.03;
      if (mood === "sleepy") {
        // slowly nods off, then catches himself
        const cycle = (t % 5.5) / 5.5;
        hx += cycle < 0.85 ? cycle * 0.18 : 0.18 - ((cycle - 0.85) / 0.15) * 0.18;
        hz += Math.sin(t * 0.8) * 0.05;
      }
      if (mood === "playing") hz += Math.sin(t * 2.4 + 0.4) * 0.14;
      head.current.rotation.x = damp(head.current.rotation.x, hx);
      head.current.rotation.y = damp(head.current.rotation.y, px * 0.45 * g.look);
      head.current.rotation.z = damp(head.current.rotation.z, hz);
    }

    // blink (open eyes only)
    if (state.clock.elapsedTime > nextBlink.current + 0.14) nextBlink.current = state.clock.elapsedTime + 2.2 + Math.random() * 2.5;
    const blinking = !reducedMotion && state.clock.elapsedTime > nextBlink.current;
    eyes.current.forEach((e) => {
      if (!e) return;
      const open = mood === "productive" ? 0.82 : 1;
      e.scale.y = damp(e.scale.y, blinking ? 0.08 : open);
    });

    // brows
    const browTilt = mood === "productive" ? 0.3 : mood === "sleepy" ? -0.22 : -0.12;
    const browY = mood === "playing" ? 0.3 : mood === "sleepy" ? 0.2 : 0.22;
    brows.current.forEach((b, i) => {
      if (!b) return;
      const s = i === 0 ? -1 : 1;
      b.rotation.z = damp(b.rotation.z, Math.PI / 2 + browTilt * s);
      b.position.y = damp(b.position.y, browY);
    });
  });

  return (
    <group>
      {/* soft ground shadow */}
      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <circleGeometry args={[0.75, 32]} />
        <meshBasicMaterial color={ink === C.ink ? "#000000" : "#ffffff"} transparent opacity={0.1} depthWrite={false} />
      </mesh>

      <group
        ref={root}
        onClick={(e) => {
          e.stopPropagation();
          onPick();
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        {/* legs + shoes */}
        {([-1, 1] as const).map((s) => (
            <group key={s} position={[0.19 * s, 0, 0]}>
              <mesh position={[0, 0.38, 0]}>
                <capsuleGeometry args={[0.16, 0.28, 6, 14]} />
                <Toon color={C.pants} ramp={ramp} />
                <Ink />
              </mesh>
              <mesh position={[0, 0.09, 0.05]} scale={[1, 0.6, 1.35]}>
                <sphereGeometry args={[0.19, 18, 12]} />
                <Toon color={C.shoe} ramp={ramp} />
                <Ink thickness={0.04} />
              </mesh>
            </group>
        ))}

        {/* jacket */}
        <group ref={body} scale={[1.05, 1, 0.82]}>
          <mesh position={[0, 0.95, 0]}>
            <capsuleGeometry args={[0.42, 0.42, 8, 20]} />
            <Toon color={C.jacket} ramp={ramp} />
            <Ink />
          </mesh>
          <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.41, 0.07, 10, 28]} />
            <Toon color={C.jacketDark} ramp={ramp} />
          </mesh>
          <mesh position={[0, 1.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.24, 0.09, 10, 24]} />
            <Toon color={C.jacket} ramp={ramp} />
            <Ink thickness={0.02} />
          </mesh>
          <mesh position={[0, 0.95, 0.425]}>
            <boxGeometry args={[0.025, 0.72, 0.02]} />
            <Flat color={C.zip} />
          </mesh>
          <mesh position={[0, 1.22, 0.435]}>
            <boxGeometry args={[0.05, 0.09, 0.02]} />
            <Flat color={C.zip} />
          </mesh>
        </group>

        {/* neck */}
        <mesh position={[0, 1.36, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.16, 14]} />
          <Toon color={C.skin} ramp={ramp} />
        </mesh>

        <Arm side={-1} armRef={armL} ramp={ramp} />
        <Arm side={1} armRef={armR} ramp={ramp} />

        {/* head pivots at the neck */}
        <group ref={head} position={[0, 1.38, 0]}>
          <group position={[0, 0.95, 0]} scale={[1.04, 0.92, 0.93]}>
            <mesh>
              <sphereGeometry args={[1, 48, 32]} />
              <Toon color={C.skin} ramp={ramp} />
              <Ink thickness={0.03} />
            </mesh>
            {([-1, 1] as const).map((s) => (
              <mesh key={s} position={[1.0 * s, -0.08, 0]} scale={[0.6, 1, 0.8]}>
                <sphereGeometry args={[0.2, 16, 12]} />
                <Toon color={C.skin} ramp={ramp} />
                <Ink thickness={0.05} />
              </mesh>
            ))}
            <Hair ramp={ramp} />
            <Face mood={mood} eyeRefs={eyes} browRefs={brows} />
          </group>
        </group>
      </group>
    </group>
  );
}

export type ChibiSceneProps = {
  theme: "light" | "dark";
  mood: Mood;
  onPick: () => void;
  pointer: RefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  active: boolean;
  lowPower: boolean;
};

export default function ChibiScene({ theme, mood, onPick, pointer, reducedMotion, active, lowPower }: ChibiSceneProps) {
  return (
    <Canvas
      flat
      frameloop={active ? "always" : "never"}
      dpr={lowPower ? 1 : [1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 1.75, 8.2], fov: 30 }}
      onCreated={({ camera }) => camera.lookAt(0, 1.62, 0)}
      style={{ touchAction: "pan-y" }}
    >
      <ambientLight intensity={1.25} />
      <directionalLight position={[2.5, 5, 5]} intensity={1.1} />
      <InkColor.Provider value={theme === "dark" ? "#ecebe6" : C.ink}>
        <Chibi mood={mood} pointer={pointer} reducedMotion={reducedMotion} onPick={onPick} />
      </InkColor.Provider>
    </Canvas>
  );
}
