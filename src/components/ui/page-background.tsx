/**
 * The background of a page, one kind per page: soft light on Home, flowing lines on About me, graph-paper dots
 * on Stats. (Journey's scene paints its own.) It is the lowest layer of the page and stays in view while the
 * page scrolls. Nothing in it looks like content: no boxes, no labels.
 *
 * Its parent must be positioned and isolated, as the page shell and the hero are.
 */

import type { ReactNode } from "react";
import { BackgroundPaths } from "@/components/ui/background-paths";

const PATTERNS = {
  light: (
    <>
      <div className="page-light absolute -top-[30%] -left-[15%] h-[95%] w-[65%] bg-[radial-gradient(closest-side,rgb(31_91_255/0.13),transparent)]" />
      <div className="page-light page-light-b absolute -right-[20%] -bottom-[30%] h-[105%] w-[75%] bg-[radial-gradient(closest-side,rgb(91_140_255/0.17),transparent)]" />
    </>
  ),
  lines: <BackgroundPaths className="opacity-70" />,
  dots: (
    <div className="absolute inset-0 bg-[radial-gradient(circle,rgb(11_26_51/0.2)_1px,transparent_1.4px)] [background-size:26px_26px] [mask-image:radial-gradient(ellipse_70%_75%_at_50%_50%,rgb(0_0_0/0.2),#000)]" />
  ),
} satisfies Record<string, ReactNode>;

export function PageBackground({ kind, children }: { kind: keyof typeof PATTERNS; children?: ReactNode }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="sticky top-0 h-svh overflow-hidden">
        {PATTERNS[kind]}
        {children}
      </div>
    </div>
  );
}
