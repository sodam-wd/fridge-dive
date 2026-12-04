// Pure geometry for a bottom-right corner page peel (fold line = perpendicular bisector
// of the segment from the resting corner C to the dragged corner P).
export interface Vec {
  x: number;
  y: number;
}

export interface Fold {
  /** Midpoint of C–P (a point on the fold line). */
  m: Vec;
  /** Unit normal of the fold line pointing towards the original corner C. */
  n: Vec;
  /** Angle of n in radians. */
  angle: number;
  /** Distance from the fold line to P (= |C–P| / 2): depth of the flap. */
  depth: number;
  /** Part of the page lifted off (corner side of the fold), in page coordinates. */
  lifted: Vec[];
  /** Part of the page still lying flat. */
  flat: Vec[];
  /** Lifted part mirrored across the fold: where the back of the paper (flap) is drawn. */
  flap: Vec[];
}

const dot = (a: Vec, b: Vec) => a.x * b.x + a.y * b.y;

/**
 * Keep the dragged corner physically plausible: the sheet stays attached to the spine
 * (left edge) so the bottom spine point is at most W away and the top spine point at most
 * the page diagonal away. P never goes below the bottom edge or right of the right edge.
 */
export function constrain(p: Vec, w: number, h: number): Vec {
  let x = Math.min(p.x, w);
  let y = Math.min(p.y, h);
  // bottom spine point B = (0, h)
  let dx = x;
  let dy = y - h;
  let d = Math.hypot(dx, dy);
  if (d > w && d > 0) {
    x = (dx / d) * w;
    y = h + (dy / d) * w;
  }
  // top spine point A = (0, 0)
  const r = Math.hypot(w, h);
  dx = x;
  dy = y;
  d = Math.hypot(dx, dy);
  if (d > r && d > 0) {
    x = (dx / d) * r;
    y = (dy / d) * r;
  }
  return { x, y };
}

/** Sutherland–Hodgman clip of a convex polygon against the half-plane side(x) * sign >= 0. */
function clipHalf(poly: Vec[], m: Vec, n: Vec, sign: 1 | -1): Vec[] {
  const out: Vec[] = [];
  const side = (p: Vec) => sign * dot({ x: p.x - m.x, y: p.y - m.y }, n);
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const sa = side(a);
    const sb = side(b);
    if (sa >= 0) out.push(a);
    if ((sa >= 0) !== (sb >= 0)) {
      const t = sa / (sa - sb);
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
  }
  return out;
}

export function reflect(p: Vec, m: Vec, n: Vec): Vec {
  const s = 2 * dot({ x: p.x - m.x, y: p.y - m.y }, n);
  return { x: p.x - s * n.x, y: p.y - s * n.y };
}

/** Fold for a page of size w×h whose bottom-right corner has been moved to p (already constrained). */
export function computeFold(p: Vec, w: number, h: number): Fold | null {
  const c = { x: w, y: h };
  const vx = c.x - p.x;
  const vy = c.y - p.y;
  const len = Math.hypot(vx, vy);
  if (len < 0.5 || w <= 0 || h <= 0) return null;
  const n = { x: vx / len, y: vy / len };
  const m = { x: (c.x + p.x) / 2, y: (c.y + p.y) / 2 };
  const rect: Vec[] = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ];
  const lifted = clipHalf(rect, m, n, 1);
  const flat = clipHalf(rect, m, n, -1);
  const flap = lifted.map((q) => reflect(q, m, n));
  return { m, n, angle: Math.atan2(n.y, n.x), depth: len / 2, lifted, flat, flap };
}

export function polygon(pts: Vec[]): string {
  if (pts.length < 3) return 'polygon(0px 0px, 0px 0px, 0px 0px)';
  return `polygon(${pts.map((p) => `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`).join(', ')})`;
}

export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
