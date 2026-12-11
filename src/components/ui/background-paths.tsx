"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * The template animated 72 SVG paths, which made the browser repaint the whole screen every frame. The same lines are
 * drawn here on one canvas from points worked out once, at a capped frame rate, so scrolling stays smooth.
 */

const VIEW = { width: 696, height: 316 };
const LINES_PER_LAYER = 36;
const POINTS = 56;
const FRAME_MS = 1000 / 30;
const MAX_PIXEL_RATIO = 1.5;

type Point = [number, number];

const cubic = (a: number, b: number, c: number, d: number, t: number) => {
  const u = 1 - t;

  return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
};

// Points at equal distances along the line, so a share of the points is the same share of its length
const samplePath = (x: number, y: number) => {
  const start: Point = [-(380 - x), -(189 + y)];
  const middle: Point = [152 - x, 343 - y];
  const end: Point = [684 - x, 875 - y];
  const curves: Point[][] = [
    [start, start, [-(312 - x), 216 - y], middle],
    [middle, [616 - x, 470 - y], end, end],
  ];
  const dense = curves.flatMap(([a, b, c, d]) =>
    Array.from({ length: 101 }, (_, i): Point => [
      cubic(a[0], b[0], c[0], d[0], i / 100),
      cubic(a[1], b[1], c[1], d[1], i / 100),
    ]),
  );
  const lengths = [0];

  for (let i = 1; i < dense.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
  }

  const points = new Float32Array(POINTS * 2);
  let from = 0;

  for (let i = 0; i < POINTS; i++) {
    const target = (lengths[lengths.length - 1] * i) / (POINTS - 1);

    while (from < dense.length - 2 && lengths[from + 1] < target) from++;

    const share = Math.min(1, (target - lengths[from]) / (lengths[from + 1] - lengths[from] || 1));

    points[i * 2] = dense[from][0] + (dense[from + 1][0] - dense[from][0]) * share;
    points[i * 2 + 1] = dense[from][1] + (dense[from + 1][1] - dense[from][1]) * share;
  }

  return points;
};

const LINES = [1, -1].flatMap((position) =>
  Array.from({ length: LINES_PER_LAYER }, (_, i) => ({
    points: samplePath(i * 5 * position, i * 6),
    width: 0.25 + i * 0.015,
    opacity: Math.min(1, 0.1 + i * 0.03),
    duration: 20000 + Math.random() * 10000,
    // Spread over the whole loop, so some lines are always on screen, from the moment the page opens
    phase: Math.random(),
  })),
);

// Traces the part of a line between two shares (0 to 1) of its length
const trace = (context: CanvasRenderingContext2D, points: Float32Array, from: number, to: number) => {
  const last = POINTS - 1;
  const at = (share: number): Point => {
    const index = Math.min(last - 1, Math.floor(share * last));
    const rest = share * last - index;

    return [
      points[index * 2] + (points[index * 2 + 2] - points[index * 2]) * rest,
      points[index * 2 + 1] + (points[index * 2 + 3] - points[index * 2 + 1]) * rest,
    ];
  };

  context.beginPath();
  context.moveTo(...at(from));

  for (let i = Math.floor(from * last) + 1; i < to * last; i++) context.lineTo(points[i * 2], points[i * 2 + 1]);

  context.lineTo(...at(to));
  context.stroke();
};

/**
 * Flowing lines for the background of a page, in the accent colour. Fills its positioned parent.
 * With reduced motion the lines are shown still.
 */
export function BackgroundPaths({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) return;

    const color = getComputedStyle(canvas).color;
    let frame = 0;
    let drawnAt = 0;

    const draw = (now: number) => {
      const { width, height } = canvas;
      const scale = Math.max(width / VIEW.width, height / VIEW.height);

      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, width, height);
      context.setTransform(
        scale,
        0,
        0,
        scale,
        (width - VIEW.width * scale) / 2,
        (height - VIEW.height * scale) / 2,
      );
      context.strokeStyle = color;

      for (const line of LINES) {
        const phase = reduceMotion ? 0 : (now / line.duration + line.phase) % 1;
        // 0 to 1 and back: the line slides out along its path, shortening and brightening, then returns
        const swing = 1 - Math.abs(phase * 2 - 1);
        const length = 1 - 0.7 * swing;

        if (swing > 0.995) continue;

        context.globalAlpha = line.opacity * (reduceMotion ? 0.45 : 0.3 + 0.3 * swing);
        context.lineWidth = line.width;
        trace(context, line.points, swing, Math.min(1, swing + length));
      }
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);

      if (now - drawnAt < FRAME_MS - 2) return;

      drawnAt = now;
      draw(now);
    };

    const observer = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);

      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      draw(performance.now());
    });

    observer.observe(canvas);

    if (!reduceMotion) frame = requestAnimationFrame(loop);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [reduceMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={cn("text-accent pointer-events-none absolute inset-0 h-full w-full", className)}
    />
  );
}

export default BackgroundPaths;
