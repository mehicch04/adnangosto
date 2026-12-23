import { BufferAttribute, BufferGeometry, Color } from "three";
import type { Point } from "@/lib/shop/shapes";

export type Part = {
  points: Point[];
  tint?: string;
  span?: [bottom: number, top: number];
  repeat?: number;
};

type Row = [r: number, h: number, nr: number, nh: number, light: number];

const { PI, abs, atan2, cos, hypot, max, min, round, sin, tan } = Math;
const HALF = PI / 2;

function heading(a: Point, b: Point) {
  const x = b[0] - a[0];
  const y = b[1] - a[1];
  const l = hypot(x, y) || 1;
  return [x / l, y / l, l] as const;
}

function outline(points: Point[], detail: number) {
  const rows: Row[] = [];
  const last = points.length - 1;
  points.forEach((p, i) => {
    const light = p[3] ?? 1;
    if (i === 0 || i === last) {
      const d = i === 0 ? heading(p, points[1]) : heading(points[last - 1], p);
      rows.push([p[0], p[1], d[1], -d[0], light]);
      return;
    }
    const a = heading(points[i - 1], p);
    const b = heading(p, points[i + 1]);
    const cross = a[0] * b[1] - a[1] * b[0];
    const angle = atan2(abs(cross), a[0] * b[0] + a[1] * b[1]);
    if (!p[2] || angle < 0.02) {
      rows.push([p[0], p[1], a[1], -a[0], light], [p[0], p[1], b[1], -b[0], light]);
      return;
    }
    const half = tan(angle / 2);
    const t = min(p[2] * half, a[2] * 0.49, b[2] * 0.49);
    const radius = t / half;
    const side = cross > 0 ? 1 : -1;
    const cx = p[0] - a[0] * t - side * a[1] * radius;
    const cy = p[1] - a[1] * t + side * a[0] * radius;
    const steps = max(2, round((detail * angle) / HALF) + 1);
    for (let k = 0; k <= steps; k++) {
      const q = ((angle * k) / steps) * side;
      const nx = a[1] * cos(q) + a[0] * sin(q);
      const ny = a[1] * sin(q) - a[0] * cos(q);
      rows.push([cx + side * nx * radius, cy + side * ny * radius, nx, ny, light]);
    }
  });
  return rows;
}

export function lathe(parts: Part[], around: number, detail = 4) {
  const outlines = parts.map((p) => outline(p.points, detail));
  const ring = around + 1;
  const count = outlines.reduce((n, rows) => n + rows.length * ring, 0);
  const position = new Float32Array(count * 3);
  const normal = new Float32Array(count * 3);
  const color = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const light = new Float32Array(count);
  const index: number[] = [];
  const tint = new Color();
  let v = 0;

  parts.forEach(({ tint: hex = "#ffffff", span = [0, 1], repeat = 1 }, n) => {
    const rows = outlines[n];
    const base = v;
    tint.set(hex);
    for (const [r, h, nr, nh, l] of rows) {
      for (let j = 0; j < ring; j++, v++) {
        const angle = (j / around) * 2 * PI + PI;
        const s = sin(angle);
        const c = cos(angle);
        position.set([r * s, h, r * c], v * 3);
        normal.set([nr * s, nh, nr * c], v * 3);
        color.set([tint.r, tint.g, tint.b], v * 3);
        uv[v * 2] = (j / around) * repeat + (repeat > 1 ? 0.5 : 0);
        uv[v * 2 + 1] = 1 - (h - span[0]) / (span[1] - span[0]);
        light[v] = l;
      }
    }
    for (let i = 0; i < rows.length - 1; i++) {
      if (hypot(rows[i][0] - rows[i + 1][0], rows[i][1] - rows[i + 1][1]) < 1e-6) continue;
      for (let j = 0; j < around; j++) {
        const a = base + i * ring + j;
        const b = a + ring;
        index.push(a, a + 1, b + 1, a, b + 1, b);
      }
    }
  });

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("normal", new BufferAttribute(normal, 3));
  geometry.setAttribute("color", new BufferAttribute(color, 3));
  geometry.setAttribute("uv", new BufferAttribute(uv, 2));
  geometry.setAttribute("light", new BufferAttribute(light, 1));
  geometry.setIndex(index);
  return geometry;
}
