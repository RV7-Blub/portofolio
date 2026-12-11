"use client";

import {
  type ChartConfig,
  ChartContainer,
} from "@/components/ui/monospace-bar-chart-utils/recharts-chart";
import { Bar, BarChart, Rectangle, XAxis } from "recharts";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

// Placeholder data: the template's pattern, scaled down to 5-10
const chartData = [
  { month: "January", desktop: 6 },
  { month: "February", desktop: 9 },
  { month: "March", desktop: 7 },
  { month: "April", desktop: 8 },
  { month: "May", desktop: 6 },
  { month: "June", desktop: 9 },
  { month: "July", desktop: 6 },
  { month: "August", desktop: 10 },
  { month: "September", desktop: 8 },
  { month: "October", desktop: 7 },
  { month: "November", desktop: 9 },
  { month: "December", desktop: 5 },
  { month: "January", desktop: 6 },
  { month: "February", desktop: 9 },
  { month: "March", desktop: 7 },
  { month: "April", desktop: 8 },
  { month: "May", desktop: 6 },
  { month: "June", desktop: 9 },
  { month: "July", desktop: 6 },
  { month: "August", desktop: 10 },
  { month: "September", desktop: 8 },
  { month: "October", desktop: 7 },
  { month: "November", desktop: 9 },
  { month: "December", desktop: 5 },
];

// Read from the data, so the header always matches the bars
const topMonth = chartData.reduce((top, item) => (item.desktop > top.desktop ? item : top)).month;

const chartConfig = {
  desktop: {
    label: "Desktop",
    colors: {
      light: ["#171412"],
      dark: ["#fafafa"],
    },
  },
} satisfies ChartConfig;

export function EvilMonospaceBarChart({ title = "Interactive chart" }: { title?: string }) {
  return (
    <div className="@container flex h-full flex-col p-4">
      <h2 className="text-primary mb-3 font-mono text-sm leading-none">{title}</h2>
      <div className="flex flex-row justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground font-mono text-[11px]">{"[↑] Top Month"}</span>
          <span className="text-primary font-mono text-2xl leading-none tracking-tighter">{topMonth}</span>
        </div>
        <div className="hidden flex-col justify-end gap-1 @min-[350px]:flex">
          <span className="text-muted-foreground font-mono text-[10px] leading-none">
            {"// X: "}
            <span className="text-primary">MONTHS</span>
          </span>
          <span className="text-muted-foreground font-mono text-[10px] leading-none">
            {"// Y: "}
            <span className="text-primary">VALUE</span>
          </span>
        </div>
      </div>
      <hr className="border-border my-3 border-t border-dashed" />
      <ChartContainer config={chartConfig}>
        {/* The top margin leaves room for the value above the tallest bar */}
        <BarChart accessibilityLayer data={chartData} margin={{ top: 18, right: 0, bottom: 0, left: 0 }}>
          <XAxis
            dataKey="month"
            height={26}
            interval="equidistantPreserveStart"
            tickLine={false}
            tickMargin={8}
            axisLine={false}
            tickFormatter={(value) => value.slice(0, 3)}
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
