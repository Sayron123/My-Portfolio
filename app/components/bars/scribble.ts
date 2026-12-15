/**
 * Geometry for the sidebar scribble, adapted from Originkit's Scribble Loop Nav.
 *
 * Each nav icon gets one hand-drawn stroke: a short lead-in, a wobbly loop that
 * circles the icon (a little more than once, so it reads as a pen scribble), then
 * a dip that flattens into a straight line under the icon.
 *
 * The sidebar shows a window [tail, head] of that stroke (measured in arc length):
 *  - hover: draw 0 → loopEnd, so the loop circles the icon
 *  - click: draw on to the end while the tail chases to lineStart, so the loop
 *    unwinds and only the straight underline stays
 */

export type Box = { x: number; y: number; w: number; h: number };
export type Pt = { x: number; y: number };
export type Scribble = {
  d: string;
  /** arc length of the whole stroke */
  total: number;
  /** arc length where the loop ends (hover shows 0 → loopEnd) */
  loopEnd: number;
  /** arc length where the straight underline starts (active shows lineStart → total) */
  lineStart: number;
};

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function norm(x: number, y: number): Pt {
  const l = Math.hypot(x, y) || 1;
  return { x: x / l, y: y / l };
}

function quad(a: Pt, c: Pt, b: Pt, steps: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    out.push({ x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y });
  }
  return out;
}

function cubic(a: Pt, b: Pt, c: Pt, d: Pt, steps: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    const w0 = u * u * u,
      w1 = 3 * u * u * t,
      w2 = 3 * u * t * t,
      w3 = t * t * t;
    out.push({
      x: w0 * a.x + w1 * b.x + w2 * c.x + w3 * d.x,
      y: w0 * a.y + w1 * b.y + w2 * c.y + w3 * d.y,
    });
  }
  return out;
}

const fix = (v: number) => v.toFixed(2);

export function buildScribble(b: Box, index: number, compact = false): Scribble {
  const rnd = rng(7 * 977 + index * 131 + 1);
  const p1 = rnd() * TAU,
    p2 = rnd() * TAU,
    tj = rnd() - 0.5;
  const wob = 1;

  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const pad = compact ? 6 : 9;
  const rx = b.w / 2 + pad;
  const ry = b.h / 2 + pad * 0.85;

  // Start just right of the bottom, go clockwise a bit more than once,
  // and finish at the lower right heading down-left into the underline.
  const th0 = 25 * DEG;
  const th1 = th0 + 380 * DEG;
  const spiral = 0.06;
  const tilt = (-2 + tj * 4 * wob) * DEG;
  const ct = Math.cos(tilt),
    st = Math.sin(tilt);

  const at = (th: number, t: number): Pt => {
    const r = 1 + wob * (0.035 * Math.sin(2 * th + p1) + 0.022 * Math.sin(3 * th + p2)) + spiral * (t - 0.5);
    const s = Math.sin(th),
      c = Math.cos(th);
    const dx = rx * r * c;
    let dy = ry * r * s;
    if (s < 0) dy *= 1 - 0.08 * -s; // flatten the top a touch, like a quick pen loop
    return { x: cx + dx * ct - dy * st, y: cy + dx * st + dy * ct };
  };

  // lead-in: comes in from the upper right, tangent to the loop's start
  const J = at(th0, 0);
  const J2 = at(th0 + 0.01, 0);
  const T0 = norm(J2.x - J.x, J2.y - J.y);
  const li = compact ? 8 : 12;
  const L0 = { x: J.x - T0.x * li + li * 0.5, y: J.y - T0.y * li };
  const C0 = { x: J.x - T0.x * li * 0.45, y: J.y - T0.y * li * 0.45 };
  const lead = quad(L0, C0, J, 10);

  const detail = 120;
  const body: Pt[] = [];
  for (let k = 1; k <= detail; k++) {
    const t = k / detail;
    body.push(at(th0 + (th1 - th0) * t, t));
  }

  // dip from the loop's end down into a straight line under the icon, drawn right to left
  const E = body[body.length - 1];
  const E0 = body[body.length - 2];
  const T1 = norm(E.x - E0.x, E.y - E0.y);
  const uy = b.y + b.h + (compact ? 3 : 5);
  const half = b.w * 0.48;
  const LS = { x: cx + half, y: uy };
  const LE = { x: cx - half, y: uy };
  const D = Math.hypot(LS.x - E.x, LS.y - E.y) + 6;
  const dip = cubic(E, { x: E.x + T1.x * D * 0.6, y: E.y + T1.y * D * 0.6 }, { x: LS.x + D * 0.5, y: LS.y }, LS, 12).slice(1);
  const line: Pt[] = [];
  for (let k = 1; k <= 10; k++) {
    const t = k / 10;
    line.push({ x: LS.x + (LE.x - LS.x) * t, y: LS.y });
  }

  const pts = [...lead, ...body, ...dip, ...line];
  const loopEndIdx = lead.length + body.length - 1;
  const lineStartIdx = lead.length + body.length + dip.length - 1;

  const cum: number[] = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));

  // quadratics through segment midpoints keep the curve smooth at any zoom
  let d = `M${fix(pts[0].x)} ${fix(pts[0].y)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) / 2;
    const my = (pts[i].y + pts[i + 1].y) / 2;
    d += `Q${fix(pts[i].x)} ${fix(pts[i].y)} ${fix(mx)} ${fix(my)}`;
  }
  const last = pts[pts.length - 1];
  d += `L${fix(last.x)} ${fix(last.y)}`;

  return { d, total: cum[cum.length - 1], loopEnd: cum[loopEndIdx], lineStart: cum[lineStartIdx] };
}
