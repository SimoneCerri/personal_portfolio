"use client";

import { useEffect, useRef } from "react";

const RED = "255, 31, 61";
const BONE = "232, 230, 227";

/**
 * Full-screen animated backdrop: a red perspective grid running toward the viewer,
 * a slow scan beam and short glitch bursts. Canvas 2D, no dependencies.
 * - Respects prefers-reduced-motion (draws a single still frame).
 * - Pauses when the tab is hidden.
 * - Parallax follows the pointer on mouse/trackpad devices only.
 */
export function SignalBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    const start = performance.now();
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let glitchUntil = 0;
    let nextGlitch = start + 2500 + Math.random() * 3000;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      pointer.x += (pointer.targetX - pointer.x) * 0.04;
      pointer.y += (pointer.targetY - pointer.y) * 0.04;

      ctx.clearRect(0, 0, width, height);

      const horizon = height * 0.7 + pointer.y * 14;
      const vanishX = width / 2 + pointer.x * 50;
      const floor = height - horizon;

      // Glow above the horizon
      const sky = ctx.createLinearGradient(0, horizon - height * 0.4, 0, horizon);
      sky.addColorStop(0, `rgba(${RED}, 0)`);
      sky.addColorStop(1, `rgba(${RED}, 0.10)`);
      ctx.fillStyle = sky;
      ctx.fillRect(0, horizon - height * 0.4, width, height * 0.4);

      // Floor fade so the grid melts into the dark near the horizon
      const ground = ctx.createLinearGradient(0, horizon, 0, height);
      ground.addColorStop(0, `rgba(${RED}, 0.06)`);
      ground.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = ground;
      ctx.fillRect(0, horizon, width, floor);

      // Converging vertical lines
      const columns = width < 640 ? 10 : 18;
      const spread = (width / columns) * 2.2;
      ctx.lineWidth = 1;
      for (let i = -columns; i <= columns; i++) {
        const alpha = 0.22 - (Math.abs(i) / columns) * 0.14;
        ctx.strokeStyle = `rgba(${RED}, ${alpha})`;
        ctx.beginPath();
        ctx.moveTo(vanishX + i * 3, horizon);
        ctx.lineTo(vanishX + i * spread, height);
        ctx.stroke();
      }

      // Horizontal lines rushing toward the viewer
      const rows = 16;
      const speed = reduceMotion ? 0 : 0.18;
      for (let k = 0; k < rows; k++) {
        const z = (k / rows + t * speed) % 1;
        const y = horizon + floor * Math.pow(z, 2.4);
        ctx.strokeStyle = `rgba(${RED}, ${0.05 + z * 0.35})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Horizon line
      ctx.strokeStyle = `rgba(${RED}, 0.7)`;
      ctx.shadowColor = `rgba(${RED}, 0.8)`;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(0, horizon);
      ctx.lineTo(width, horizon);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Slow scan beam
      if (!reduceMotion) {
        const beamY = ((t * 0.08) % 1) * (height + 160) - 80;
        const beam = ctx.createLinearGradient(0, beamY - 80, 0, beamY + 80);
        beam.addColorStop(0, `rgba(${RED}, 0)`);
        beam.addColorStop(0.5, `rgba(${RED}, 0.05)`);
        beam.addColorStop(1, `rgba(${RED}, 0)`);
        ctx.fillStyle = beam;
        ctx.fillRect(0, beamY - 80, width, 160);
      }

      // Glitch bursts: displaced slices and noise bars
      if (!reduceMotion) {
        if (now > nextGlitch) {
          glitchUntil = now + 90 + Math.random() * 160;
          nextGlitch = now + 3500 + Math.random() * 5000;
        }
        if (now < glitchUntil) {
          for (let s = 0; s < 4; s++) {
            const sliceY = Math.random() * height;
            const sliceH = 4 + Math.random() * 28;
            const shift = (Math.random() - 0.5) * 60;
            ctx.drawImage(
              canvas,
              0,
              sliceY * dpr,
              width * dpr,
              sliceH * dpr,
              shift,
              sliceY,
              width,
              sliceH,
            );
          }
          for (let b = 0; b < 6; b++) {
            const color = Math.random() > 0.7 ? BONE : RED;
            ctx.fillStyle = `rgba(${color}, ${0.05 + Math.random() * 0.12})`;
            ctx.fillRect(
              Math.random() * width,
              Math.random() * height,
              20 + Math.random() * 220,
              1 + Math.random() * 3,
            );
          }
        }
      }

      if (!reduceMotion) frame = requestAnimationFrame(draw);
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.targetX = (event.clientX / width - 0.5) * 2;
      pointer.targetY = (event.clientY / height - 0.5) * 2;
    };

    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden && !reduceMotion) frame = requestAnimationFrame(draw);
    };

    const onResize = () => {
      resize();
      if (reduceMotion) draw(performance.now());
    };

    resize();
    frame = requestAnimationFrame(draw);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    if (finePointer) window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-80"
    />
  );
}
