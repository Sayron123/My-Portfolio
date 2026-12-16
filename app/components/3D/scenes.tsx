"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import { Arm, HEAD_Y, Leg, Torso } from "./Body";
import { FeetShadow, RoomShadow } from "./Cove";
import { Head, type Eyes } from "./Head";
import { Blob, box, cable, drawn, lathe, Part, puff, ball } from "./kit";
import type { Mood } from "./moods";
import {
  AlarmClock,
  BedsideLamp,
  Bin,
  Cloud,
  Controller,
  DeskLamp,
  EnergyCan,
  Floor,
  GlassOfWater,
  Keyboard,
  Laptop,
  Monitor,
  Moon,
  Mouse,
  Mug,
  Nightstand,
  Notebook,
  OfficeChair,
  Pencil,
  Plant,
  Rug,
  Star,
  Table,
  Tower,
  WOOD,
  WOOD_DARK,
} from "./props";

/** The four scenes. In each one he faces +z; Scene.tsx turns the whole thing toward the camera. */

export type SceneProps = {
  pointer: RefObject<{ x: number; y: number }>;
  /** True when the visitor asked for less motion. */
  still: boolean;
};

/** His head, on a neck that looks at the pointer. `turn` is where it points at rest: [nod, yaw, tilt]. */
function LookingHead({
  pointer,
  still,
  turn = [0, 0, 0],
  look = 1,
  nod = 0,
  eyes,
  headset,
}: SceneProps & { turn?: [number, number, number]; look?: number; nod?: number; eyes?: Eyes; headset?: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    const g = ref.current;
    if (!g) return;
    const t = still ? 0 : clock.elapsedTime;
    const k = 1 - Math.exp(-Math.min(delta, 0.05) * 6);
    const p = pointer.current;
    g.rotation.x += (turn[0] + p.y * 0.14 * look + Math.sin(t * 2.2) * 0.012 + Math.sin(t * 4.4) * nod - g.rotation.x) * k;
    g.rotation.y += (turn[1] + p.x * 0.32 * look - g.rotation.y) * k;
    g.rotation.z += (turn[2] + Math.sin(t * 1.1) * 0.018 - g.rotation.z) * k;
  });
  // turns about the chin
  return (
    <group position={[0, HEAD_Y - 0.9, 0]}>
      <group ref={ref} rotation={turn}>
        <group position={[0, 0.9, 0]}>
          <Head eyes={eyes} headset={headset} />
        </group>
      </group>
    </group>
  );
}

function Breathing({ still, children }: { still: boolean; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!still) ref.current?.scale.set(1, 1 + Math.sin(clock.elapsedTime * 2.2) * 0.008, 1);
  });
  return <group ref={ref}>{children}</group>;
}

// ── hello ──────────────────────────────────────────────────────────────

function Hello(props: SceneProps) {
  const sway = useRef<THREE.Group>(null);
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (props.still) return;
    const t = clock.elapsedTime;
    if (sway.current) sway.current.rotation.y = Math.sin(t * 0.8) * 0.15;
    if (left.current) left.current.rotation.z = Math.sin(t * 2.2) * 0.05;
    if (right.current) right.current.rotation.z = -Math.sin(t * 2.2) * 0.05;
  });
  // a relaxed A-pose: arms about 35 degrees out, palms to the body, thumbs turned a little to the front
  const arm = { elbow: [0.743, 1.28, -0.015], wrist: [0.948, 1.07, 0.05] } as const;
  const twist = -0.64;
  const rise = 0.2; // standing, his legs are 20% longer than in the seated scenes
  return (
    <group>
      <group ref={sway}>
        <FeetShadow />
        <Leg side={-1} knee={[0.31, 0.6, 0.01]} ankle={[0.345, 0.22, 0]} toe={[0.2, 0, 1]} rise={rise} />
        <Leg side={1} knee={[0.31, 0.6, 0.01]} ankle={[0.345, 0.22, 0]} toe={[0.2, 0, 1]} rise={rise} />
        <group position={[0, rise, 0]}>
          <Breathing still={props.still}>
            <Torso />
            <Arm side={-1} elbow={[...arm.elbow]} wrist={[...arm.wrist]} twist={twist} swing={right} />
            <Arm side={1} elbow={[...arm.elbow]} wrist={[...arm.wrist]} twist={twist} swing={left} />
            <LookingHead {...props} />
          </Breathing>
        </group>
      </group>
    </group>
  );
}

// ── productive ─────────────────────────────────────────────────────────

/** Small quick taps, out of step with each other. */
function useTaps(still: boolean, speed: number, size: number) {
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (still) return;
    const t = clock.elapsedTime * speed;
    if (left.current) left.current.rotation.x = Math.max(0, Math.sin(t) + Math.sin(t * 0.37)) * -size;
    if (right.current) right.current.rotation.x = Math.max(0, Math.sin(t + 2) + Math.sin(t * 0.41 + 1)) * -size;
  });
  return { left, right };
}

function Productive(props: SceneProps) {
  const { left, right } = useTaps(props.still, 15, 0.035);
  const desk = 1.28;
  return (
    <group>
      <RoomShadow />
      <Floor kind="oak" />
      <OfficeChair position={[-0.03, 0, -0.72]} />
      <group position={[-0.03, 0, -0.62]}>
        {([-1, 1] as const).map((s) => (
          <Leg key={s} side={s} knee={[0.28, 0.82, 0.62]} ankle={[0.28, 0.22, 0.72]} />
        ))}
        <Breathing still={props.still}>
          <Torso />
          <Arm side={-1} elbow={[0.66, 1.43, 0.42]} wrist={[0.365, 1.52, 1.01]} reach={[-0.15, -0.28, 1]} swing={right} />
          <Arm side={1} elbow={[0.66, 1.43, 0.42]} wrist={[0.365, 1.52, 1.01]} reach={[-0.15, -0.28, 1]} swing={left} />
          <LookingHead {...props} turn={[-0.155, -0.315, 0.025]} look={0.6} nod={0.008} />
        </Breathing>
      </group>

      <Table size={[3.6, desk, 1.3]} color="#cb9a6b" position={[0.05, 0, 0.78]} />
      <group position={[0, desk, 0]}>
        <Laptop position={[-0.03, 0, 0.745]} />
        <Notebook position={[-1.3, 0, 0.62]} rotation={[0, 0.12, 0]} />
        <Pencil position={[-1.15, 0, 1.12]} rotation={[0, 0.35, 0]} />
        <Mug position={[1.02, 0, 0.31]} />
        <DeskLamp position={[1.55, 0, 0.635]} />
        <Plant position={[1.58, 0, 1.12]} />
        <Part geo={box(0.3, 0.07, 0.22, 0.025)} color="#cdbf9f" position={[0.95, 0.035, 1.0]} />
        <Blob color="#ffd97a" opacity={0.55} size={1.7} position={[1.2, 0.95, 0.52]} rotation={[0, -Math.PI / 4, 0]} />
      </group>
      <Bin position={[-1.61, 0, -1.17]} />
    </group>
  );
}

// ── playing ────────────────────────────────────────────────────────────

function plaid() {
  const t = drawn("plaid", 512, (ctx, s) => {
    ctx.fillStyle = "#6f9ba0";
    ctx.fillRect(0, 0, s, s);
    const stripe = (at: number, w: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(at * s, 0, w * s, s);
      ctx.fillRect(0, at * s, s, w * s);
    };
    stripe(0.1, 0.3, "rgba(58,98,108,0.45)");
    stripe(0.22, 0.05, "rgba(220,235,230,0.5)");
    stripe(0.68, 0.04, "rgba(220,235,230,0.38)");
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(7, 3);
  return t;
}

function Playing(props: SceneProps) {
  const bounce = useRef<THREE.Group>(null);
  const { left, right } = useTaps(props.still, 19, 0.018);
  useFrame(({ clock }) => {
    // leans into the turns
    if (bounce.current && !props.still) bounce.current.rotation.z = Math.sin(clock.elapsedTime * 1.7) * 0.035;
  });
  const top = 0.78;
  return (
    <group>
      <RoomShadow />
      <Floor kind="plaster" />
      <Rug size={[2.3, 2.5]} position={[0.55, 0, -0.55]} />
      <Part
        geo={lathe("cushion", [[0, 0.04], [0.75, 0.04], [1.08, 0.12], [1.2, 0.3], [1.08, 0.5], [0.82, 0.56], [0.5, 0.44], [0, 0.4]], { smooth: true })}
        map={plaid()}
        color="#6f9ba0"
        position={[0.26, 0, -0.53]}
        receiveShadow
      />
      <group position={[0.26, -0.208, -0.53]} ref={bounce}>
        <Leg side={-1} knee={[0.72, 0.9, 0.42]} ankle={[0.05, 0.86, 0.78]} toe={[-1, -0.1, 0.3]} />
        <Leg side={1} knee={[0.74, 0.92, 0.36]} ankle={[0.12, 0.94, 0.62]} toe={[-1, -0.1, 0.35]} />
        <Breathing still={props.still}>
          <Torso />
          <Arm side={-1} elbow={[0.68, 1.3, 0.28]} wrist={[0.434, 1.35, 0.68]} reach={[-0.32, -0.18, 1]} twist={-0.7} swing={right} />
          <Arm side={1} elbow={[0.68, 1.3, 0.28]} wrist={[0.434, 1.35, 0.68]} reach={[-0.32, -0.18, 1]} twist={-0.7} swing={left} />
          <Controller position={[0, 1.395, 0.935]} rotation={[0.2, 0, 0]} scale={1.18} />
          <LookingHead {...props} turn={[-0.19, 0.345, -0.015]} look={0.6} headset />
        </Breathing>
      </group>

      <Table size={[3.5, top, 1.15]} position={[-0.2, 0, 1.3]} />
      <group position={[0, top, 0]}>
        <Monitor position={[-0.55, 0, 1.39]} />
        <Keyboard position={[0.1, 0, 0.98]} />
        <Mouse position={[0.9, 0, 1.08]} />
        <Part geo={box(0.42, 0.15, 0.36, 0.03)} color="#45464e" position={[0.95, 0.075, 1.6]} />
        <Part geo={box(0.05, 0.02, 0.01, 0.004)} color="#6fe08a" glow position={[1.05, 0.07, 1.782]} />
        <EnergyCan position={[-1.68, 0, 1.07]} />
        <Mug color="#f4f1ea" position={[-1.28, 0, 1.6]} rotation={[0, Math.PI, 0]} />
        <Plant position={[-1.72, 0, 1.52]} />
      </group>
      <Tower position={[-1.25, 0, 1.24]} />
      <Part geo={cable("screen-cable", [[-0.65, 1.28, 1.48], [-0.65, 0.90, 1.68], [-0.56, 0.79, 1.94], [-0.52, 0.21, 1.99], [-1.05, 0.084, 1.89], [-1.15, 0.2, 1.54]])} color="#34353b" />
      <Blob color="#a9e0f2" opacity={0.5} size={2} position={[-0.6, 1.75, 1.1]} rotation={[0, Math.PI / 4, 0]} />
    </group>
  );
}

// ── sleepy ─────────────────────────────────────────────────────────────

const BLANKET = "#819fc0";

const blanketGeometry = () =>
  puff("blanket", [1.17, 0.42, 0.96], 0.41, (p) => {
    const up = Math.max(0, p.y / 0.42);
    const body = Math.exp(-((p.x / 0.55) ** 2)); // the shape of him underneath
    p.y += up * (body * 0.24 * (1 - 0.35 * Math.max(0, p.z)) + Math.sin(p.x * 7 + p.z * 3) * 0.03);
    if (p.y < 0) {
      // the hem hangs in waves
      const down = Math.min(1, -p.y / 0.42);
      const wave = Math.sin(p.z * 6.5 + p.x * 5);
      p.y *= 1.33 + 0.24 * wave;
      p.x *= 1 + down * (0.075 + 0.06 * wave);
      if (p.z > 0) p.z *= 1 + down * (0.06 + 0.05 * wave);
    }
  });

function Bedframe() {
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Part geo={box(0.2, 2.0, 0.2, 0.03)} color={WOOD} position={[1.12 * s, 1.0, -1.9]} />
          <Part geo={ball(0.15)} color={WOOD_DARK} position={[1.12 * s, 2.12, -1.9]} />
          <Part geo={box(0.12, 0.24, 3.7, 0.03)} color={WOOD} position={[1.06 * s, 0.4, 0]} />
          <Part geo={box(0.2, 0.5, 0.2, 0.03)} color={WOOD} position={[1.06 * s, 0.25, 1.86]} />
        </group>
      ))}
      <Part geo={box(2.1, 0.24, 0.12, 0.03)} color={WOOD} position={[0, 0.4, 1.86]} />
      {/* arched headboard */}
      <Part
        geo={puff("headboard", [1.04, 0.85, 0.07], 0.2, (p) => {
          if (p.y > 0) p.y += 0.42 * (1 - (p.x / 1.04) ** 2);
        })}
        color={WOOD}
        position={[0, 1.05, -1.9]}
      />
    </group>
  );
}

function Sleepy(props: SceneProps) {
  const head = useRef<THREE.Group>(null);
  const cover = useRef<THREE.Group>(null);
  const sky = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (props.still) return;
    const t = clock.elapsedTime;
    const breath = Math.sin(t * 1.5);
    if (head.current) head.current.position.y = 1.72 + breath * 0.012;
    if (cover.current) cover.current.scale.y = 1 + breath * 0.025;
    sky.current?.children.forEach((c, i) => {
      c.position.y = (c.userData.y as number) + Math.sin(t * 0.9 + i * 1.3) * 0.05;
      c.rotation.z = Math.sin(t * 0.7 + i) * 0.09;
    });
  });
  const face: [number, number, number] = [0, -Math.PI / 4, 0]; // turned to the camera
  return (
    <group>
      <RoomShadow />
      <Floor kind="walnut" />
      <Rug size={[0.85, 1.7]} position={[-1.6, 0, 0.55]} />
      <Bedframe />
      <Part geo={puff("mattress", [1.02, 0.24, 1.84], 0.22)} color="#f7f4ec" position={[0, 0.7, 0]} receiveShadow />
      <Part
        geo={puff("pillow", [0.965, 0.24, 0.6], 0.6, (p) => {
          // pinched corners
          p.y *= 1 - 0.45 * (Math.abs(p.x) / 0.86) ** 3 * (Math.abs(p.z) / 0.52) ** 2;
        })}
        color="#ffffff"
        position={[0, 1.15, -1.15]}
        rotation={[0.32, 0, 0]}
        receiveShadow
      />
      {/* him, lying down: the body under the covers, the head on the pillow */}
      <group position={[0, 0.895, 1.29]} rotation={[-Math.PI / 2 + 0.155, 0, 0]} scale={0.72}>
        <Torso />
        <Arm side={-1} elbow={[0.6, 1.3, -0.12]} wrist={[0.6, 1.0, -0.15]} />
        <Arm side={1} elbow={[0.6, 1.3, -0.12]} wrist={[0.6, 1.0, -0.15]} />
      </group>
      <group ref={head} position={[0, 1.72, -0.72]} rotation={[-0.72, -0.19, 0.04]} scale={0.6}>
        <Head eyes="closed" />
      </group>
      <group ref={cover} position={[0, 0.928, 1.24]}>
        <Part geo={blanketGeometry()} color={BLANKET} receiveShadow />
        {/* folded edge */}
        <Part
          geo={puff("fold", [1.2, 0.47, 0.19], 0.42, (p) => {
            const body = Math.exp(-((p.x / 0.55) ** 2));
            if (p.y > 0) p.y += (p.y / 0.47) * (body * 0.2 + 0.03 * Math.sin(p.x * 7));
          })}
          color="#a9c8e6"
          position={[0, 0.058, -0.855]}
        />
      </group>

      <Nightstand position={[-1.67, 0, -1.5]} />
      <AlarmClock position={[-1.75, 0.95, -1.5]} rotation={[0, -0.55, 0]} />
      <GlassOfWater position={[-1.45, 0.95, -1.28]} />
      <Nightstand position={[1.67, 0, -1.5]} />
      <BedsideLamp position={[1.67, 0.95, -1.5]} />
      <Blob color="#ffd98a" opacity={0.6} size={2.4} position={[1.67, 1.6, -1.45]} rotation={face} />

      <group ref={sky}>
        <Moon rotation={face} position={[-0.68, 3.19, -1.53]} userData={{ y: 3.19 }} scale={0.86} />
        <Cloud rotation={face} scale={0.79} position={[-1.45, 2.74, -1.67]} userData={{ y: 2.74 }} />
        <Star rotation={face} position={[-2.02, 1.98, -1.35]} userData={{ y: 1.98 }} scale={0.79} />
        <Star rotation={face} position={[-0.19, 3.61, -1.3]} userData={{ y: 3.61 }} scale={0.75} />
        <Star rotation={face} position={[0.07, 3.0, -1.39]} userData={{ y: 3.0 }} scale={0.75} />
        <Cloud rotation={face} scale={0.79} position={[0.81, 3.19, -1.43]} userData={{ y: 3.19 }} />
        <Star rotation={face} position={[1.93, 2.61, -1.2]} userData={{ y: 2.61 }} scale={0.98} />
      </group>
    </group>
  );
}

// ── what Scene.tsx needs to know about each one ────────────────────────

export type View = {
  Component: (p: SceneProps) => ReactNode;
  /** Turn of the whole scene, in radians. */
  yaw: number;
  /** How far the camera looks down, in radians. */
  pitch: number;
  /** Height the camera aims at, and half the width and height it must keep in view. */
  aim: number;
  fit: [number, number];
  /** Height of the studio floor. The rooms stand on it with their own slab. */
  floor: number;
};

export const VIEWS: Record<Mood, View> = {
  hello: { Component: Hello, yaw: 0, pitch: 0.078, aim: 2.28, fit: [1.86, 2.88], floor: 0 },
  productive: { Component: Productive, yaw: Math.PI / 4, pitch: 0.465, aim: 1.5, fit: [3.48, 3.55], floor: -0.28 },
  playing: { Component: Playing, yaw: -Math.PI / 4, pitch: 0.465, aim: 1.5, fit: [3.48, 3.55], floor: -0.28 },
  sleepy: { Component: Sleepy, yaw: Math.PI / 4, pitch: 0.51, aim: 1.32, fit: [3.48, 3.55], floor: -0.28 },
};
