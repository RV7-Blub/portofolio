/**
 * How active RV7 was on projects in December: one bar per day, its height the number of projects
 * updated that day. Hover or focus a bar to see which projects and how many files. The data lives in
 * src/data/december-activity.ts.
 */

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import {
  ACTIVITY_UPDATED,
  DAYS_IN_MONTH,
  DECEMBER_ACTIVITY,
  type ProjectUpdate,
} from "@/data/december-activity";

type Day = { day: number; updates: ProjectUpdate[]; ahead: boolean };

const DAYS: Day[] = Array.from({ length: DAYS_IN_MONTH }, (_, index) => {
  const day = index + 1;
  return { day, updates: DECEMBER_ACTIVITY[day] ?? [], ahead: day > ACTIVITY_UPDATED };
});

const ACTIVE = DAYS.filter((d) => d.updates.length > 0);
const PROJECTS = new Set(ACTIVE.flatMap((d) => d.updates.map((u) => u.project)));
// The latest of the days with the most projects
const BUSIEST = ACTIVE.reduce<Day | undefined>((top, d) => (!top || d.updates.length >= top.updates.length ? d : top), undefined);
const Y_MAX = Math.max(1, BUSIEST?.updates.length ?? 0);
const Y_TICKS = Array.from({ length: Y_MAX }, (_, i) => i + 1);

// Under lg there is no room for 31 numbers: keep the first, every fifth and the last (30 would touch 31)
const SPARSE_LABEL = (day: number) => day === 1 || (day % 5 === 0 && day < 30) || day === DAYS_IN_MONTH;

const dateLabel = (day: number) =>
  new Date(2026, 11, day).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

const projectWord = (n: number) => `${n} ${n === 1 ? "project" : "projects"}`;

export default function ProjectActivityChart() {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);

  return (
    <figure className="w-full">
      <dl className="grid grid-cols-3 gap-6">
        <div>
          <dt className="text-muted-foreground text-sm">Active days</dt>
          <dd className="font-display mt-1 text-[clamp(1.75rem,4vw,2.5rem)] leading-none font-black tracking-[-0.02em]">
            {ACTIVE.length}
            <span className="text-muted-foreground text-[0.5em] font-medium tracking-normal"> / {ACTIVITY_UPDATED}</span>
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">Projects</dt>
          <dd className="font-display mt-1 text-[clamp(1.75rem,4vw,2.5rem)] leading-none font-black tracking-[-0.02em]">
            {PROJECTS.size}
          </dd>
        </div>
        <div>
          <dt className="text-muted-foreground text-sm">Busiest day</dt>
          <dd className="font-display mt-1 text-[clamp(1.75rem,4vw,2.5rem)] leading-none font-black tracking-[-0.02em]">
            {BUSIEST ? `${BUSIEST.day} Dec` : "None yet"}
          </dd>
        </div>
      </dl>

      {/* The plot: recessive gridlines and counts on the left, one column per day */}
      <div className="relative mt-10 pl-7">
        <div className="relative h-[200px] sm:h-[240px]">
          {Y_TICKS.map((tick) => (
            <div
              key={tick}
              aria-hidden="true"
              className="border-border/70 absolute inset-x-0 border-t border-dashed"
              style={{ bottom: `${(tick / Y_MAX) * 100}%` }}
            >
              <span className="text-muted-foreground absolute -left-7 -translate-y-1/2 font-mono text-[11px]">{tick}</span>
            </div>
          ))}
          <div aria-hidden="true" className="border-ink/40 absolute inset-x-0 bottom-0 border-t" />

          <ol className="relative grid h-full grid-cols-31" aria-label="Projects updated each day in December">
            {DAYS.map(({ day, updates }, index) => {
              const count = updates.length;
              const height = `${(count / Y_MAX) * 100}%`;
              const open = active === day;
              const files = updates.reduce((sum, u) => sum + u.files, 0);
              // The tooltip sits beside the bar, at the top of the plot, on the side with more room
              const side = day > DAYS_IN_MONTH / 2 ? "right-full mr-1" : "left-full ml-1";

              return (
                <li
                  key={day}
                  className="relative flex h-full items-end justify-center"
                  onMouseEnter={count ? () => setActive(day) : undefined}
                  onMouseLeave={count ? () => setActive(null) : undefined}
                >
                  {count > 0 && (
                    <>
                      <button
                        type="button"
                        aria-label={`${day} December: ${projectWord(count)} updated, ${updates.map((u) => u.project).join(", ")}`}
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
                        style={{ height }}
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
                          <p className="mt-1 text-base font-medium">{projectWord(count)} updated</p>
                          <ul className="mt-2 space-y-1 text-sm">
                            {updates.map((u) => (
                              <li key={u.project} className="flex justify-between gap-6">
                                <span>{u.project}</span>
                                <span className="text-on-ink font-mono text-xs leading-5">{u.files} files</span>
                              </li>
                            ))}
                          </ul>
                          {count > 1 && (
                            <p className="border-page/20 text-on-ink mt-2 border-t pt-2 font-mono text-xs">{files} files in all</p>
                          )}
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
        Projects updated each day, 1 to {ACTIVITY_UPDATED} December 2026. Counted from file dates and Git commits;
        for projects without a repository, only a file&rsquo;s last change is known.
      </figcaption>

      {/* The same numbers as a table, for screen readers */}
      <table className="sr-only">
        <caption>Projects updated each day in December 2026</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Projects</th>
            <th scope="col">Files changed</th>
          </tr>
        </thead>
        <tbody>
          {ACTIVE.map(({ day, updates }) => (
            <tr key={day}>
              <th scope="row">{day} December</th>
              <td>{updates.map((u) => u.project).join(", ")}</td>
              <td>{updates.reduce((sum, u) => sum + u.files, 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
