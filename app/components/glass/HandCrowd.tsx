'use client';

import { useMemo } from 'react';
import { motion, MotionValue, useTransform } from 'framer-motion';
import { POSES, Pose, VIEWBOX, handMarkup } from './handGeometry';

type CrowdHand = {
  x: number; // % of viewport width (palm centre)
  y: number; // % of viewport height
  rot: number; // deg, 0 = arm hangs straight down
  scale: number;
  flip?: boolean; // left hand
  pose: Pose;
  at: number; // scroll progress at which it reaches the glass
  drag?: number; // px the palm slides down the glass after landing
};

const P = POSES;

// Hand-placed so the pane fills up unevenly, like a crowd pushing forward
const CROWD: CrowdHand[] = [
  { x: 22, y: 58, rot: -8, scale: 1.05, pose: P.press, at: 0.1, drag: 18 },
  { x: 78, y: 40, rot: 14, scale: 1.1, flip: true, pose: P.open, at: 0.15 },
  { x: 50, y: 30, rot: 178, scale: 0.95, pose: P.press, at: 0.2, drag: -12 },
  { x: 8, y: 22, rot: 140, scale: 0.9, flip: true, pose: P.claw, at: 0.23 },
  { x: 92, y: 78, rot: -22, scale: 1.0, pose: P.press, at: 0.26, drag: 30 },
  { x: 38, y: 82, rot: 6, scale: 1.15, flip: true, pose: P.open, at: 0.29 },
  { x: 64, y: 66, rot: -12, scale: 1.0, pose: P.claw, at: 0.31, drag: 22 },
  { x: 30, y: 12, rot: -170, scale: 0.85, pose: P.open, at: 0.33 },
  { x: 86, y: 12, rot: -150, scale: 0.9, flip: true, pose: P.press, at: 0.35 },
  { x: 4, y: 72, rot: 28, scale: 1.0, pose: P.press, at: 0.37, drag: 14 },
  { x: 57, y: 92, rot: -4, scale: 1.2, pose: P.press, at: 0.39, drag: 40 },
  { x: 70, y: 22, rot: 160, scale: 0.85, pose: P.claw, at: 0.41 },
  { x: 16, y: 40, rot: -95, scale: 0.9, flip: true, pose: P.open, at: 0.43 },
  { x: 98, y: 45, rot: 92, scale: 0.95, pose: P.press, at: 0.44 },
  { x: 44, y: 55, rot: 10, scale: 1.25, flip: true, pose: P.press, at: 0.46, drag: 26 },
  { x: 76, y: 88, rot: 20, scale: 1.1, flip: true, pose: P.claw, at: 0.48 },
  { x: 26, y: 95, rot: -18, scale: 1.0, pose: P.open, at: 0.5 },
  { x: 52, y: 6, rot: 186, scale: 0.9, flip: true, pose: P.press, at: 0.51 },
];

const APPROACH = 0.13; // scroll distance from first shadow to full contact

// vh per svg unit at scale 1 (the cursor hand uses ~0.96px per unit at 900px tall)
const U = 0.9 / 9;

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

function Hand({ hand, index, progress }: { hand: CrowdHand; index: number; progress: MotionValue<number> }) {
  // hands further back in the crowd never get quite as sharp
  const restBlur = 6 + (index % 3) * 4;
  const markup = useMemo(() => handMarkup(hand.pose, true), [hand.pose]);
  const local = useTransform(progress, (p) => clamp01((p - (hand.at - APPROACH)) / APPROACH));
  const after = useTransform(progress, (p) => clamp01((p - hand.at) / 0.25));

  const filter = useTransform(local, (t) => `blur(${Math.round(42 - (42 - restBlur) * easeOut(t))}px)`);
  const opacity = useTransform(local, (t) => Math.min(1, t * 1.8) * 0.94);
  const scale = useTransform(local, (t) => hand.scale * (0.78 + 0.22 * easeOut(t)));
  const y = useTransform(after, (t) => (hand.drag ?? 0) * easeOut(t));

  const u = U;
  return (
    <motion.div
      // fewer hands on small screens: each one is a large blurred layer
      className={`absolute ${index >= 10 ? 'hidden md:block' : ''}`}
      style={{ left: `${hand.x}%`, top: `${hand.y}%`, y, rotate: hand.rot, scale, opacity, width: 0, height: 0 }}
    >
      <motion.svg
        viewBox={`${VIEWBOX.x} ${VIEWBOX.y} ${VIEWBOX.w} ${VIEWBOX.h}`}
        fill="#070708"
        style={{
          position: 'absolute',
          left: `${VIEWBOX.x * u}vh`,
          top: `${VIEWBOX.y * u}vh`,
          width: `${VIEWBOX.w * u}vh`,
          height: `${VIEWBOX.h * u}vh`,
          overflow: 'visible',
          filter,
          scaleX: hand.flip ? -1 : 1,
          WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 36%, rgba(0,0,0,0.45) 56%, transparent 85%)',
          maskImage: 'linear-gradient(to bottom, #000 0%, #000 36%, rgba(0,0,0,0.45) 56%, transparent 85%)',
        }}
        dangerouslySetInnerHTML={{ __html: markup }}
      />
    </motion.div>
  );
}

/** Many hands pressing against the glass as the visitor scrolls toward the contact pane. */
export default function HandCrowd({ progress }: { progress: MotionValue<number> }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {CROWD.map((h, i) => (
        <Hand key={i} index={i} hand={h} progress={progress} />
      ))}
    </div>
  );
}
