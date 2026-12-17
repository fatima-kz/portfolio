// Geometry for a human hand + forearm seen through frosted glass.
// Origin (0,0) is the centre of the palm. +y points down the arm.

export type Pose = {
  /** 0 = fingers together, 1 = fully splayed */
  spread: number;
  /** curl per finger: thumb, index, middle, ring, pinky. 0 = straight, 1 = fist */
  curl: [number, number, number, number, number];
};

type FingerSpec = {
  x: number;
  y: number;
  len: number;
  w: number;
  /** resting angle in degrees, 0 = straight up */
  angle: number;
  /** extra angle per unit of spread */
  splay: number;
};

// thumb, index, middle, ring, pinky.
// Proportions follow a real adult hand: palm length ≈ middle finger length,
// index ≈ ring, pinky ≈ 3/4 of middle, thumb set low on the palm and angled out.
export const FINGERS: FingerSpec[] = [
  { x: -66, y: 4, len: 140, w: 46, angle: -36, splay: -9 },
  { x: -55, y: -84, len: 160, w: 40, angle: -7, splay: -8 },
  { x: -17, y: -93, len: 178, w: 41, angle: -1, splay: -1.5 },
  { x: 22, y: -89, len: 166, w: 39, angle: 5, splay: 8 },
  { x: 58, y: -71, len: 130, w: 34, angle: 12, splay: 16 },
];

// Palm: wide at the knuckles, fleshy heel on the pinky side, narrowing into the wrist.
export const PALM_PATH =
  'M -76 -84 C -40 -100, 40 -100, 76 -72 C 77 -40, 74 -4, 68 24 C 63 46, 56 62, 50 76 L -48 76 C -56 58, -64 40, -70 14 C -75 -16, -77 -50, -76 -84 Z';

// Forearm: narrower than the palm at the wrist, widening toward the elbow.
export const ARM_PATH =
  'M -46 62 C -50 330, -62 800, -80 1320 L 92 1320 C 76 800, 60 330, 48 62 Z';

export const POSES = {
  rest: { spread: 0.55, curl: [0.12, 0.05, 0.03, 0.08, 0.14] },
  open: { spread: 0.75, curl: [0, 0, 0, 0, 0.04] },
  press: { spread: 1.0, curl: [0, 0, 0, 0, 0] },
  point: { spread: 0.1, curl: [0.55, 0, 0.88, 0.92, 0.94] },
  claw: { spread: 0.9, curl: [0.3, 0.35, 0.4, 0.38, 0.45] },
} satisfies Record<string, Pose>;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function lerpPose(a: Pose, b: Pose, t: number, out?: Pose): Pose {
  const o: Pose = out ?? { spread: 0, curl: [0, 0, 0, 0, 0] };
  o.spread = lerp(a.spread, b.spread, t);
  for (let i = 0; i < 5; i++) o.curl[i] = lerp(a.curl[i], b.curl[i], t);
  return o;
}

/** Transform + visible length of one finger for a pose. Curling foreshortens the finger from the front. */
export function fingerState(i: number, pose: Pose) {
  const f = FINGERS[i];
  const curl = pose.curl[i];
  const angle = f.angle + f.splay * (pose.spread - 0.5) * 2 * (1 - curl * 0.6);
  const len = f.len * (1 - 0.68 * curl);
  // curled fingers bunch up and look a touch wider at the knuckle
  const w = f.w * (1 + 0.12 * curl);
  return { x: f.x, y: f.y, angle, len, w };
}

/** Fingertip position (palm-local) for a finger in a pose. */
export function fingerTip(i: number, pose: Pose) {
  const s = fingerState(i, pose);
  const r = (s.angle * Math.PI) / 180;
  return { x: s.x + Math.sin(r) * s.len, y: s.y - Math.cos(r) * s.len };
}

/** SVG path for a finger whose base sits at (0,0) pointing up: tapers toward the tip with soft knuckle bulges. */
export function fingerPath(len: number, w: number) {
  const L = -len;
  // half-widths along the finger: base, first knuckle, waist, second knuckle, near tip
  const hb = w * 0.5;
  const k1 = w * 0.47;
  const ws = w * 0.42;
  const k2 = w * 0.43;
  const tip = w * 0.38;
  const f = (n: number) => n.toFixed(1);
  return [
    `M ${f(-hb)} 26`,
    `C ${f(-hb)} ${f(L * 0.2)}, ${f(-k1)} ${f(L * 0.38)}, ${f(-k1)} ${f(L * 0.48)}`,
    `C ${f(-ws)} ${f(L * 0.58)}, ${f(-ws)} ${f(L * 0.66)}, ${f(-k2)} ${f(L * 0.74)}`,
    `C ${f(-tip)} ${f(L * 0.82)}, ${f(-tip)} ${f(L + tip * 1.2)}, ${f(-tip * 0.6)} ${f(L + tip * 0.35)}`,
    `C ${f(-tip * 0.3)} ${f(L - 1)}, ${f(tip * 0.3)} ${f(L - 1)}, ${f(tip * 0.6)} ${f(L + tip * 0.35)}`,
    `C ${f(tip)} ${f(L + tip * 1.2)}, ${f(tip)} ${f(L * 0.82)}, ${f(k2)} ${f(L * 0.74)}`,
    `C ${f(ws)} ${f(L * 0.66)}, ${f(ws)} ${f(L * 0.58)}, ${f(k1)} ${f(L * 0.48)}`,
    `C ${f(k1)} ${f(L * 0.38)}, ${f(hb)} ${f(L * 0.2)}, ${f(hb)} 26 Z`,
  ].join(' ');
}

/** Point along a finger's side, in palm coordinates. side -1 = left edge, +1 = right edge. */
function fingerEdge(i: number, pose: Pose, along: number, side: number) {
  const s = fingerState(i, pose);
  const r = (s.angle * Math.PI) / 180;
  const d = s.len * along;
  const half = (s.w / 2) * side * 0.95;
  return {
    x: s.x + Math.sin(r) * d + Math.cos(r) * half,
    y: s.y - Math.cos(r) * d + Math.sin(r) * half,
  };
}

/** Skin webbing between neighbouring fingers, so they grow out of the palm instead of sticking out of it. */
function webbing(pose: Pose) {
  const f = (p: { x: number; y: number }) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  const webs: string[] = [];
  for (let i = 1; i < 4; i++) {
    const a0 = fingerEdge(i, pose, -0.1, 1);
    const a1 = fingerEdge(i, pose, 0.2, 1);
    const b1 = fingerEdge(i + 1, pose, 0.2, -1);
    const b0 = fingerEdge(i + 1, pose, -0.1, -1);
    const mid = { x: (a1.x + b1.x) / 2, y: (a1.y + b1.y) / 2 + 10 };
    webs.push(`M ${f(a0)} L ${f(a1)} Q ${f(mid)} ${f(b1)} L ${f(b0)} Z`);
  }
  // the broad web between thumb and index finger
  const t0 = fingerEdge(0, pose, -0.15, 1);
  const t1 = fingerEdge(0, pose, 0.42, 1);
  const i1 = fingerEdge(1, pose, 0.08, -1);
  const i0 = fingerEdge(1, pose, -0.2, -1);
  const c = { x: (t1.x + i1.x) / 2 + 14, y: (t1.y + i1.y) / 2 + 18 };
  webs.push(`M ${f(t0)} L ${f(t1)} Q ${f(c)} ${f(i1)} L ${f(i0)} Z`);
  return webs.map((d) => `<path d="${d}"/>`).join('');
}

/** Static SVG inner markup for a hand in a given pose. */
export function handMarkup(pose: Pose, withArm = true) {
  const fingers = FINGERS.map((_, i) => {
    const s = fingerState(i, pose);
    return `<path transform="translate(${s.x} ${s.y}) rotate(${s.angle})" d="${fingerPath(s.len, s.w)}"/>`;
  }).join('');
  return (
    (withArm ? `<path d="${ARM_PATH}"/>` : '') +
    `<path d="${PALM_PATH}"/>` +
    // thenar muscle: the fleshy base of the thumb
    `<ellipse cx="-44" cy="8" rx="26" ry="46" transform="rotate(-18 -44 8)"/>` +
    webbing(pose) +
    fingers
  );
}

export const VIEWBOX = { x: -220, y: -440, w: 440, h: 1780 };
