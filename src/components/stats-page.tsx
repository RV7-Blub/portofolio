/**
 * The "Stats" page. At the top, the Gateway Flow scene on a panel of ink; below it, RV7's numbers so far.
 * Every number counts something already on the About page, so nothing here is made up.
 */

import { useReducedMotion } from "motion/react";
import GatewayFlow from "@/components/ui/gateway-flow";
import { PageBackground } from "@/components/ui/page-background";
import ProjectActivityChart from "@/components/project-activity-chart";
import { MaskedTitle, Reveal } from "@/components/ui/reveal";

const STATS = [
  { value: "18", label: "Projects built", detail: "Miselium, Cyberworld, RV Mart 3D, Dapur Senja, Route, Handtracking, Voxel Builder, Second Brain HUD, ParkPintar, DormWise, Smart Store, Kas Organisasi, a school website, a four-way traffic light, a statistics study, Hermes, Kosku and Posyandu Portal (in progress)" },
  { value: "17", label: "GitHub repositories", detail: "Thirteen public and four private, this portfolio included" },
  { value: "4", label: "Courses so far", detail: "Digital Systems, Fundamentals, Algorithms and Statistics" },
  { value: "2", label: "Essays", detail: "On absolute non-existence, and on Mutualistic Cosmology" },
  { value: "1", label: "First place", detail: "Videography at Branch Talent Arena, 2026" },
];

const WRAP = "mx-auto w-full max-w-[1488px] px-4 sm:px-6 lg:px-10";

export default function StatsPage() {
  const reduceMotion = useReducedMotion();

  return (
    <section aria-labelledby="stats-title" className="text-ink font-sans">
      <PageBackground kind="dots" />
      <div className={`${WRAP} pt-6 lg:pt-10`}>
        {/* The panel opens from the bottom like the hero's portrait, then its words arrive */}
        <Reveal
          kind="panel"
          className="bg-ink text-page relative isolate h-[min(78svh,760px)] min-h-[440px] overflow-hidden rounded-[28px]"
        >
          {/* The flow is decoration; with reduced motion the panel stays plain ink */}
          {!reduceMotion && (
            <div aria-hidden="true" className="absolute inset-0 -z-10">
              <GatewayFlow className="h-full w-full" />
            </div>
          )}

          {/* Darkens the lower half so the title and line read clearly over the flow */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-ink/90 to-transparent" />

          {/* Sits over the flow so the site's own cursor keeps tracking here (an iframe would swallow it) */}
          <div className="relative flex h-full flex-col justify-between p-6 sm:p-8 lg:p-12">
            <Reveal as="p" kind="written" delay={0.5} className="font-mono text-[11px] tracking-[0.2em] uppercase opacity-70">
              Since 2026
            </Reveal>

            <div>
              <MaskedTitle
                text="Stats"
                id="stats-title"
                delay={0.45}
                className="font-display text-[clamp(3.25rem,14.5vw,13.5rem)] leading-[0.8] font-black tracking-[-0.03em] uppercase"
              />
              <Reveal as="p" delay={0.85} className="text-on-ink mt-6 max-w-[40ch] text-lg leading-snug text-pretty lg:text-xl">
                Everything so far, in numbers. Small ones, for now.
              </Reveal>
            </div>
          </div>
        </Reveal>
      </div>

      <div className={`${WRAP} py-16 lg:py-24`}>
        {/* The top rule is drawn in, then the numbers rise one after another */}
        <Reveal kind="rule" className="bg-border h-px" />
        <ul className="grid sm:grid-cols-2 lg:grid-cols-5">
          {STATS.map((stat, index) => (
            <Reveal
              as="li"
              key={stat.label}
              delay={0.15 + index * 0.08}
              className="border-border border-b py-8 sm:odd:border-r sm:odd:pr-8 sm:even:pl-8 lg:border-r lg:px-8 lg:first:pl-0 lg:last:border-r-0"
            >
              <p className="font-display text-accent text-[clamp(4rem,9vw,7.5rem)] leading-none font-black tracking-[-0.03em] [text-shadow:0_0.06em_0.25em_rgb(31_91_255/0.25)]">
                {stat.value}
              </p>
              <h2 className="mt-4 text-xl leading-snug font-medium">{stat.label}</h2>
              <p className="text-muted-foreground mt-2 max-w-[32ch] text-base leading-relaxed">{stat.detail}</p>
            </Reveal>
          ))}
        </ul>
      </div>

      <section aria-labelledby="projects-title" className={`${WRAP} grid gap-x-10 gap-y-10 pb-20 lg:grid-cols-3 lg:pb-28`}>
        <div>
          <Reveal
            as="h2"
            kind="written"
            id="projects-title"
            className="text-[28px] leading-[1.15] font-medium tracking-[-0.01em] text-balance lg:text-[34px]"
          >
            Projects in December
          </Reveal>
          <Reveal as="p" delay={0.1} className="text-muted-foreground mt-4 max-w-[34ch] text-base leading-relaxed">
            How often I worked on my projects this month. Each bar is one day, and its height is how many projects I
            updated that day.
          </Reveal>
        </div>
        <Reveal delay={0.15} className="lg:col-span-2">
          <ProjectActivityChart />
        </Reveal>
      </section>
    </section>
  );
}
