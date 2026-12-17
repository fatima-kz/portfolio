'use client';

import { useEffect, useRef } from 'react';
import {
  POSES,
  Pose,
  VIEWBOX,
  fingerTip,
  handMarkup,
  lerp,
  lerpPose,
} from './handGeometry';

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const damp = (current: number, target: number, rate: number, dt: number) =>
  lerp(current, target, 1 - Math.exp(-rate * dt));

const INTERACTIVE = 'a, button, input, textarea, select, label, [data-hand="point"]';

const OPEN_ANCHOR = { x: -6, y: -46 };
const POINT_ANCHOR = fingerTip(1, POSES.point);

/**
 * A hand on the other side of the frosted glass. It follows the pointer with
 * weight, leans in to point at links, presses flat against the pane on click
 * and drifts away when the pointer leaves.
 */
export default function GlassHand() {
  const rigRef = useRef<HTMLDivElement>(null);
  const farRef = useRef<SVGSVGElement>(null);
  const nearRef = useRef<SVGSVGElement>(null);
  const printsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rig = rigRef.current;
    const far = farRef.current;
    const near = nearRef.current;
    const prints = printsRef.current;
    if (!rig || !far || !near || !prints) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let vw = window.innerWidth;
    let vh = window.innerHeight;

    // Pointer input
    const input = {
      x: vw * 0.62,
      y: vh * 0.58,
      inside: true,
      down: false,
      downAt: 0,
      hover: false,
      lastMove: performance.now(),
      hasMouse: false,
    };

    // Simulated body
    const p = { x: vw * 0.62, y: vh * 1.4 };
    const v = { x: 0, y: 0 };
    let depth = 2.2;
    let rot = 0;
    let anchorBlend = 0;
    let presence = 0;
    let slamAt = -10;
    const pose: Pose = { spread: POSES.rest.spread, curl: [...POSES.rest.curl] as Pose['curl'] };
    const tmpPose: Pose = { spread: 0, curl: [0, 0, 0, 0, 0] };

    let lastMarkup = '';
    let lastFarBlur = -1;
    let lastNearBlur = -1;

    const onMove = (e: PointerEvent) => {
      input.x = e.clientX;
      input.y = e.clientY;
      input.inside = true;
      input.lastMove = performance.now();
      if (e.pointerType === 'mouse') input.hasMouse = true;
      const t = e.target as Element | null;
      input.hover = !!t?.closest?.(INTERACTIVE);
    };
    const onDown = (e: PointerEvent) => {
      onMove(e);
      input.down = true;
      input.downAt = performance.now();
    };
    const onUp = () => {
      if (input.down && performance.now() - input.downAt > 140) leavePrint();
      input.down = false;
    };
    const onLeave = () => {
      input.inside = false;
      input.down = false;
    };
    const onEnter = () => {
      input.inside = true;
    };
    const onResize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
    };
    const onSlam = () => {
      slamAt = performance.now();
      document.body.classList.remove('glass-shake');
      void document.body.offsetWidth;
      document.body.classList.add('glass-shake');
      window.setTimeout(() => {
        leavePrint(0.16);
        document.body.classList.remove('glass-shake');
      }, 420);
    };

    // A faint smudge left on the glass where the palm was pressed
    const leavePrint = (strength = 0.09) => {
      const el = document.createElement('div');
      el.style.cssText = `position:absolute;left:0;top:0;transform-origin:0 0;transform:${rig.style.transform};pointer-events:none;transition:opacity 3.2s ease-out;opacity:${strength};`;
      el.innerHTML = `<svg viewBox="${VIEWBOX.x} ${VIEWBOX.y} ${VIEWBOX.w} ${VIEWBOX.h}" width="${VIEWBOX.w}" height="${VIEWBOX.h}" style="position:absolute;left:${VIEWBOX.x}px;top:${VIEWBOX.y}px;overflow:visible;filter:blur(5px)" fill="#000">${handMarkup(lerpPose(pose, POSES.press, 0.6), false)}</svg>`;
      prints.appendChild(el);
      requestAnimationFrame(() => requestAnimationFrame(() => (el.style.opacity = '0')));
      window.setTimeout(() => el.remove(), 3400);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    document.documentElement.addEventListener('pointerenter', onEnter);
    window.addEventListener('blur', onLeave);
    window.addEventListener('resize', onResize);
    window.addEventListener('glass:slam', onSlam);

    let raf = 0;
    let last = performance.now();
    const start = last;

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - start) / 1000;

      const dark = document.documentElement.dataset.dark === '1';
      presence = damp(presence, dark || !input.inside ? 0 : 1, dark ? 6 : 2.2, dt);

      // On touch / no mouse: wander slowly like someone pacing behind the glass
      const idleFor = (now - input.lastMove) / 1000;
      let tx = input.x;
      let ty = input.y;
      if (!input.hasMouse && idleFor > 2.5) {
        tx = vw * (0.55 + 0.3 * Math.sin(t * 0.21) + 0.08 * Math.sin(t * 0.53));
        ty = vh * (0.5 + 0.18 * Math.sin(t * 0.17 + 1.3));
      }
      // breathing
      tx += Math.sin(t * 1.1) * 3;
      ty += Math.sin(t * 0.8 + 0.6) * 4;

      // Spring toward the target: a real arm has weight, so it lags and settles
      const k = reduced ? 400 : 48;
      const c = 2 * Math.sqrt(k) * 0.82;
      v.x += ((tx - p.x) * k - v.x * c) * dt;
      v.y += ((ty - p.y) * k - v.y * c) * dt;
      p.x += v.x * dt;
      p.y += v.y * dt;
      const speed = Math.hypot(v.x, v.y);

      // How far the hand is from the glass
      const idle = input.hasMouse && idleFor > 4;
      let dTarget = 0.82;
      if (!input.inside) dTarget = 2.2;
      else if (input.down) dTarget = 0;
      else if (input.hover) dTarget = 0.42;
      else if (idle) dTarget = 0.32 + 0.1 * Math.sin(t * 0.9);
      if (!input.down) dTarget += Math.min(speed / 2600, 0.5);

      const sinceSlam = (now - slamAt) / 1000;
      let slamBump = 0;
      if (sinceSlam < 0.9) {
        dTarget = sinceSlam < 0.45 ? -0.2 : 0.15;
        slamBump = Math.max(0, 1 - sinceSlam / 0.9) * 0.08;
      }
      const dRate = input.down || sinceSlam < 0.45 ? 16 : 3.2;
      depth = damp(depth, dTarget, dRate, dt);
      depth += Math.sin(t * 1.3) * 0.004;

      // Pose
      let target: Pose = POSES.rest;
      if (input.down || sinceSlam < 0.6) target = POSES.press;
      else if (input.hover) target = POSES.point;
      else if (idle) target = POSES.open;
      lerpPose(pose, target, 1 - Math.exp(-dt * (input.down ? 18 : 7)), pose);
      // small involuntary finger movement
      lerpPose(pose, pose, 0, tmpPose);
      for (let i = 0; i < 5; i++) {
        // quantised so the SVG is only rebuilt when the pose visibly changes (rebuilding re-rasterises the blur)
        tmpPose.curl[i] = Math.round(clamp(pose.curl[i], 0, 1) * 25) / 25;
      }
      tmpPose.spread = Math.round(pose.spread * 25) / 25;

      anchorBlend = damp(anchorBlend, input.hover && !input.down ? 1 : 0, 7, dt);
      const ax = lerp(OPEN_ANCHOR.x, POINT_ANCHOR.x, anchorBlend);
      const ay = lerp(OPEN_ANCHOR.y, POINT_ANCHOR.y, anchorBlend);

      // Arm hangs from a shoulder below the screen; swing with velocity
      const sx = vw * 0.62 + (p.x - vw * 0.5) * 0.3;
      const sy = vh * 1.65;
      const base = (Math.atan2(p.x - sx, sy - p.y) * 180) / Math.PI;
      const sway = clamp(v.x * 0.011, -13, 13);
      rot = damp(rot, base + sway, 6, dt);

      const d = clamp(depth, -0.3, 2.4);
      const s = clamp(vh / 900, 0.62, 1.25) * 1.28 * (1 - 0.13 * d) * (1 + slamBump);
      const r = (rot * Math.PI) / 180;
      const cos = Math.cos(r);
      const sin = Math.sin(r);
      const ox = p.x - (cos * ax - sin * ay) * s;
      const oy = p.y - (sin * ax + cos * ay) * s;
      rig.style.transform = `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(4)})`;

      // Frosted glass: the further from the pane, the softer and fainter
      const dd = Math.max(0, d);
      const farBlur = Math.round(((12 + 14 * dd) / s) * 4) / 4;
      const nearBlur = Math.round(((1.6 + 5 * dd) / s) * 4) / 4;
      if (farBlur !== lastFarBlur) {
        far.style.filter = `blur(${farBlur}px)`;
        lastFarBlur = farBlur;
      }
      if (nearBlur !== lastNearBlur) {
        near.style.filter = `blur(${nearBlur}px)`;
        lastNearBlur = nearBlur;
      }
      far.style.opacity = (presence * clamp(0.5 - 0.15 * Math.max(0, d - 1), 0.18, 0.6)).toFixed(3);
      near.style.opacity = (presence * Math.pow(clamp(1.2 - 0.48 * d, 0, 1), 1.2)).toFixed(3);

      const markup = handMarkup(tmpPose, false);
      if (markup !== lastMarkup) {
        near.innerHTML = handMarkup(tmpPose, true);
        far.innerHTML = handMarkup(tmpPose, true);
        lastMarkup = markup;
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.documentElement.removeEventListener('pointerenter', onEnter);
      window.removeEventListener('blur', onLeave);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('glass:slam', onSlam);
    };
  }, []);

  const svgStyle: React.CSSProperties = {
    position: 'absolute',
    left: VIEWBOX.x,
    top: VIEWBOX.y,
    overflow: 'visible',
    willChange: 'filter, opacity',
  };

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
      <div ref={printsRef} className="absolute inset-0" />
      <div ref={rigRef} className="absolute left-0 top-0" style={{ transformOrigin: '0 0', willChange: 'transform' }}>
        <svg
          ref={farRef}
          viewBox={`${VIEWBOX.x} ${VIEWBOX.y} ${VIEWBOX.w} ${VIEWBOX.h}`}
          width={VIEWBOX.w}
          height={VIEWBOX.h}
          fill="#121213"
          style={{
            ...svgStyle,
            opacity: 0,
            WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 32%, rgba(0,0,0,0.5) 55%, transparent 90%)',
            maskImage: 'linear-gradient(to bottom, #000 0%, #000 32%, rgba(0,0,0,0.5) 55%, transparent 90%)',
          }}
        />
        <svg
          ref={nearRef}
          viewBox={`${VIEWBOX.x} ${VIEWBOX.y} ${VIEWBOX.w} ${VIEWBOX.h}`}
          width={VIEWBOX.w}
          height={VIEWBOX.h}
          fill="#060607"
          style={{
            ...svgStyle,
            opacity: 0,
            WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, #000 28%, transparent 37%)',
            maskImage: 'linear-gradient(to bottom, #000 0%, #000 28%, transparent 37%)',
          }}
        />
      </div>
    </div>
  );
}
