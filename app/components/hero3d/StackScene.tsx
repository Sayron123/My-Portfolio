"use client";

import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import type { MotionValue } from "framer-motion";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { ACCENT, LAYERS } from "./layers";

type Palette = {
  slab: string;
  ink: string;
  dim: string;
  screen: string;
};

const PALETTES: Record<"light" | "dark", Palette> = {
  light: { slab: "#ffffff", ink: "#18181b", dim: "#d4d4d8", screen: "#f4f4f5" },
  dark: { slab: "#202024", ink: "#e4e4e7", dim: "#3f3f46", screen: "#141417" },
};

// Slab size (x = width, y = thickness, z = depth)
const W = 2.6;
const H = 0.14;
const D = 1.8;
const TOP = H / 2;

export type StackSceneProps = {
  theme: "light" | "dark";
  hovered: number | null;
  onHover: (index: number | null) => void;
  /** 0 → 1 as the hero scrolls out of view. Spreads the layers apart. */
  scrollProgress: MotionValue<number>;
  /** Window pointer position, -1 → 1 on both axes. */
  pointer: RefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  active: boolean;
  lowPower: boolean;
};

export default function StackScene(props: StackSceneProps) {
  const { theme, reducedMotion, active, lowPower } = props;
  const palette = PALETTES[theme];

  return (
    <Canvas
      // Only animate while the hero is on screen and motion is allowed.
      frameloop={active && !reducedMotion ? "always" : "demand"}
      dpr={lowPower ? 1 : [1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 7.4], fov: 32 }}
      style={{ touchAction: "pan-y" }}
      aria-hidden
    >
      <ambientLight intensity={theme === "dark" ? 0.35 : 0.6} />
      <directionalLight position={[3, 6, 4]} intensity={theme === "dark" ? 1.4 : 1.1} />

      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2} position={[0, 4, 2]} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={1} position={[-5, 1, -1]} scale={[3, 6, 1]} />
        <Lightformer form="rect" intensity={1.5} color={ACCENT} position={[5, -1, 2]} scale={[2, 4, 1]} />
      </Environment>

      <Stack {...props} palette={palette} />

      <ContactShadows
        position={[0, -1.9, 0]}
        opacity={theme === "dark" ? 0.6 : 0.3}
        scale={9}
        blur={2.6}
        far={4}
        resolution={lowPower ? 256 : 512}
        color={theme === "dark" ? "#000000" : "#27272a"}
      />
    </Canvas>
  );
}

function Stack({
  palette,
  hovered,
  onHover,
  scrollProgress,
  pointer,
  reducedMotion,
}: StackSceneProps & { palette: Palette }) {
  const tilt = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const layerRefs = useRef<(THREE.Group | null)[]>([]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30);
    // Reduced motion: jump straight to the target, no idle drift, no scroll spread.
    const lambda = reducedMotion ? 1e6 : 6;
    const t = state.clock.elapsedTime;
    const p = pointer.current ?? { x: 0, y: 0 };
    const scroll = reducedMotion ? 0 : scrollProgress.get();

    if (spin.current) {
      const idle = reducedMotion ? 0 : Math.sin(t * 0.35) * 0.12;
      spin.current.rotation.y = THREE.MathUtils.damp(
        spin.current.rotation.y,
        -0.62 + p.x * 0.45 + idle,
        lambda * 0.5,
        dt,
      );
    }
    if (tilt.current) {
      tilt.current.rotation.x = THREE.MathUtils.damp(tilt.current.rotation.x, 0.52 + p.y * 0.12, lambda * 0.5, dt);
      tilt.current.position.y = reducedMotion ? 0 : Math.sin(t * 0.8) * 0.05;
    }

    // Gap between layers: opens on hover, and keeps opening as you scroll past the hero.
    const gap = 0.5 + scroll * 0.55 + (hovered !== null ? 0.12 : 0);
    layerRefs.current.forEach((g, i) => {
      if (!g) return;
      const lift = hovered === i ? 0.16 : 0;
      const target = (1.5 - i) * gap + lift;
      g.position.y = THREE.MathUtils.damp(g.position.y, target, lambda, dt);
      const slide = hovered === i ? 0.12 : 0;
      g.position.x = THREE.MathUtils.damp(g.position.x, slide, lambda, dt);
    });
  });

  return (
    <group ref={tilt}>
      <group ref={spin} rotation={[0, -0.62, 0]}>
        {LAYERS.map((layer, i) => (
          <group
            key={layer.id}
            ref={(el) => {
              layerRefs.current[i] = el;
            }}
            position={[0, (1.5 - i) * 0.5, 0]}
            onPointerOver={(e: ThreeEvent<PointerEvent>) => {
              e.stopPropagation();
              onHover(i);
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              onHover(null);
              document.body.style.cursor = "";
            }}
            onClick={(e: ThreeEvent<MouseEvent>) => {
              e.stopPropagation();
              onHover(hovered === i ? null : i);
            }}
          >
            <Slab palette={palette} highlighted={hovered === i} />
            {i === 0 && <InterfaceDetail palette={palette} lit={hovered === i} />}
            {i === 1 && <ApiDetail palette={palette} lit={hovered === i} />}
            {i === 2 && <DataDetail palette={palette} lit={hovered === i} />}
            {i === 3 && <HardwareDetail palette={palette} lit={hovered === i} />}
          </group>
        ))}
      </group>
    </group>
  );
}

function Slab({ palette, highlighted }: { palette: Palette; highlighted: boolean }) {
  return (
    <group>
      <RoundedBox args={[W, H, D]} radius={0.06} smoothness={4} castShadow>
        <meshPhysicalMaterial color={palette.slab} roughness={0.38} metalness={0.05} clearcoat={0.7} clearcoatRoughness={0.25} />
      </RoundedBox>
      {/* Thin accent edge that lights up on hover */}
      <mesh position={[0, -H / 2 + 0.005, D / 2 + 0.001]}>
        <boxGeometry args={[W - 0.12, 0.012, 0.004]} />
        <meshBasicMaterial color={ACCENT} transparent opacity={highlighted ? 1 : 0.25} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Accent material: glows more when its layer is hovered. */
function Glow({ lit, strength = 1 }: { lit: boolean; strength?: number }) {
  return (
    <meshStandardMaterial
      color={ACCENT}
      emissive={ACCENT}
      emissiveIntensity={(lit ? 1.6 : 0.55) * strength}
      roughness={0.4}
      toneMapped={false}
    />
  );
}

function InterfaceDetail({ palette, lit }: { palette: Palette; lit: boolean }) {
  return (
    <group position={[0, TOP, 0]}>
      {/* Screen */}
      <RoundedBox args={[2.2, 0.025, 1.4]} radius={0.01} smoothness={2} position={[0, 0.0125, 0]}>
        <meshStandardMaterial color={palette.screen} roughness={0.6} />
      </RoundedBox>
      {/* Nav bar */}
      <mesh position={[0, 0.035, -0.5]}>
        <boxGeometry args={[1.9, 0.02, 0.12]} />
        <meshStandardMaterial color={palette.ink} roughness={0.5} />
      </mesh>
      {/* Two cards */}
      {[-0.5, 0.5].map((x) => (
        <RoundedBox key={x} args={[0.85, 0.05, 0.6]} radius={0.02} smoothness={2} position={[x, 0.05, 0.02]}>
          <meshStandardMaterial color={palette.slab} roughness={0.45} />
        </RoundedBox>
      ))}
      {[-0.5, 0.5].map((x) => (
        <mesh key={`l${x}`} position={[x - 0.12, 0.08, -0.08]}>
          <boxGeometry args={[0.5, 0.01, 0.06]} />
          <meshStandardMaterial color={palette.dim} />
        </mesh>
      ))}
      {/* Call to action */}
      <RoundedBox args={[0.6, 0.05, 0.14]} radius={0.02} smoothness={2} position={[-0.65, 0.05, 0.5]}>
        <Glow lit={lit} />
      </RoundedBox>
    </group>
  );
}

function ApiDetail({ palette, lit }: { palette: Palette; lit: boolean }) {
  const xs = [-0.9, -0.45, 0, 0.45, 0.9];
  return (
    <group position={[0, TOP, 0]}>
      {/* Route line */}
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[1.8, 0.012, 0.03]} />
        <Glow lit={lit} strength={0.6} />
      </mesh>
      {xs.map((x, i) => (
        <mesh key={x} position={[x, 0.06, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.08, 24]} />
          {i === 2 ? <Glow lit={lit} /> : <meshStandardMaterial color={palette.ink} roughness={0.4} />}
        </mesh>
      ))}
      {/* Request rows */}
      {[-0.5, 0.5].map((z) => (
        <group key={z} position={[0, 0.02, z]}>
          {xs.slice(0, 4).map((x) => (
            <mesh key={x} position={[x + 0.22, 0, 0]}>
              <boxGeometry args={[0.34, 0.02, 0.1]} />
              <meshStandardMaterial color={palette.dim} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function DataDetail({ palette, lit }: { palette: Palette; lit: boolean }) {
  return (
    <group position={[0, TOP, 0]}>
      {[-0.7, 0, 0.7].map((x, col) => (
        <group key={x} position={[x, 0, 0]}>
          {[0, 1, 2].map((row) => (
            <mesh key={row} position={[0, 0.045 + row * 0.085, 0]}>
              <cylinderGeometry args={[0.26, 0.26, 0.07, 40]} />
              {col === 1 && row === 2 ? (
                <Glow lit={lit} />
              ) : (
                <meshStandardMaterial color={row % 2 ? palette.dim : palette.ink} roughness={0.35} metalness={0.1} />
              )}
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function HardwareDetail({ palette, lit }: { palette: Palette; lit: boolean }) {
  const pins = useMemo(() => {
    const out: [number, number][] = [];
    for (let k = -3; k <= 3; k++) {
      const v = k * 0.1;
      out.push([v, -0.42], [v, 0.42], [-0.42, v], [0.42, v]);
    }
    return out;
  }, []);
  const traces: { pos: [number, number, number]; size: [number, number, number] }[] = [
    { pos: [-0.85, 0.012, -0.2], size: [0.7, 0.01, 0.025] },
    { pos: [0.85, 0.012, 0.2], size: [0.7, 0.01, 0.025] },
    { pos: [0.2, 0.012, -0.68], size: [0.025, 0.01, 0.5] },
    { pos: [-0.2, 0.012, 0.68], size: [0.025, 0.01, 0.5] },
  ];
  return (
    <group position={[0, TOP, 0]}>
      {traces.map((t, i) => (
        <mesh key={i} position={t.pos}>
          <boxGeometry args={t.size} />
          <Glow lit={lit} strength={0.7} />
        </mesh>
      ))}
      {pins.map(([x, z], i) => (
        <mesh key={i} position={[x, 0.02, z]}>
          <boxGeometry args={[0.04, 0.03, 0.04]} />
          <meshStandardMaterial color={palette.dim} metalness={0.6} roughness={0.3} />
        </mesh>
      ))}
      <RoundedBox args={[0.7, 0.09, 0.7]} radius={0.02} smoothness={2} position={[0, 0.05, 0]}>
        <meshStandardMaterial color={palette.ink} roughness={0.5} />
      </RoundedBox>
      <mesh position={[0, 0.1, 0]}>
        <boxGeometry args={[0.2, 0.01, 0.2]} />
        <Glow lit={lit} />
      </mesh>
    </group>
  );
}
