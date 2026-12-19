/**
 * The "About me" page. The content comes from RV7's own notes; it leaves out the real name,
 * student number and GitHub links on purpose.
 */

import { BackgroundPaths } from "@/components/ui/background-paths";
import { MaskedTitle, Reveal } from "@/components/ui/reveal";
// RV7 in a suit framing the viewer with his fingers, cut out from its black background and turned black and white
import portraitSuit from "@/assets/about-portrait-bw.png";

const PROJECTS = [
  {
    name: "Route",
    context: "Fundamentals",
    text: "A 3D globe of the world in motion: live flights, live ships and the weather, searchable by country or shipping company.",
  },
  {
    name: "Handtracking",
    context: "Fundamentals",
    text: "A Python app that follows hands through a webcam. Pinch and open your fingers to draw shapes in the air, from a triangle to a spinning tesseract.",
  },
  {
    name: "Voxel Builder",
    context: "Fundamentals",
    text: "Build 3D blocks with your bare hands through a webcam. The blocks float over the camera image as glowing wireframes, drawn with my own perspective maths instead of a 3D engine.",
  },
  {
    name: "Second Brain HUD",
    context: "Fundamentals",
    text: "A sci-fi dashboard in a single HTML file: a hundred threads of light pouring into one core, a spinning neuron graph and panels that never stop moving, all drawn on canvas.",
  },
  {
    name: "ParkPintar",
    context: "Fundamentals",
    text: "A parking system with an entry gate, an exit gate and an admin dashboard, covering tickets, payments and free spaces.",
  },
  {
    name: "DormWise",
    context: "Fundamentals",
    text: "A monthly money manager for students in boarding houses: spending, budget, supplies and reports. Built in C, then again for the web.",
  },
  {
    name: "Smart Store",
    context: "Fundamentals",
    text: "A checkout app for small shops. Every sale updates the stock, the revenue and the gross profit.",
  },
  {
    name: "Kas Organisasi",
    context: "Fundamentals, group final project",
    text: "A C console app for a campus organisation's dues and cash book, with search, sorting, statistics and exported reports.",
  },
  {
    name: "SMAN 13 Merangin website",
    context: "Fundamentals",
    text: "A website design for a high school in Jambi that puts its students' achievements first, with rising podiums, swinging medals and a dot for every student.",
  },
  {
    name: "Four-way traffic light",
    context: "Digital Systems, group project",
    text: "A controller for a four-way junction made from logic gates, with a state machine and a timer, simulated in Multisim.",
  },
  {
    name: "Content and loading time",
    context: "Statistics",
    text: "Does more content make a page load slower? A regression and ANOVA in Excel, with a paired t-test in R. It does: R² of 0.99.",
  },
  {
    name: "Kosku",
    context: "Personal project",
    text: "A web app that runs a friend's boarding house: rooms, rent, payments and receipts, with large type for an owner over 50.",
  },
  {
    name: "Posyandu Portal",
    context: "Fundamentals, in progress",
    text: "A web portal for a community health post: toddler records, growth charts against WHO standards, immunisations and monthly reports. Rebuilt from a C program.",
  },
];

const CLAIMS = [
  {
    title: "Nothing gets absorbed",
    text: "Once absolute nothing is compared with something, or called possible, it already sits inside a framework. It is no longer absolute.",
  },
  {
    title: "It is not a possible world",
    text: "Something exists. Given that and the modal logic S5, absolute nothing could never have been the case.",
  },
  {
    title: "Chance cannot start there",
    text: "Chance needs something to rest on, such as a law or a history. Absolute nothing has neither, so nothing can emerge from it by chance.",
  },
];

const BEYOND = [
  {
    name: "Videography",
    year: "2026",
    text: "Directed “Pesisir Selatan Membangun SDM Unggulan”, which won first place at Branch Talent Arena.",
  },
  {
    name: "Scouting",
    year: "2022",
    text: "Took part in Jambore Daerah, the regional scout jamboree.",
  },
];

const WRAP = "mx-auto w-full max-w-[1488px] px-4 sm:px-6 lg:px-10";
const SPLIT = "grid gap-x-10 gap-y-8 lg:grid-cols-3";
const HEADING = "text-[28px] leading-[1.15] font-medium tracking-[-0.01em] text-balance lg:text-[34px]";

export default function AboutPage() {
  return (
    <section aria-labelledby="about-title" className="text-ink font-sans">
      {/* Behind the whole page, menu included; it stays in view while the page scrolls */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="sticky top-0 h-svh overflow-hidden">
          <BackgroundPaths className="opacity-70" />
          {/* RV7 as a faint figure on the right, fading out at the bottom, so the text over him stays easy to read */}
          <img
            src={portraitSuit}
            width={569}
            height={1157}
            alt=""
            className="absolute right-[-6vw] bottom-0 h-[88svh] w-auto max-w-none opacity-[0.16] mix-blend-multiply [mask-image:linear-gradient(to_bottom,#000_55%,transparent)] sm:right-[2vw] sm:opacity-[0.2] lg:right-[6vw] lg:h-[94svh]"
          />
        </div>
      </div>

      <div className={`${WRAP} pt-12 pb-20 lg:pt-16 lg:pb-28`}>
        <MaskedTitle
          text="About me"
          id="about-title"
          className="font-display text-[clamp(3.25rem,14.5vw,13.5rem)] leading-[0.8] font-black tracking-[-0.03em] uppercase"
        />

        <div className={`${SPLIT} mt-10 lg:mt-16`}>
          <Reveal
            as="p"
            kind="written"
            delay={0.45}
            className="max-w-[46ch] text-[22px] leading-[1.35] text-pretty lg:col-span-2 lg:col-start-2 lg:text-[30px]"
          >
            I&rsquo;m RV7. I started Informatics at Padang State University in 2026. In class I learn how machines follow
            rules. In my own time I write philosophy about why there are any rules at all.
          </Reveal>
        </div>

        <div className={`${SPLIT} mt-20 lg:mt-28`}>
          <div>
            <Reveal as="h2" kind="written" className={HEADING}>
              The student
            </Reveal>
            <Reveal as="p" delay={0.1} className="text-muted-foreground mt-4 max-w-[34ch] text-base leading-relaxed">
              My courses so far are Digital Systems, Fundamentals, Algorithms and Statistics. These are the things I have built.
            </Reveal>
          </div>

          {/* The top rule is drawn in, then the projects rise one after another */}
          <div className="lg:col-span-2">
            <Reveal kind="rule" className="bg-border h-px" />
            <ul>
              {PROJECTS.map((project, index) => (
                <Reveal
                  as="li"
                  key={project.name}
                  delay={0.15 + index * 0.08}
                  className="border-border grid gap-x-8 gap-y-2 border-b py-6 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
                >
                  <div>
                    <h3 className="text-xl leading-snug font-medium">{project.name}</h3>
                    <p className="text-muted-foreground mt-1 text-sm">{project.context}</p>
                  </div>
                  <p className="max-w-[56ch] text-base leading-relaxed">{project.text}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <article aria-labelledby="essay-title" className="bg-ink text-page">
        <div className={`${WRAP} py-20 lg:py-28`}>
          {/* "Structure" is set solid and "stuff" hollow, which is the argument itself */}
          <Reveal
            as="blockquote"
            kind="written"
            className="font-display text-[clamp(2.4rem,8.1vw,7.5rem)] leading-[0.98] font-black tracking-[-0.03em]"
          >
            <span className="text-accent">Structure</span> has no alternative;{" "}
            <span className="inline-block [filter:url(#ea-ink-outline)]">stuff may.</span>
          </Reveal>

          <div className={`${SPLIT} mt-12 lg:mt-20`}>
            <div>
              <Reveal as="h2" kind="written" id="essay-title" className={HEADING}>
                Can Absolute <span className="whitespace-nowrap">Non-Existence</span> Exist?
              </Reveal>
              <Reveal as="p" delay={0.1} className="text-on-ink mt-4 text-base">
                My philosophy paper, now in its third revision
              </Reveal>
            </div>
            <Reveal
              as="p"
              delay={0.15}
              className="max-w-[58ch] text-lg leading-relaxed text-pretty lg:col-span-2 lg:text-xl lg:leading-relaxed"
            >
              Leibniz asked why there is something rather than nothing. I argue that &ldquo;nothing&rdquo; hides two ideas.
              A world with no things in it is possible. A reality with no laws, no chance and no possibility is not even a
              coherent alternative.
            </Reveal>
          </div>

          <ol className="mt-14 grid gap-x-10 gap-y-10 md:grid-cols-3 lg:mt-20">
            {CLAIMS.map((claim, index) => (
              <Reveal as="li" key={claim.title} delay={index * 0.1} className="border-page/25 border-t pt-5">
                <h3 className="text-xl leading-snug font-medium">{claim.title}</h3>
                <p className="text-on-ink mt-3 max-w-[44ch] text-base leading-relaxed">{claim.text}</p>
              </Reveal>
            ))}
          </ol>

          <Reveal as="p" className="mt-14 max-w-[58ch] text-lg leading-relaxed lg:mt-20">
            My other essay is about Mutualistic Cosmology, a philosophy of my own.
          </Reveal>
        </div>
      </article>

      <div className={`${WRAP} ${SPLIT} py-20 lg:py-28`}>
        <Reveal as="h2" kind="written" className={HEADING}>
          Outside class
        </Reveal>
        <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-2">
          {BEYOND.map((item, index) => (
            <Reveal as="li" key={item.name} delay={0.1 + index * 0.1}>
              <h3 className="text-xl leading-snug font-medium">
                {item.name} <span className="text-muted-foreground font-normal">{item.year}</span>
              </h3>
              <p className="mt-3 max-w-[44ch] text-base leading-relaxed">{item.text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
