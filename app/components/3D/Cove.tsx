"use client";

import type { ThreeElements } from "@react-three/fiber";
import * as THREE from "three";
import { cached, cachedMaterial, drawn } from "./kit";

/** The studio: a light grey infinity cove with a soft grid, and the contact shadows on its floor. */

export const BACKDROP = "#fbfaf6";

/** Size of a grid square. */
const CELL = 0.44;

/** Floor, a wide curve and a back wall in one sheet. The texture runs along it, so the grid never breaks at the curve. */
const coveGeometry = () =>
  cached("cove", () => {
    const [front, wall, curve, top, width, steps] = [34, 3.25, 1.5, 26, 100, 32];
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
        uv.setXY(i * 2 + j, x, along);
      });
    });
    return g;
  });

/** The room floor follows the diagonal tiles. Fade the two grids together on the bend. */
const coveMaterial = (diagonal: boolean, dark: boolean) => cachedMaterial(`cove:${diagonal}:${dark}`, () =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      paper: { value: new THREE.Color(dark ? "#1d1e22" : BACKDROP) },
      grid: { value: new THREE.Color(dark ? "#35373f" : "#dedcd5") },
      diagonal: { value: diagonal },
      cell: { value: CELL },
    },
    vertexShader: `
      varying vec2 sheet;
      void main() {
        sheet = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      varying vec2 sheet;
      uniform vec3 paper, grid;
      uniform bool diagonal;
      uniform float cell;
      float lines(vec2 p) {
        vec2 footprint = max(fwidth(p), vec2(.001));
        vec2 d = abs(fract(p + .5) - .5);
        vec2 stroke = (1. - smoothstep(vec2(0.), footprint * .75 + .007, d))
                    * min(vec2(1.), .024 / footprint);
        return max(stroke.x, stroke.y);
      }
      void main() {
        float bend = smoothstep(3.25, 5.6, sheet.y);
        vec2 tile = vec2(sheet.x + sheet.y, sheet.x - sheet.y) * .7071;
        float line = mix(lines(tile / cell), lines(sheet / cell), diagonal ? bend : 1.);
        gl_FragColor = vec4(mix(paper * (1. - .022 * bend), grid, line), 1.);
        #include <colorspace_fragment>
      }
    `,
  })
);

export const Cove = ({ diagonal, dark, ...props }: Omit<ThreeElements["mesh"], "args"> & { diagonal: boolean; dark: boolean }) =>
  <mesh geometry={coveGeometry()} material={coveMaterial(diagonal, dark)} {...props} />;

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
  <GroundShadow name="room" size={7} blur={0.6} opacity={0.35} y={-0.274} draw={(ctx) => ctx.fillRect(-2.05, -2.05, 4.1, 4.1)} />
);
