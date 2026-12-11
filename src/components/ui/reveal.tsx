/**
 * The hero's entrances, for the other pages: the same ease, the same moves, played once as each part scrolls
 * into view (parts already on screen play straight away). With reduced motion everything is simply there.
 *
 *   <MaskedTitle text="About me" />          letters rise one by one from behind a mask, like the hero's name
 *   <Reveal as="p" kind="written">           a line wiped in from the top as it settles, like the hero's headline
 *   <Reveal kind="rise" delay={0.1}>         a short rise and fade, like the hero's description
 *   <Reveal kind="rule" />                   a rule drawn left to right, like the hero's accent line
 *   <Reveal kind="panel">                    opened from the bottom while it settles, like the hero's portrait
 */

import { Fragment, useEffect, useRef, useState, type ElementType, type ReactNode } from "react";
import { motion, useInView, useReducedMotion, type Transition } from "motion/react";
import { cn } from "@/lib/utils";

// The hero's shared ease: one long, soft ease-out
export const EASE = [0.16, 1, 0.3, 1] as const;
// The hero's gap between one letter of the name and the next
const LETTER_STAGGER = 0.055;

const KINDS = {
  written: {
    // 1% stays open (still unseen at opacity 0): a part clipped away entirely never counts as in view
    hidden: { opacity: 0, transform: "translateY(0.45em)", clipPath: "inset(0% 0% 99% 0%)" },
    shown: { opacity: 1, transform: "translateY(0em)", clipPath: "inset(-20% -5% -35% -5%)" },
    duration: 0.95,
  },
  rise: {
    hidden: { opacity: 0, transform: "translateY(14px)" },
    shown: { opacity: 1, transform: "translateY(0px)" },
    duration: 0.9,
  },
  rule: {
    hidden: { transform: "scaleX(0)" },
    shown: { transform: "scaleX(1)" },
    duration: 0.9,
  },
  // Plays as soon as it mounts, so it is never waiting to be seen
  panel: {
    hidden: { clipPath: "inset(100% 0% 0% 0%)", transform: "scale(1.04)" },
    shown: { clipPath: "inset(0% 0% 0% 0%)", transform: "scale(1)" },
    duration: 1.3,
  },
} as const;

type RevealTag = "div" | "p" | "ul" | "ol" | "li" | "blockquote" | "h2" | "h3" | "span" | "dl" | "figure";

type RevealProps = {
  kind?: keyof typeof KINDS;
  /** Seconds after the part comes into view */
  delay?: number;
  /** The element to render, "div" by default */
  as?: RevealTag;
  className?: string;
  children?: ReactNode;
  id?: string;
};

const timing = (reduce: boolean | null, delay: number, duration: number): Transition =>
  reduce ? { duration: 0 } : { delay, duration, ease: EASE };

export function Reveal({ kind = "rise", delay = 0, as = "div", className, children, id }: RevealProps) {
  const reduce = useReducedMotion();
  const { hidden, shown, duration } = KINDS[kind];
  // Every tag shares the div's props for what is used here
  const Component = motion[as] as typeof motion.div;

  return (
    <Component
      id={id}
      className={cn(kind === "rule" && "origin-left", className)}
      initial={reduce ? false : hidden}
      // The panel opens a page, so it plays at once; the rest wait to be seen
      {...(kind === "panel"
        ? { animate: shown }
        : { whileInView: shown, viewport: { once: true, amount: kind === "written" ? ("some" as const) : 0.3 } })}
      transition={timing(reduce, delay, duration)}
    >
      {children}
    </Component>
  );
}

/**
 * Splitting a word into letters drops the font's kerning between them, so each pair is measured once the font
 * has loaded and given back as a margin (the hero does the same), and the settled title matches the unsplit one
 */
function measureKerning(element: HTMLElement, text: string) {
  const context = document.createElement("canvas").getContext("2d");
  if (!context) return [];
  const style = getComputedStyle(element);
  const shown = style.textTransform === "uppercase" ? text.toUpperCase() : text;
  context.font = `${style.fontWeight} 100px ${style.fontFamily}`;
  const width = (value: string) => context.measureText(value).width;
  return [...shown].map((letter, index) => {
    const next = shown[index + 1];
    return next ? (width(letter + next) - width(letter) - width(next)) / 100 : 0;
  });
}

type MaskedTitleProps = {
  text: string;
  /** Seconds before the first letter */
  delay?: number;
  as?: ElementType;
  className?: string;
  id?: string;
};

/** A display title whose letters rise into place one by one, read out whole by screen readers */
export function MaskedTitle({ text, delay = 0, as: Tag = "h1", className, id }: MaskedTitleProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [kerning, setKerning] = useState<number[]>([]);

  useEffect(() => {
    let active = true;
    document.fonts.ready.then(() => {
      if (active && ref.current) setKerning(measureKerning(ref.current, text));
    });
    return () => {
      active = false;
    };
  }, [text]);

  const words = text.split(" ");
  // Where each word starts in the text, so its letters find their kerning
  const starts = words.map((_, i) => words.slice(0, i).join(" ").length + (i > 0 ? 1 : 0));
  let order = 0;

  return (
    <Tag ref={ref} id={id} aria-label={text} className={className}>
      {words.map((word, wordIndex) => (
        <Fragment key={wordIndex}>
          {wordIndex > 0 && " "}
          <span aria-hidden="true" className="inline-block whitespace-nowrap">
            {[...word].map((letter, index) => {
              const step = order++;
              const kern = kerning[starts[wordIndex] + index];
              return (
                <span
                  key={index}
                  // Clipped at the baseline so the letter hides below it; open above and to the sides for the glyph
                  className="inline-block [clip-path:inset(-0.2em_-0.25em_0.015em_-0.25em)]"
                  style={kern ? { marginRight: `${kern}em` } : undefined}
                >
                  <motion.span
                    className="inline-block"
                    initial={reduce ? false : { transform: "translateY(105%)" }}
                    animate={inView ? { transform: "translateY(0%)" } : undefined}
                    transition={timing(reduce, delay + step * LETTER_STAGGER, 1.05)}
                  >
                    {letter}
                  </motion.span>
                </span>
              );
            })}
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}
