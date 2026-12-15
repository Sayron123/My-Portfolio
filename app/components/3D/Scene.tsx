"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { BACKDROP, Cove } from "./Cove";
import { hairMaterial } from "./Head";
import type { Mood } from "./moods";
import { VIEWS } from "./scenes";
import { LIGHT } from "./vinyl";

const FOV = 22;

/** Moves the camera to the scene's angle, far enough back that it fits any canvas shape. */
function CameraRig({ mood, still }: { mood: Mood; still: boolean }) {
  const size = useThree((s) => s.size);
  const now = useRef<{ pitch: number; aim: number; distance: number } | null>(null);
  useFrame(({ camera }, delta) => {
    const { pitch, aim, fit } = VIEWS[mood];
    const aspect = size.width / Math.max(1, size.height);
    const distance = Math.max(fit[1], fit[0] / aspect) / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const n = (now.current ??= { pitch, aim, distance });
    const k = still ? 1 : 1 - Math.exp(-Math.min(delta, 0.05) * 9);
    n.pitch += (pitch - n.pitch) * k;
    n.aim += (aim - n.aim) * k;
    n.distance += (distance - n.distance) * k;
    camera.position.set(0, n.aim + Math.sin(n.pitch) * n.distance, Math.cos(n.pitch) * n.distance);
    camera.lookAt(0, n.aim, 0);
  });
  return null;
}

/**
 * Soft reflections of a small studio, made on the spot: nothing to download.
 * Keep it before Stage, which compiles its shaders for a scene that already has reflections.
 */
function Studio() {
  const get = useThree((s) => s.get);
  useEffect(() => {
    const { gl, scene } = get();
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = 1.1;
    const hair = hairMaterial();
    hair.envMap = target.texture;
    hair.needsUpdate = true;
    room.dispose();
    pmrem.dispose();
    return () => {
      scene.environment = null;
      hair.envMap = null;
      target.dispose();
    };
  }, [get]);
  return null;
}

/** Shows one scene at a time: the old one shrinks away, the new one pops up. */
function Stage({ mood, pointer, drag, still }: { mood: Mood; pointer: RefObject<{ x: number; y: number }>; drag: RefObject<{ yaw: number; held: boolean }>; still: boolean }) {
  const [shown, setShown] = useState(mood);
  const group = useRef<THREE.Group>(null);
  const grow = useRef(0);
  const turn = useRef(0);
  const ready = useRef(false);
  const get = useThree((s) => s.get);
  const { Component, yaw, floor } = VIEWS[shown];

  // Shaders compile in the background. Until they are done he stays hidden, so the page never freezes.
  useEffect(() => {
    let current = true;
    const { gl, scene, camera } = get();
    ready.current = false;
    gl.compileAsync(scene, camera).then(() => {
      if (current) ready.current = true;
    });
    return () => {
      current = false;
    };
  }, [shown, get]);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g || !ready.current) return;
    const dt = Math.min(delta, 0.05);
    const leaving = shown !== mood;
    if (still) {
      grow.current = 1;
      if (leaving) setShown(mood);
    } else if (leaving) {
      grow.current = Math.max(0, grow.current - dt / 0.2);
      if (grow.current === 0) setShown(mood);
    } else {
      grow.current = Math.min(1, grow.current + dt / 0.55);
    }
    const x = grow.current;
    // in: overshoots a little and settles; out: plain ease
    const s = leaving ? x * x : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
    g.visible = s > 0.02;
    g.scale.setScalar(Math.max(s, 0.001));

    // a drag turns him around; let go and he turns back, the short way
    const { held, yaw: target } = drag.current;
    if (!held) turn.current = Math.atan2(Math.sin(turn.current), Math.cos(turn.current));
    turn.current += (target - turn.current) * (1 - Math.exp(-dt * (held ? 20 : 4)));
    g.rotation.y = yaw + turn.current + (1 - Math.min(1, s)) * (leaving ? 0.8 : -0.8);
  });

  return (
    <>
      <Cove position={[0, floor, 0]} />
      <group ref={group} rotation={[0, yaw, 0]} visible={false}>
        <Component pointer={pointer} still={still} />
      </group>
    </>
  );
}

export type SceneProps = {
  mood: Mood;
  pointer: RefObject<{ x: number; y: number }>;
  drag: RefObject<{ yaw: number; held: boolean }>;
  still: boolean;
  active: boolean;
  lowPower: boolean;
};

export default function Scene({ mood, pointer, drag, still, active, lowPower }: SceneProps) {
  return (
    <Canvas
      shadows={lowPower ? false : { type: THREE.PCFShadowMap }}
      frameloop={active ? "always" : "never"}
      dpr={lowPower ? [1, 1.5] : [1, 2]}
      gl={{ antialias: true, alpha: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: LIGHT.exposure }}
      camera={{ fov: FOV, near: 0.01, far: 80 }}
      style={{ touchAction: "pan-y" }}
    >
      {/* opaque on purpose: a see-through canvas shows the page behind it, which is near black on the dark theme */}
      <color attach="background" args={[BACKDROP]} />
      <Studio />
      {/* bounce off the floor, weak fill from the right, faint rim from behind */}
      <hemisphereLight args={["#000000", "#f6f7ff", 1.5]} />
      <directionalLight position={[6, 2.5, 6]} color="#e6eeff" intensity={1.2} />
      <directionalLight position={[4, 1, -7]} intensity={1.45} />
      <directionalLight
        position={[-4, 9, 7.5]}
        color="#fff6ec"
        intensity={3.9}
        castShadow={!lowPower}
        shadow-mapSize={[1024, 1024]}
        shadow-radius={8}
        shadow-bias={-0.0008}
        shadow-normalBias={0.03}
      >
        <orthographicCamera attach="shadow-camera" args={[-4, 4, 5, -4, 1, 22]} />
      </directionalLight>
      <CameraRig mood={mood} still={still} />
      <Stage mood={mood} pointer={pointer} drag={drag} still={still} />
    </Canvas>
  );
}
