"use client";

import type { ThreeElements } from "@react-three/fiber";
import { Blob, ball, box, cable, can, cutout, drawn, lathe, Part, printed, ring, tube } from "./kit";

/** Furniture and small things the scenes share. Everything stands on y = 0. */

type At = Omit<ThreeElements["group"], "args" | "children">;

export const WOOD = "#b98256";
export const WOOD_DARK = "#95643f";

/** Floor tile the scene sits on: 4.2 wide, top at y = 0. */
export const FLOOR = 4.2;

function planks(light: string, dark: string) {
  return drawn(`planks:${light}`, 1024, (ctx, s) => {
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, s, s);
    const rows = 9;
    const h = s / rows;
    // fixed pseudo-random numbers, so the floor looks the same every time
    const rnd = (n: number) => Math.abs(Math.sin(n * 127.1) * 43758.5) % 1;
    for (let r = 0; r < rows; r++) {
      const joints = [0, 0.25 + rnd(r) * 0.2, 0.62 + rnd(r + 40) * 0.2, 1];
      for (let j = 0; j < 3; j++) {
        const x = joints[j] * s;
        const w = (joints[j + 1] - joints[j]) * s;
        ctx.globalAlpha = rnd(r * 7 + j) * 0.16;
        ctx.fillStyle = dark;
        ctx.fillRect(x, r * h, w, h);
        ctx.globalAlpha = 0.16;
        ctx.strokeStyle = dark;
        ctx.lineWidth = 2;
        for (let g = 0; g < 4; g++) {
          const y = r * h + h * (0.2 + g * 0.2);
          const gx = x + w * rnd(r * 3 + j + g) * 0.5;
          ctx.beginPath();
          ctx.moveTo(gx, y);
          ctx.quadraticCurveTo(gx + w * 0.2, y + 8 * (rnd(g + r) - 0.5), gx + w * 0.4, y);
          ctx.stroke();
        }
        ctx.globalAlpha = 0.75;
        ctx.lineWidth = 3.5;
        ctx.strokeRect(x, r * h, w, h);
      }
    }
    ctx.globalAlpha = 1;
  });
}

export function Floor({ kind }: { kind: "oak" | "walnut" | "plaster" }) {
  const side = kind === "plaster" ? "#e6e1d5" : kind === "oak" ? "#cfae8b" : "#b9a798";
  const map = kind === "oak" ? planks("#e0bd94", "#a87c53")
    : kind === "walnut" ? planks("#c08e63", "#80532f")
    : drawn("tiles", 512, (ctx, size) => {
        ctx.fillStyle = "#f3efe5";
        ctx.fillRect(0, 0, size, size);
        ctx.strokeStyle = "#cfc5b4";
        for (let i = 1; i < 6; i++) {
          const t = size * i / 6;
          ctx.beginPath();
          ctx.moveTo(t, 0);
          ctx.lineTo(t, size);
          ctx.moveTo(0, t);
          ctx.lineTo(size, t);
          ctx.stroke();
        }
      });
  return (
    <group>
      <Part geo={box(FLOOR, 0.27, FLOOR, 0.03)} color={side} position={[0, -0.135, 0]} receiveShadow />
      <Blob color="#40231e" opacity={0.42} size={4.2} position={[0, 0.007, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow>
        <planeGeometry args={[FLOOR - 0.05, FLOOR - 0.05]} />
        <primitive object={printed(map)} attach="material" />
      </mesh>
    </group>
  );
}

export function Rug({ size: [w, d], color = "#e6d9bf", ...at }: At & { size: [number, number]; color?: string }) {
  const n = Math.round(w / 0.07);
  return (
    <group {...at}>
      <Part geo={box(w, 0.04, d, 0.018)} color={color} position={[0, 0.025, 0]} receiveShadow />
      {[-1, 1].map((end) =>
        Array.from({ length: n }, (_, i) => (
          <Part
            key={`${end}${i}`}
            geo={box(0.022, 0.018, 0.12, 0.008)}
            color="#d3c19f"
            castShadow={false}
            position={[-w / 2 + (w * (i + 0.5)) / n, 0.015, end * (d / 2 + 0.05)]}
            rotation={[0, Math.sin(i * 5) * 0.25, 0]}
          />
        )),
      )}
    </group>
  );
}

/** Plain table: a top and four legs. Height is to the top of the surface. */
export function Table({ size: [w, h, d], color = WOOD, leg = 0.17, ...at }: At & { size: [number, number, number]; color?: string; leg?: number }) {
  return (
    <group {...at}>
      <Part geo={box(w, 0.13, d, 0.025)} color={color} position={[0, h - 0.065, 0]} receiveShadow />
      {[-1, 1].map((x) =>
        [-1, 1].map((z) => (
          <Part
            key={`${x}${z}`}
            geo={box(leg, h - 0.12, leg, 0.02)}
            color={color}
            position={[x * (w / 2 - leg / 2 - 0.05), (h - 0.12) / 2, z * (d / 2 - leg / 2 - 0.05)]}
          />
        )),
      )}
    </group>
  );
}

export function Mug({ color = "#efe6d6", ...at }: At & { color?: string }) {
  return (
    <group {...at}>
      <Part geo={can(0.13, 0.14, 0.26)} color={color} />
      <Part geo={can(0.112, 0.112, 0.012, 0.004)} color="#6f4327" position={[0, 0.254, 0]} />
      <Part geo={ring(0.075, 0.022)} color={color} position={[-0.17, 0.13, 0]} />
    </group>
  );
}

export function Plant(at: At) {
  return (
    <group {...at}>
      <Part geo={can(0.1, 0.14, 0.2)} color="#c0714b" />
      <Part geo={can(0.155, 0.16, 0.06)} color="#cd7d55" position={[0, 0.18, 0]} />
      {Array.from({ length: 9 }, (_, i) => {
        const inner = i >= 6;
        const a = (i / (inner ? 3 : 6)) * Math.PI * 2;
        const out = inner ? 0.09 : 0.24;
        const up = inner ? 0.5 : 0.36;
        return (
          <Part
            key={i}
            geo={tube(
              `leaf:${i}`,
              [
                [0, 0.2, 0],
                [Math.sin(a) * out * 0.5, 0.2 + (up - 0.2) * 0.75, Math.cos(a) * out * 0.5],
                [Math.sin(a) * out, up, Math.cos(a) * out],
              ],
              { width: (t) => 0.062 * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.85)) ** 0.8, flat: 0.45 },
            )}
            color={i % 2 ? "#6f9f55" : "#84b263"}
          />
        );
      })}
    </group>
  );
}

export function Monitor(at: At) {
  const body = "#4a4b52";
  return (
    <group {...at}>
      <Part geo={box(0.62, 0.05, 0.42, 0.02)} color={body} position={[0, 0.025, 0.02]} />
      <Part geo={box(0.16, 0.6, 0.07, 0.025)} color={body} position={[0, 0.32, 0.1]} rotation={[-0.06, 0, 0]} />
      <group position={[0, 0.78, 0]} rotation={[0.04, 0, 0]}>
        <Part geo={box(1.6, 0.98, 0.09, 0.035)} color={body} />
        <Part geo={box(0.46, 0.36, 0.06, 0.03)} color="#565862" position={[0, -0.08, 0.06]} />
        {/* the screen faces him */}
        <Part geo={box(1.5, 0.88, 0.02, 0.01)} color="#a9e0f2" glow position={[0, 0, -0.045]} />
      </group>
    </group>
  );
}

export function Keyboard(at: At) {
  return (
    <group {...at}>
      <Part geo={box(0.95, 0.06, 0.34, 0.02)} color="#3b3c43" position={[0, 0.03, 0]} />
      {Array.from({ length: 4 }, (_, r) =>
        Array.from({ length: 11 }, (_, c) => (
          <Part key={`${r}${c}`} geo={box(0.062, 0.03, 0.056, 0.01)} color="#595b66" castShadow={false} position={[-0.4 + c * 0.08, 0.068, -0.115 + r * 0.076]} />
        )),
      )}
    </group>
  );
}

export function Mouse(at: At) {
  return (
    <group {...at}>
      <Part geo={box(0.44, 0.02, 0.4, 0.01)} color="#4b4c55" position={[0, 0.01, 0]} />
      <Part geo={ball()} color="#33343b" scale={[0.085, 0.07, 0.13]} position={[0, 0.05, 0]} />
      <Part geo={box(0.018, 0.02, 0.05, 0.008)} color="#8b8e9a" position={[0, 0.115, -0.06]} />
    </group>
  );
}

export function Tower(at: At) {
  return (
    <group {...at}>
      <Part geo={box(0.4, 0.52, 0.62, 0.03)} color="#3d3e45" position={[0, 0.27, 0]} />
      {[0, 1, 2].map((i) => (
        <Part key={i} geo={box(0.26, 0.025, 0.02, 0.008)} color="#5d606c" position={[0, 0.16 + i * 0.07, 0.312]} />
      ))}
      <Part geo={box(0.05, 0.05, 0.02, 0.01)} color="#6fe0b4" glow position={[0.1, 0.44, 0.312]} />
    </group>
  );
}

export function EnergyCan(at: At) {
  return (
    <group {...at}>
      <Part geo={can(0.12, 0.12, 0.38, 0.035)} color="#4c4d57" />
      <Part geo={can(0.095, 0.095, 0.015, 0.005)} color="#c3c6cf" position={[0, 0.375, 0]} />
      <Part
        geo={cutout(
          "bolt",
          (s) => {
            s.moveTo(0.02, 0.1);
            s.lineTo(-0.05, -0.015);
            s.lineTo(-0.005, -0.015);
            s.lineTo(-0.025, -0.1);
            s.lineTo(0.05, 0.02);
            s.lineTo(0.005, 0.02);
            s.closePath();
          },
          0.01,
          0.004,
        )}
        color="#f5b93d"
        position={[0.04, 0.19, 0.118]}
        rotation={[0, 0.32, 0]}
      />
    </group>
  );
}

export function Laptop(at: At) {
  const metal = "#c3c6cc";
  const key = "#494a52";
  return (
    <group {...at}>
      <Part geo={box(1.3, 0.055, 0.82, 0.022)} color={metal} position={[0, 0.028, 0]} />
      {Array.from({ length: 4 }, (_, r) =>
        Array.from({ length: 11 }, (_, c) => (
          <Part key={`${r}${c}`} geo={box(0.084, 0.016, 0.07, 0.008)} color={key} castShadow={false} position={[-0.5 + c * 0.1, 0.06, 0.0 + r * 0.086]} />
        )),
      )}
      <Part geo={box(0.4, 0.008, 0.22, 0.004)} color="#b0b3bb" castShadow={false} position={[0, 0.057, -0.22]} />
      <group position={[0, 0.05, 0.4]} rotation={[0.3, 0, 0]}>
        <Part geo={box(1.3, 0.86, 0.05, 0.022)} color={metal} position={[0, 0.43, 0]} />
        <Part geo={box(1.2, 0.76, 0.012, 0.005)} color="#cfe6ff" glow position={[0, 0.44, -0.024]} />
        {/* his own mark on the lid: a little smile */}
        <Part geo={ring(0.09, 0.012, Math.PI)} color="#f4f5f7" position={[0, 0.43, 0.026]} rotation={[0, 0, Math.PI]} />
        {[-0.045, 0.045].map((x) => (
          <Part key={x} geo={ball()} color="#f4f5f7" scale={[0.014, 0.02, 0.008]} position={[x, 0.47, 0.026]} />
        ))}
      </group>
    </group>
  );
}

export function DeskLamp(at: At) {
  const metal = "#a2a3a3";
  return (
    <group {...at}>
      <Part geo={can(0.22, 0.2, 0.07)} color={metal} />
      <Part geo={cable("lamp-low", [[0, 0.05, 0], [0.11, 0.42, 0], [0.22, 0.8, 0]], 0.028)} color={metal} />
      <Part geo={ball(0.06)} color={metal} position={[0.22, 0.8, 0]} />
      <Part geo={cable("lamp-high", [[0.22, 0.8, 0], [0, 0.98, 0], [-0.2, 1.12, 0]], 0.028)} color={metal} />
      <group position={[-0.28, 1.14, 0]} rotation={[0, 0, -0.4]}>
        <Part geo={lathe("shade", [[0.2, -0.22], [0.23, -0.22], [0.215, -0.1], [0.14, 0.04], [0.07, 0.08], [0.07, 0.16], [0, 0.17]])} color={metal} />
        <Part geo={ball(0.19)} color="#ffe9a8" glow scale={[1, 0.35, 1]} position={[0, -0.2, 0]} />
      </group>
    </group>
  );
}

export function Notebook(at: At) {
  const page = drawn("notes", 256, (ctx, s) => {
    ctx.fillStyle = "#fbf6e9";
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#6c6459";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    for (let i = 0; i < 7; i++) {
      const y = 36 + i * 30;
      ctx.beginPath();
      ctx.moveTo(30, y);
      for (let x = 30; x < 150 + ((i * 53) % 80); x += 12) ctx.lineTo(x, y + Math.sin(x * 0.7 + i) * 4);
      ctx.stroke();
    }
  });
  return (
    <group {...at}>
      <Part geo={box(0.66, 0.025, 0.46, 0.01)} color="#9a5240" position={[0, 0.013, 0]} />
      {[-1, 1].map((s) => (
        <group key={s} position={[0.155 * s, 0.045, 0]} rotation={[0, 0, 0.07 * s]}>
          <Part geo={box(0.3, 0.035, 0.42, 0.01)} color="#fbf6e9" />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.019, 0]}>
            <planeGeometry args={[0.28, 0.4]} />
            <primitive object={printed(page)} attach="material" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Pencil(at: At) {
  return (
    <group {...at}>
      <group rotation={[0, 0, Math.PI / 2]} position={[0, 0.025, 0]}>
        <Part geo={can(0.024, 0.024, 0.4, 0.003)} color="#eeb544" />
        <Part geo={can(0.024, 0.005, 0.07, 0.001)} color="#ecd2aa" position={[0, 0.4, 0]} />
        <Part geo={can(0.025, 0.025, 0.05, 0.006)} color="#dd8a80" position={[0, -0.05, 0]} />
      </group>
    </group>
  );
}

export function Bin(at: At) {
  return (
    <group {...at}>
      <Part geo={can(0.27, 0.36, 0.72)} color="#bdb3a2" />
      <Part geo={lathe("bin-rim", [[0.35, 0.66], [0.39, 0.66], [0.4, 0.74], [0.38, 0.77], [0.33, 0.77], [0.33, 0.7]])} color="#c9bfae" />
      {[[0, 0, 0.16], [0.16, 0.08, 0.13], [-0.14, 0.1, 0.14], [0.02, -0.16, 0.14]].map(([x, z, r], i) => (
        <Part key={i} geo={cutPaper()} color="#f5f2ea" scale={r} position={[x, 0.76, z]} rotation={[i, i * 2, 0]} />
      ))}
    </group>
  );
}

const cutPaper = () => lathe("crumple", [[0, -1], [0.8, -0.7], [0.7, -0.2], [1, 0.1], [0.65, 0.6], [0.5, 0.7], [0, 1]]);

export function OfficeChair(at: At) {
  const dark = "#45454b";
  const frame = "#37373c";
  return (
    <group {...at}>
      <Part geo={box(1.15, 0.2, 1.05, 0.09)} color={dark} position={[0, 0.6, 0]} />
      <group position={[0, 1.4, -0.6]} rotation={[-0.1, 0, 0]}>
        <Part geo={box(1.12, 1.3, 0.2, 0.1)} color={dark} />
      </group>
      <Part geo={box(0.14, 0.5, 0.1, 0.03)} color={frame} position={[0, 0.72, -0.6]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Part geo={cable(`armrest:${s}`, [[0.52 * s, 0.62, -0.1], [0.72 * s, 0.68, -0.1], [0.74 * s, 1.0, -0.1]], 0.05)} color={frame} />
          <Part geo={box(0.16, 0.09, 0.62, 0.04)} color={dark} position={[0.74 * s, 1.04, -0.05]} />
        </group>
      ))}
      <Part geo={can(0.07, 0.07, 0.4)} color={frame} position={[0, 0.18, 0]} />
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        return (
          <group key={i} rotation={[0, a, 0]}>
            <Part geo={cable("chair-spoke", [[0, 0.24, 0], [0, 0.2, 0.28], [0, 0.14, 0.52]], 0.045)} color={frame} />
            <Part geo={ball(0.075)} color={frame} position={[0, 0.078, 0.54]} />
          </group>
        );
      })}
    </group>
  );
}

export function Controller(at: At) {
  const body = "#3a3b42";
  return (
    <group {...at}>
      <Part geo={box(0.5, 0.11, 0.24, 0.05)} color={body} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Part geo={ball()} color={body} scale={[0.1, 0.09, 0.19]} position={[0.22 * s, -0.02, -0.08]} rotation={[0.2, 0.25 * s, 0]} />
          <Part geo={can(0.045, 0.05, 0.05, 0.01)} color="#55575f" position={[0.1 * s, 0.05, -0.05]} />
        </group>
      ))}
      <Part geo={box(0.16, 0.014, 0.05, 0.006)} color="#5aa5ff" glow position={[0, 0.02, 0.122]} />
      {[[0.2, 0.07], [0.16, 0.035], [0.24, 0.035], [0.2, 0]].map(([x, z], i) => (
        <Part key={i} geo={ball(0.016)} color="#c9ccd6" position={[x, 0.056, z]} />
      ))}
    </group>
  );
}

const starShape = () =>
  cutout("star", (s) => {
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.085 : 0.17;
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      if (i) s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
  });

export const Star = (at: At) => (
  <group {...at}>
    <Part geo={starShape()} color="#ffdb85" castShadow={false} />
  </group>
);

export const Moon = (at: At) => (
  <group {...at}>
    <Part
      geo={cutout("moon", (s) => {
        // a circle with a smaller one bitten out; both arcs meet at the tips
        const [R, r, gap, tilt] = [0.34, 0.27, 0.19, 0.5];
        const x = (gap * gap + R * R - r * r) / (2 * gap);
        const y = Math.sqrt(R * R - x * x);
        const outer = Math.atan2(y, x);
        const inner = Math.atan2(y, x - gap);
        s.absarc(0, 0, R, tilt + outer, tilt - outer + Math.PI * 2, false);
        s.absarc(Math.cos(tilt) * gap, Math.sin(tilt) * gap, r, tilt - inner, tilt + inner - Math.PI * 2, true);
      })}
      color="#ffdb85"
      castShadow={false}
    />
  </group>
);

export const Cloud = (at: At) => (
  <group {...at}>
    {[[-0.24, -0.03, 0.13], [-0.08, 0.06, 0.18], [0.12, 0.03, 0.16], [0.28, -0.04, 0.11], [0.02, -0.07, 0.13]].map(([x, y, r], i) => (
      <Part key={i} geo={ball()} color="#fff6e8" castShadow={false} scale={[r, r, r * 0.6]} position={[x, y, i * 0.004]} />
    ))}
  </group>
);

export function AlarmClock(at: At) {
  const brass = "#a58d72";
  return (
    <group {...at}>
      <group position={[0, 0.27, 0]}>
        <group rotation={[Math.PI / 2, 0, 0]}>
          <Part geo={can(0.23, 0.23, 0.15, 0.03)} color={brass} position={[0, -0.075, 0]} />
          <Part geo={can(0.18, 0.18, 0.02, 0.005)} color="#fbf6e6" position={[0, 0.065, 0]} />
        </group>
        {Array.from({ length: 12 }, (_, i) => (
          <group key={i} rotation={[0, 0, i * Math.PI / 6]}>
            <Part geo={box(0.009, 0.028, 0.006)} castShadow={false} color="#765844" position={[0, 0.148, 0.087]} />
          </group>
        ))}
        <Part geo={box(0.018, 0.14, 0.01, 0.004)} color="#3a302a" position={[0, 0.06, 0.095]} />
        <Part geo={box(0.018, 0.1, 0.01, 0.004)} color="#3a302a" position={[-0.025, -0.04, 0.095]} rotation={[0, 0, -0.55]} />
        {[-1, 1].map((s) => (
          <group key={s} rotation={[0, 0, -0.62 * s]}>
            <Part geo={ball()} color={brass} scale={[0.1, 0.075, 0.1]} position={[0, 0.28, 0]} />
          </group>
        ))}
        <Part geo={ring(0.12, 0.016, Math.PI)} color={brass} position={[0, 0.3, 0]} />
        {[-1, 1].map((s) => (
          <Part key={s} geo={ball(0.04)} color={brass} position={[0.14 * s, -0.225, 0]} />
        ))}
      </group>
    </group>
  );
}

export function BedsideLamp(at: At) {
  return (
    <group {...at}>
      <Blob color="#ffefba" opacity={0.88} size={1.02} position={[0, 0.63, 0.33]} rotation={[0, -0.6, 0]} />
      <Part geo={lathe("lamp-foot", [[0, 0], [0.17, 0], [0.17, 0.04], [0.1, 0.07], [0.17, 0.2], [0.13, 0.32], [0.05, 0.37], [0, 0.4]], { smooth: true })} color={WOOD_DARK} />
      <Part geo={lathe("lampshade", [[0, 0.4], [0.33, 0.4], [0.335, 0.42], [0.22, 0.86], [0.2, 0.87], [0, 0.87]])} color="#ffdfa8" glow />
    </group>
  );
}

export function Nightstand(at: At) {
  return (
    <group {...at}>
      <Table size={[0.78, 0.95, 0.78]} leg={0.12} />
      <Part geo={box(0.62, 0.3, 0.62, 0.02)} color={WOOD} position={[0, 0.68, 0]} />
      <Part geo={box(0.62, 0.05, 0.62, 0.015)} color={WOOD} position={[0, 0.25, 0]} receiveShadow />
      <Part geo={box(0.5, 0.2, 0.03, 0.012)} color="#c58d60" position={[0, 0.68, 0.315]} />
      <Part geo={ball(0.035)} color={WOOD_DARK} position={[0, 0.68, 0.35]} />
    </group>
  );
}

export function GlassOfWater(at: At) {
  return (
    <group {...at}>
      <mesh geometry={can(0.085, 0.11, 0.28, 0.01)}>
        <meshBasicMaterial color="#dfeaf0" transparent opacity={0.6} depthWrite={false} toneMapped={false} />
      </mesh>
      <Part geo={ring(0.105, 0.008)} color="#93a4ad" position={[0, 0.275, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <Part geo={ring(0.082, 0.008)} color="#93a4ad" position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <Part geo={ring(0.095, 0.005)} color="#b3cbd8" position={[0, 0.17, 0]} rotation={[Math.PI / 2, 0, 0]} />
    </group>
  );
}
