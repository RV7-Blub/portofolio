"use client";

import {
  type ChartConfig,
  ChartContainer,
} from "@/components/ui/monospace-bar-chart-utils/recharts-chart";
import { Bar, BarChart, Rectangle, XAxis } from "recharts";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { useState } from "react";

import { DECEMBER_ACTIVITY } from "@/data/december-activity";

// Real data: days each project was worked on in December (files would let one big game flatten the rest), from src/data/december-activity.ts (npm run activity)
const totals = new Map<string, number>();
for (const updates of Object.values(DECEMBER_ACTIVITY)) {
  for (const { project } of updates) totals.set(project, (totals.get(project) ?? 0) + 1);
}
// Most days first, so the eye lands on the main project
const chartData = [...totals]
  .map(([project, desktop]) => ({ project, desktop }))
  .sort((a, b) => b.desktop - a.desktop);

// Read from the data, so the header always matches the bars
const topProject = chartData[0]?.project ?? "None yet";

// Short tick labels: two letters per project, e.g. "Kosku" -> "Ko", "Voxel Builder" -> "VB"
const shortName = (name: string) => {
  const words = name.split(" ");
  return words.length > 1 ? words.map((w) => w[0]).join("").slice(0, 2).toUpperCase() : name.slice(0, 2);
};

const chartConfig = {
  desktop: {
    label: "Days",
    colors: {
      light: ["#0b1a33"],
      dark: ["#fafafa"],
    },
  },
} satisfies ChartConfig;

export function EvilMonospaceBarChart({ title = "Days worked on in December" }: { title?: string }) {
  // The hovered bar's project takes over the header, since the axis only fits two letters
  const [hovered, setHovered] = useState<number | null>(null);
  const shown = hovered !== null ? chartData[hovered] : undefined;

  return (
    <div className="@container flex h-full flex-col p-4">
      <h2 className="text-primary mb-3 font-mono text-sm leading-none">{title}</h2>
      <div className="flex flex-row justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground font-mono text-[11px]">{shown ? `[→] ${shown.desktop} ${shown.desktop === 1 ? "day" : "days"}` : "[↑] Most worked on"}</span>
          <span className="text-primary font-mono text-2xl leading-none tracking-tighter">{shown?.project ?? topProject}</span>
        </div>
        <div className="hidden flex-col justify-end gap-1 @min-[350px]:flex">
          <span className="text-muted-foreground font-mono text-[10px] leading-none">
            {"// X: "}
            <span className="text-primary">PROJECTS</span>
          </span>
          <span className="text-muted-foreground font-mono text-[10px] leading-none">
            {"// Y: "}
            <span className="text-primary">DAYS</span>
          </span>
        </div>
      </div>
      <hr className="border-border my-3 border-t border-dashed" />
      <ChartContainer config={chartConfig}>
        {/* The top margin leaves room for the value above the tallest bar */}
        <BarChart
          accessibilityLayer
          data={chartData}
          margin={{ top: 18, right: 0, bottom: 0, left: 0 }}
          onMouseMove={(state) => {
            const index = Number(state?.activeTooltipIndex);
            setHovered(Number.isInteger(index) && chartData[index] ? index : null);
          }}
          onMouseLeave={() => setHovered(null)}
        >
          <XAxis
            dataKey="project"
            height={26}
            interval="equidistantPreserveStart"
            tickLine={false}
            tickMargin={8}
            axisLine={false}
            tickFormatter={shortName}
          />
          {Object.keys(chartConfig).map((key) => (
            <Bar
              key={key}
              dataKey={key}
              fill={`var(--color-${key}-0)`}
              shape={BarShape}
              activeBar={BarShape}
              isAnimationActive={false}
            />
          ))}
        </BarChart>
      </ChartContainer>
    </div>
  );
}

interface BarProps {
  index?: number;
  value?: number | [number, number];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fill?: string;
  isActive?: boolean;
}

// Scale factor: collapsed = thin line, expanded = full width
const COLLAPSED_SCALE = 0.1;

const BarShape = (props: BarProps) => {
  const { fill, x, y, width, height, index, value, isActive } = props;
  const reduceMotion = useReducedMotion();

  const xPos = Number(x || 0);
  const yPos = Number(y || 0);
  const realWidth = Number(width || 0);
  const realHeight = Number(height || 0);
  const centerX = xPos + realWidth / 2;

  return (
    <>
      <Rectangle {...props} fill="transparent" />

      <motion.rect
        x={xPos}
        y={yPos}
        width={realWidth}
        height={realHeight}
        fill={fill}
        initial={false}
        animate={{ scaleX: isActive ? 1 : COLLAPSED_SCALE }}
        transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 200, damping: 25 }}
        style={{ originX: 0.5, originY: 0.5 }}
      />
      <AnimatePresence>
        {isActive && (
          <motion.text
            className="font-mono text-xs"
            key={`text-${index}`}
            initial={{ opacity: 0, y: -10, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -10, filter: "blur(3px)" }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            x={centerX}
            y={yPos - 5}
            textAnchor="middle"
            fill={fill}
            style={{ pointerEvents: "none" }}
          >
            {value}
          </motion.text>
        )}
      </AnimatePresence>
    </>
  );
};

export default EvilMonospaceBarChart;
