/**
 * A circuit board behind the Home hero: chips labelled with the tools RV7 builds with, joined to the edges by
 * PCB traces. Pulses of blue light run along the traces; a chip answers each pulse that reaches it with a brief
 * glow, and a via rings when a pulse leaves through it. Adapted from the "Flowing paths" motion recipe.
 *
 * Everything is worked out from the time alone and every random choice is seeded, so the board looks the same
 * on every visit. The traces are drawn once to an offscreen layer; each frame only adds the pulses and glows.
 * It stops while off screen or in a hidden tab, and with reduced motion it stays a still board.
 */

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const INK = "11, 26, 51"; // #0b1a33
const ACCENT = "31, 91, 255"; // #1f5bff
const GRID = 26; // px, the board's routing grid
const SPEED = 150; // px a second, how fast a pulse travels
const TAIL = 70; // px, the length of a pulse's fading tail

/**
 * Where each chip sits, as fractions of the hero, and what it says. The wide hero is crowded, so the chips sit in
 * its real gaps: above the name, in the column between the portrait and the letter, and by the bottom-left corner.
 */
const CHIPS = [
  { x: 0.13, y: 0.078, label: "React" },
  { x: 0.8, y: 0.076, label: "TypeScript" },
  { x: 0.546, y: 0.62, label: "C" },
  { x: 0.546, y: 0.84, label: "Python" },
  { x: 0.13, y: 0.972, label: "Tailwind" },
];
/** On a phone the hero stacks into one column, so a few chips sit along its edges instead */
const CHIPS_SMALL = [
  { x: 0.88, y: 0.22, label: "React" },
  { x: 0.12, y: 0.48, label: "C" },
  { x: 0.88, y: 0.74, label: "Python" },
];

/** Areas kept free of traces (fractions of the hero): the small intro text on the left, so it stays easy to read */
const KEEP_CLEAR = [{ x0: 0, y0: 0.5, x1: 0.24, y1: 0.93 }];

type Pt = { x: number; y: number };
type Trace = {
  pts: Pt[]; // from the chip's pin outwards to the via
  cum: number[]; // distance along the trace at each point
  len: number;
  chip: number;
  inbound: boolean; // the pulse runs from the via into the chip
  period: number;
  offset: number;
};
type Chip = { x: number; y: number; w: number; h: number; label: string };
type Board = { chips: Chip[]; traces: Trace[] };

/** mulberry32: a small seeded generator, so the layout never changes between visits */
function seeded(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildBoard(width: number, height: number, ctx: CanvasRenderingContext2D): Board {
  const rand = seeded(7);
  const small = width < 1024; // the hero stacks below 1024px
  // On a phone the board keeps fewer chips, so it reads as texture rather than clutter
  const placed = small ? CHIPS_SMALL : CHIPS;
  ctx.font = '500 10px "IBM Plex Mono", ui-monospace, monospace';

  const chips: Chip[] = placed.map((c) => {
    const w = Math.max(40, Math.ceil(ctx.measureText(c.label).width) + 26);
    return { x: c.x * width - w / 2, y: c.y * height - 16, w, h: 32, label: c.label };
  });

  const traces: Trace[] = [];
  chips.forEach((chip, index) => {
    const count = small ? 6 : 10;
    for (let k = 0; k < count; k++) {
      const side = k % 4; // 0 top, 1 right, 2 bottom, 3 left
      const along = 0.2 + rand() * 0.6;
      const dir = [
        { x: 0, y: -1 },
        { x: 1, y: 0 },
        { x: 0, y: 1 },
        { x: -1, y: 0 },
      ][side];
      let p: Pt =
        side === 0 ? { x: chip.x + chip.w * along, y: chip.y }
        : side === 1 ? { x: chip.x + chip.w, y: chip.y + chip.h * along }
        : side === 2 ? { x: chip.x + chip.w * along, y: chip.y + chip.h }
        : { x: chip.x, y: chip.y + chip.h * along };
      const pts: Pt[] = [p];
      // Out from the pin, a 45° bend, then a long straight run: the shape of a real PCB trace
      const turn = rand() < 0.5 ? -1 : 1;
      const legs = [1 + Math.floor(rand() * 2), 1 + Math.floor(rand() * 3), 3 + Math.floor(rand() * 7)];
      const diag = { x: dir.x + (dir.y !== 0 ? turn : 0), y: dir.y + (dir.x !== 0 ? turn : 0) };
      const steps = [dir, diag, rand() < 0.6 ? dir : { x: dir.y !== 0 ? turn : 0, y: dir.x !== 0 ? turn : 0 }];
      steps.forEach((step, i) => {
        p = { x: p.x + step.x * legs[i] * GRID, y: p.y + step.y * legs[i] * GRID };
        pts.push(p);
      });
      const blocked = KEEP_CLEAR.some((r) =>
        pts.some((q) => q.x > r.x0 * width && q.x < r.x1 * width && q.y > r.y0 * height && q.y < r.y1 * height),
      );
      if (blocked) continue;
      const cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
      traces.push({
        pts,
        cum,
        len: cum[cum.length - 1],
        chip: index,
        inbound: rand() < 0.7,
        period: 4.5 + rand() * 6,
        offset: rand() * 10,
      });
    }
  });
  return { chips, traces };
}

/** The point at a distance along a trace */
function pointAt(trace: Trace, d: number): Pt {
  const { pts, cum } = trace;
  for (let i = 1; i < pts.length; i++) {
    if (d <= cum[i]) {
      const t = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
      return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t };
    }
  }
  return pts[pts.length - 1];
}

/** Strokes the part of a trace between two distances, corners included */
function strokeSpan(ctx: CanvasRenderingContext2D, trace: Trace, from: number, to: number) {
  const a = Math.max(0, from);
  const b = Math.min(trace.len, to);
  if (b <= a) return;
  ctx.beginPath();
  const start = pointAt(trace, a);
  ctx.moveTo(start.x, start.y);
  for (let i = 1; i < trace.pts.length; i++) if (trace.cum[i] > a && trace.cum[i] < b) ctx.lineTo(trace.pts[i].x, trace.pts[i].y);
  const end = pointAt(trace, b);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** The still layer: traces, vias and chips, drawn once per size */
function drawBoard(ctx: CanvasRenderingContext2D, board: Board) {
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = `rgba(${INK}, 0.1)`;
  ctx.lineWidth = 1.2;
  for (const trace of board.traces) strokeSpan(ctx, trace, 0, trace.len);

  for (const trace of board.traces) {
    const end = trace.pts[trace.pts.length - 1];
    ctx.beginPath();
    ctx.arc(end.x, end.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(247, 248, 250, 1)";
    ctx.fill();
    ctx.strokeStyle = `rgba(${INK}, 0.2)`;
    ctx.stroke();
  }

  ctx.font = '500 10px "IBM Plex Mono", ui-monospace, monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const chip of board.chips) {
    // Pins along every side, then the package over them
    ctx.fillStyle = `rgba(${INK}, 0.14)`;
    for (let x = chip.x + 7; x < chip.x + chip.w - 6; x += 7) {
      ctx.fillRect(x, chip.y - 3, 2, 3);
      ctx.fillRect(x, chip.y + chip.h, 2, 3);
    }
    for (let y = chip.y + 7; y < chip.y + chip.h - 6; y += 7) {
      ctx.fillRect(chip.x - 3, y, 3, 2);
      ctx.fillRect(chip.x + chip.w, y, 3, 2);
    }
    roundRect(ctx, chip.x, chip.y, chip.w, chip.h, 6);
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.fill();
    ctx.strokeStyle = `rgba(${INK}, 0.16)`;
    ctx.lineWidth = 1;
    ctx.stroke();
    roundRect(ctx, chip.x + 4, chip.y + 4, chip.w - 8, chip.h - 8, 3);
    ctx.strokeStyle = `rgba(${INK}, 0.07)`;
    ctx.stroke();
    // The pin-one dot every chip package carries
    ctx.beginPath();
    ctx.arc(chip.x + 8, chip.y + 8, 1.3, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${INK}, 0.25)`;
    ctx.fill();
    ctx.fillStyle = `rgba(${INK}, 0.42)`;
    ctx.fillText(chip.label, chip.x + chip.w / 2, chip.y + chip.h / 2 + 1);
  }
}

/** One frame of light over the still layer, from the time alone */
function drawFrame(ctx: CanvasRenderingContext2D, board: Board, time: number) {
  const glow = new Array(board.chips.length).fill(0);
  ctx.lineCap = "round";

  for (const trace of board.traces) {
    const travel = (trace.len + TAIL) / SPEED;
    const phase = (time + trace.offset) % trace.period;
    const end = trace.pts[trace.pts.length - 1];

    if (phase < travel) {
      // Head distance measured from the chip; an inbound pulse runs from the via towards the chip
      const run = phase * SPEED;
      const head = trace.inbound ? trace.len - run : run;
      const tailEnd = trace.inbound ? head + TAIL : head - TAIL;
      // The tail in four steps, faint to bright, so the light seems to fade behind the head
      for (let i = 0; i < 4; i++) {
        const f0 = i / 4;
        const f1 = (i + 1) / 4;
        const a = tailEnd + (head - tailEnd) * f0;
        const b = tailEnd + (head - tailEnd) * f1;
        ctx.strokeStyle = `rgba(${ACCENT}, ${0.12 + f1 * 0.6})`;
        ctx.lineWidth = 1.6;
        strokeSpan(ctx, trace, Math.min(a, b), Math.max(a, b));
      }
      const tip = pointAt(trace, Math.max(0, Math.min(trace.len, head)));
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${ACCENT}, 0.16)`;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, 1.9, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${ACCENT}, 0.95)`;
      ctx.fill();
    }

    // The node answers on arrival: the chip glows for an inbound pulse, the via rings for an outbound one
    const arrived = phase - trace.len / SPEED;
    if (arrived > 0 && arrived < 1.2) {
      const strength = Math.exp(-arrived * 3);
      if (trace.inbound) glow[trace.chip] = Math.max(glow[trace.chip], strength);
      else {
        ctx.beginPath();
        ctx.arc(end.x, end.y, 3 + arrived * 14, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${ACCENT}, ${0.5 * strength})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
  }

  board.chips.forEach((chip, i) => {
    if (glow[i] < 0.02) return;
    roundRect(ctx, chip.x - 3, chip.y - 3, chip.w + 6, chip.h + 6, 9);
    ctx.strokeStyle = `rgba(${ACCENT}, ${0.18 * glow[i]})`;
    ctx.lineWidth = 6;
    ctx.stroke();
    roundRect(ctx, chip.x, chip.y, chip.w, chip.h, 6);
    ctx.strokeStyle = `rgba(${ACCENT}, ${0.65 * glow[i]})`;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.font = '500 10px "IBM Plex Mono", ui-monospace, monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = `rgba(${ACCENT}, ${glow[i]})`;
    ctx.fillText(chip.label, chip.x + chip.w / 2, chip.y + chip.h / 2 + 1);
  });
}

export default function CircuitBackground({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const layer = document.createElement("canvas");
    const layerCtx = layer.getContext("2d")!;
    let board: Board | null = null;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let visible = true;
    const started = performance.now();

    const paint = (time: number) => {
      if (!board) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(layer, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!reduce.matches) drawFrame(ctx, board, time);
    };

    const layout = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.round(rect.width);
      height = Math.round(rect.height);
      if (!width || !height) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (const c of [canvas, layer]) {
        c.width = width * dpr;
        c.height = height * dpr;
      }
      layerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      board = buildBoard(width, height, layerCtx);
      drawBoard(layerCtx, board);
      paint((performance.now() - started) / 1000);
    };

    const tick = () => {
      frame = 0;
      if (!visible || document.hidden || reduce.matches) return;
      paint((performance.now() - started) / 1000);
      frame = requestAnimationFrame(tick);
    };
    const run = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(layout);
    resize.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) run();
    });
    seen.observe(canvas);
    const onVisibility = () => !document.hidden && run();
    document.addEventListener("visibilitychange", onVisibility);
    const onReduce = () => (reduce.matches ? paint(0) : run());
    reduce.addEventListener("change", onReduce);
    // The labels are set in IBM Plex Mono: redraw the board once the font is ready, or frame 0 keeps a fallback
    document.fonts?.ready.then(layout);
    layout();
    run();

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reduce.removeEventListener("change", onReduce);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={cn("pointer-events-none block h-full w-full", className)} />;
}
