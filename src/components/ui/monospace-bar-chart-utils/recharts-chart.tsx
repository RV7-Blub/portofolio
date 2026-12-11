"use client";

import { type ComponentProps, type ReactNode, useId } from "react";
import { ResponsiveContainer } from "recharts";
import { cn } from "@/lib/utils";

const THEMES = { light: "", dark: ".dark" } as const;

export type ChartConfig = Record<
  string,
  {
    label?: ReactNode;
    /** One or more colours per theme, exposed as --color-<key>-<index> */
    colors?: Partial<Record<keyof typeof THEMES, string[]>>;
  }
>;

type ChartContainerProps = Omit<ComponentProps<"div">, "children"> & {
  config: ChartConfig;
  children: ComponentProps<typeof ResponsiveContainer>["children"];
};

/** Sizes the chart to its parent and turns the config's colours into CSS variables. */
export function ChartContainer({ config, className, children, ...props }: ChartContainerProps) {
  const chartId = `chart-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  return (
    <div
      data-slot="chart"
      data-chart={chartId}
      className={cn(
        "min-h-0 w-full flex-1 font-mono text-[10px] [&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-surface]:outline-none",
        className,
      )}
      {...props}
    >
      <ChartStyle id={chartId} config={config} />
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 320, height: 160 }}>
        {children}
      </ResponsiveContainer>
    </div>
  );
}

function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
  const css = (Object.keys(THEMES) as Array<keyof typeof THEMES>)
    .map((theme) => {
      const vars = Object.entries(config).flatMap(([key, item]) =>
        (item.colors?.[theme] ?? []).map((color, index) => `--color-${key}-${index}: ${color};`),
      );

      return vars.length ? `${THEMES[theme]} [data-chart=${id}] { ${vars.join(" ")} }` : "";
    })
    .join("\n");

  return <style>{css}</style>;
}
