/**
 * How many files RV7 worked on in December: one bar per day, on a logarithmic scale because the days
 * run from a single file to well over a thousand. Hover or focus a bar for the files per project.
 * The data lives in src/data/december-activity.ts.
 */

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import {
  ACTIVITY_UPDATED,
  DAYS_IN_MONTH,
  DECEMBER_ACTIVITY,
  MONTH_TOTALS,
  type ProjectUpdate,
} from "@/data/december-activity";

type Day = { day: number; updates: ProjectUpdate[]; files: number; ahead: boolean };

const DAYS: Day[] = Array.from({ length: DAYS_IN_MONTH }, (_, index) => {
  const day = index + 1;
  const updates = DECEMBER_ACTIVITY[day] ?? [];
  return { day, updates, files: updates.reduce((sum, u) => sum + u.files, 0), ahead: day > ACTIVITY_UPDATED };
});

const ACTIVE = DAYS.filter((d) => d.updates.length > 0);
const MOST_FILES = Math.max(10, ...ACTIVE.map((d) => d.files));
const Y_TICKS = [1, 10, 100, 1000, 10000].filter((tick) => tick <= MOST_FILES);

// Log scale. The small lift keeps a day with one file visible, since log(1) is 0
const LIFT = 0.3;
const heightOf = (files: number) => `${((Math.log10(files) + LIFT) / (Math.log10(MOST_FILES) + LIFT)) * 100}%`;

const number = (n: number) => n.toLocaleString("en-US");

const TOTALS = [
  { label: "Files worked on", value: number(MONTH_TOTALS.filesWorkedOn) },
  { label: "Files committed", value: number(MONTH_TOTALS.filesCommitted) },
  { label: "Commits", value: number(MONTH_TOTALS.commits) },
  { label: "Active days", value: number(ACTIVE.length), of: ACTIVITY_UPDATED },
];

// Under lg there is no room for 31 numbers: keep the first, every fifth and the last (30 would touch 31)
const SPARSE_LABEL = (day: number) => day === 1 || (day % 5 === 0 && day < 30) || day === DAYS_IN_MONTH;

const dateLabel = (day: number) =>
  new Date(2026, 11, day).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

const fileWord = (n: number) => `${number(n)} ${n === 1 ? "file" : "files"}`;

export default function ProjectActivityChart() {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);

  return (
    <figure className="w-full">
      <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4">
        {TOTALS.map(({ label, value, of }) => (
          <div key={label}>
            <dt className="text-muted-foreground text-sm">{label}</dt>
            <dd className="font-display mt-1 text-[clamp(1.75rem,4vw,2.5rem)] leading-none font-black tracking-[-0.02em]">
              {value}
              {of !== undefined && (
                <span className="text-muted-foreground text-[0.5em] font-medium tracking-normal"> / {of}</span>
              )}
            </dd>
          </div>
        ))}
      </dl>

      {/* The plot: recessive gridlines and counts on the left, one column per day */}
      <div className="relative mt-10 pl-10">
        <div className="relative h-[200px] sm:h-[240px]">
          {Y_TICKS.map((tick) => (
            <div
              key={tick}
              aria-hidden="true"
              className="border-border/70 absolute inset-x-0 border-t border-dashed"
              style={{ bottom: heightOf(tick) }}
            >
              <span className="text-muted-foreground absolute -left-10 -translate-y-1/2 font-mono text-[11px]">{number(tick)}</span>
            </div>
          ))}
          <div aria-hidden="true" className="border-ink/40 absolute inset-x-0 bottom-0 border-t" />

          <ol className="relative grid h-full grid-cols-31" aria-label="Files worked on each day in December">
            {DAYS.map(({ day, updates, files }, index) => {
              const open = active === day;
              // The tooltip sits beside the bar, at the top of the plot, on the side with more room
              const side = day > DAYS_IN_MONTH / 2 ? "right-full mr-1" : "left-full ml-1";

              return (
                <li
                  key={day}
                  className="relative flex h-full items-end justify-center"
                  onMouseEnter={files ? () => setActive(day) : undefined}
                  onMouseLeave={files ? () => setActive(null) : undefined}
                >
                  {files > 0 && (
                    <>
                      <button
                        type="button"
                        aria-label={`${day} December: ${fileWord(files)} worked on, ${updates.map((u) => `${u.project} ${number(u.files)}`).join(", ")}`}
                        onFocus={() => setActive(day)}
                        onBlur={() => setActive(null)}
                        className="focus-visible:outline-ink absolute inset-x-0 bottom-0 top-0 rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2"
                      />
                      <motion.div
                        aria-hidden="true"
                        className={cn(
                          "bg-accent-deep pointer-events-none w-[min(24px,64%)] origin-bottom rounded-t-[4px] transition-opacity duration-200",
                          active !== null && !open && "opacity-40",
                        )}
                        style={{ height: heightOf(files) }}
                        initial={reduceMotion ? false : { scaleY: 0 }}
                        whileInView={{ scaleY: 1 }}
                        viewport={{ once: true, amount: 0.6 }}
                        transition={{ duration: 0.6, delay: index * 0.025, ease: [0.22, 1, 0.36, 1] }}
                      />

                      {open && (
                        <div
                          role="presentation"
                          className={cn(
                            "bg-ink text-page pointer-events-none absolute top-0 z-10 w-max min-w-[168px] rounded-xl px-3.5 py-3 text-left shadow-lg",
                            side,
                          )}
                        >
                          <p className="text-on-ink font-mono text-[11px] tracking-[0.08em] uppercase">{dateLabel(day)}</p>
                          <p className="mt-1 text-base font-medium">{fileWord(files)} worked on</p>
                          <ul className="mt-2 space-y-1 text-sm">
                            {updates.map((u) => (
                              <li key={u.project} className="flex justify-between gap-6">
                                <span>{u.project}</span>
                                <span className="text-on-ink font-mono text-xs leading-5">{number(u.files)}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        {/* Day numbers; days still ahead are faded */}
        <div aria-hidden="true" className="mt-2 grid grid-cols-31">
          {DAYS.map(({ day, ahead }) => (
            <span
              key={day}
              className={cn(
                "text-center font-mono text-[11px] tabular-nums",
                ahead ? "text-muted-foreground/50" : "text-muted-foreground",
                !SPARSE_LABEL(day) && "invisible lg:visible",
                day === ACTIVITY_UPDATED && "text-ink font-medium",
              )}
            >
              {day}
            </span>
          ))}
        </div>
      </div>

      <figcaption className="text-muted-foreground mt-6 max-w-[64ch] text-sm leading-relaxed">
        Files worked on each day, 1 to {ACTIVITY_UPDATED} December 2026. Each gridline is ten times the one below it, so
        quiet days stay visible next to days with over a thousand files. In the totals a file counts once, however often
        it changed. Counted from file dates and Git commits; without a repository, only a file&rsquo;s last change is known.
      </figcaption>

      {/* The same numbers as a table, for screen readers */}
      <table className="sr-only">
        <caption>Files worked on each day in December 2026</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Projects</th>
            <th scope="col">Files worked on</th>
          </tr>
        </thead>
        <tbody>
          {ACTIVE.map(({ day, updates, files }) => (
            <tr key={day}>
              <th scope="row">{day} December</th>
              <td>{updates.map((u) => u.project).join(", ")}</td>
              <td>{number(files)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
