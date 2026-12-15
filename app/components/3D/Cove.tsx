"use client";

import type { ThreeElements } from "@react-three/fiber";
import * as THREE from "three";
import { cached, cachedMaterial, drawn } from "./kit";

/** The studio: a light grey infinity cove with a soft grid, and the contact shadows on its floor. */

export const BACKDROP = "#E9E9E9";
const GRID = "#D3D3D3";

/** Size of a grid square. */
const CELL = 0.6;

/** Floor, a wide curve and a back wall in one sheet. The texture runs along it, so the grid never breaks at the curve. */
const coveGeometry = () =>
  cached("cove", () => {
    const [front, wall, curve, top, width, steps] = [34, 6, 4.5, 26, 100, 32];
    const line: [y: number, z: number][] = [[0, front], [0, -wall]];
    for (let i = 1; i <= steps; i++) {
      const a = (i / steps) * (Math.PI / 2);
      line.push([curve * (1 - Math.cos(a)), -wall - curve * Math.sin(a)]);
    }
    line.push([top, -wall - curve]);

    const g = new THREE.PlaneGeometry(width, 1, 1, line.length - 1);
    const p = g.getAttribute("position");
    const uv = g.getAttribute("uv");
    let along = -front; // so a grid line passes under his feet
    line.forEach(([y, z], i) => {
      if (i) along += Math.hypot(y - line[i - 1][0], z - line[i - 1][1]);
      [-width / 2, width / 2].forEach((x, j) => {
        p.setXYZ(i * 2 + j, x, y, z);
        uv.setXY(i * 2 + j, x / CELL + 0.5, along / CELL + 0.5);
      });
    });
    return g;
  });

/** One grid square, with its lines crossing in the middle. */
function grid() {
  const t = drawn("cove-grid", 256, (ctx, s) => {
    ctx.fillStyle = BACKDROP;
    ctx.fillRect(0, 0, s, s);
    const half = s * 0.036;
    for (const across of [true, false]) {
      const [a, b] = [s / 2 - half, s / 2 + half];
      const g = across ? ctx.createLinearGradient(0, a, 0, b) : ctx.createLinearGradient(a, 0, b, 0);
      g.addColorStop(0, `${GRID}00`);
      g.addColorStop(0.35, GRID);
      g.addColorStop(0.65, GRID);
      g.addColorStop(1, `${GRID}00`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 16;
  return t;
}

// Unlit and left out of tone mapping, so the grey on screen is exactly BACKDROP.
const coveMaterial = () => cachedMaterial("cove", () => new THREE.MeshBasicMaterial({ map: grid(), side: THREE.DoubleSide, toneMapped: false }));

export const Cove = (props: Omit<ThreeElements["mesh"], "args">) => <mesh geometry={coveGeometry()} material={coveMaterial()} {...props} />;

/** A blurred shadow in the shape that `draw` fills, on a square `size` wide, flat on the ground. */
function GroundShadow({ name, size, blur, opacity, y, draw }: { name: string; size: number; blur: number; opacity: number; y: number; draw: (ctx: CanvasRenderingContext2D) => void }) {
  const map = drawn(`shadow:${name}`, 512, (ctx, s) => {
    // the shape itself is drawn outside the canvas, and only its blurred shadow falls inside
    const k = s / size;
    ctx.shadowColor = "#16141a";
    ctx.shadowBlur = blur * k;
    ctx.shadowOffsetX = s * 2;
    ctx.setTransform(k, 0, 0, k, s / 2 - s * 2, s / 2);
    draw(ctx);
  });
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={map} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/** Contact shadow under both shoes. */
export const FeetShadow = () => (
  <GroundShadow
    name="feet"
    size={4}
    blur={0.42}
    opacity={0.35}
    y={0.006}
    draw={(ctx) => {
      ctx.beginPath();
      for (const s of [-1, 1]) ctx.ellipse(0.31 * s, 0.1, 0.36, 0.48, -0.2 * s, 0, Math.PI * 2);
      ctx.fill();
    }}
  />
);

/** Contact shadow under the slab that a room stands on. */
export const RoomShadow = () => (
  <GroundShadow name="room" size={7} blur={0.6} opacity={0.35} y={-0.342} draw={(ctx) => ctx.fillRect(-2.05, -2.05, 4.1, 4.1)} />
);
