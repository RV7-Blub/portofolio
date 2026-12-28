/**
 * The "About me" page. The content comes from RV7's own notes; it leaves out the real name,
 * student number and GitHub links on purpose.
 */

import { BackgroundPaths } from "@/components/ui/background-paths";
import { MaskedTitle, Reveal } from "@/components/ui/reveal";
// RV7 in a suit framing the viewer with his fingers, cut out from its black background and turned black and white
import portraitSuit from "@/assets/about-portrait-bw.png";

const PROJECTS = [
  { name: "Miselium", context: "Fundamentals", text: "A 3D survival game set after a fungal outbreak, made with Godot and Blender." },
  { name: "Cyberworld", context: "Fundamentals", text: "A pixel RPG where hacking tools are your skills, in plain JavaScript." },
  { name: "RV Mart 3D", context: "Fundamentals", text: "A minimarket in 3D, with five floor plans to switch between and cut open." },
  { name: "Dapur Senja", context: "Fundamentals", text: "A restaurant shop with cart, QRIS checkout, order tracking and an admin dashboard." },
  { name: "Route", context: "Fundamentals", text: "A 3D globe of live flights, ships and weather." },
  { name: "Handtracking", context: "Fundamentals", text: "Pinch the air in front of a webcam to draw shapes, up to a spinning tesseract." },
  { name: "Voxel Builder", context: "Fundamentals", text: "Build glowing 3D blocks with your bare hands, no 3D engine." },
  { name: "Second Brain HUD", context: "Fundamentals", text: "A sci-fi dashboard drawn on canvas, in one HTML file." },
  { name: "ParkPintar", context: "Fundamentals", text: "Parking gates and an admin dashboard for tickets, payments and spaces." },
  { name: "DormWise", context: "Fundamentals", text: "A student's monthly money manager, in C and on the web." },
  { name: "Smart Store", context: "Fundamentals", text: "A shop checkout that updates stock, revenue and profit with every sale." },
  { name: "Kas Organisasi", context: "Fundamentals · group", text: "A C app for an organisation's dues and cash book." },
  { name: "SMAN 13 Merangin", context: "Fundamentals", text: "A high school website that puts students' achievements first." },
  { name: "Four-way traffic light", context: "Digital Systems · group", text: "A junction controller from logic gates, simulated in Multisim." },
  { name: "Content and loading time", context: "Statistics", text: "Regression, ANOVA and a t-test: more content, slower pages (R² 0.99)." },
  { name: "Kosku", context: "Personal", text: "Runs a friend's boarding house: rooms, rent and receipts." },
  { name: "Posyandu Portal", context: "Fundamentals · in progress", text: "Toddler records and growth charts against WHO standards." },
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
            {/* Cards instead of a long list, so the whole set fits in a screen or two */}
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {PROJECTS.map((project, index) => (
                <Reveal
                  as="li"
                  key={project.name}
                  delay={0.1 + (index % 6) * 0.05}
                  className="group border-border bg-page/70 hover:border-accent rounded-2xl border p-4 backdrop-blur-[2px] transition-[border-color,box-shadow] duration-200 hover:shadow-[0_10px_30px_-12px_rgb(31_91_255/0.45)]"
                >
                  <p className="text-accent font-mono text-[11px] tracking-[0.14em] uppercase">{project.context}</p>
                  <h3 className="mt-2 text-lg leading-snug font-medium">{project.name}</h3>
                  <p className="text-muted-foreground mt-1 text-[15px] leading-relaxed">{project.text}</p>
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
            <span className="text-accent-bright [text-shadow:0_0_0.4em_rgb(91_140_255/0.45)]">Structure</span> has no alternative;{" "}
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
