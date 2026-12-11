/**
 * The scene of the "orbit cards hero" template without its website: a person inside a turning 3D ring of cards,
 * two floating cards joined to the ring by lines, and a turning badge. Give it a height with className; the top tenth
 * stays clear for a menu.
 */

import { useEffect, useLayoutEffect, useRef } from "react";
import type { ComponentType, CSSProperties } from "react";
import avatar1 from "@/assets/journey/avatar-1.jpg";
import avatar2 from "@/assets/journey/avatar-2.jpg";
import avatar3 from "@/assets/journey/avatar-3.jpg";
import personSrc from "@/assets/journey/portrait-bw.webp";
import tileH from "@/assets/journey/tile-h.webp";
import tileM from "@/assets/journey/tile-m.webp";
import tileN from "@/assets/journey/tile-n.webp";
// RV7 putting on the university jacket at the welcome ceremony, cropped 2:1 to fit its card, kept in colour
import tileAlmamater from "@/assets/journey/tile-almamater.webp";
// Logo of Universitas Negeri Padang, RV7's university
import unpLogo from "@/assets/journey/logo-unp.webp";
import { AnthropicLogo, CLAUDE_ORANGE, ClaudeCodeMascot, ClaudeLogo } from "./claude-logos";
import "./orbit-scene.css";

type Face =
  | { kind: "card"; icon: string; title: string; text: string; photo?: string }
  | { kind: "tile"; src: string; position?: string }
  | { kind: "logo"; Logo: ComponentType; color: string; background: string }
  | { kind: "glass" };

/** Where a card sits on the ring: angle and width in degrees, height offset and height in px */
type Panel = { angle: number; arc: number; y: number; height: number; face: Face };

function UnpLogo() {
  return <img src={unpLogo} width={320} height={320} alt="" />;
}

const PANELS: Panel[] = [
  { angle: -18.1, arc: 33.5, y: -34.3, height: 84.2, face: { kind: "card", icon: "#e2fc94,#acdf40", title: "Focus", text: "Deep work, bigger results.", photo: tileH } },
  { angle: -4.9, arc: 29.2, y: 102, height: 74.5, face: { kind: "card", icon: "#d2c3ff,#9c84f4", title: "Ideas", text: "Capture everything." } },
  { angle: 47.3, arc: 38.9, y: 43.6, height: 74.1, face: { kind: "card", icon: "#ffc996,#ff964a", title: "Plan", text: "Turn ideas into action." } },
  { angle: -41.5, arc: 29.6, y: 86.4, height: 89.7, face: { kind: "tile", src: tileAlmamater, position: "50% 50%" } },
  { angle: 44.3, arc: 29, y: 157.6, height: 75.6, face: { kind: "tile", src: tileN, position: "70% 100%" } },
  { angle: -103.8, arc: 24, y: -30, height: 92, face: { kind: "card", icon: "#b9d4ff,#5e8ff0", title: "Notes", text: "Jot it down." } },
  { angle: 80, arc: 20, y: 58, height: 86, face: { kind: "logo", Logo: UnpLogo, color: "#1d3f9a", background: "#fffdf7" } },
  { angle: 112.6, arc: 20.8, y: -22, height: 90, face: { kind: "logo", Logo: AnthropicLogo, color: "#faf9f5", background: "#141413" } },
  { angle: -105.2, arc: 21, y: 90.9, height: 73, face: { kind: "tile", src: tileH } },
  { angle: -127.3, arc: 16, y: 72.5, height: 78, face: { kind: "logo", Logo: ClaudeLogo, color: "#faf9f5", background: CLAUDE_ORANGE } },
  { angle: 115.5, arc: 25, y: 120, height: 70, face: { kind: "card", icon: "#ffc0d2,#ef6f98", title: "Goals", text: "Track progress." } },
  { angle: 150, arc: 22, y: -30, height: 92, face: { kind: "card", icon: "#a8f0de,#38c4a2", title: "Calm", text: "Breathe, reset." } },
  { angle: 178, arc: 26, y: 70, height: 84, face: { kind: "tile", src: tileM } },
  { angle: -150, arc: 22, y: -25, height: 100, face: { kind: "logo", Logo: ClaudeCodeMascot, color: CLAUDE_ORANGE, background: "#262624" } },
  { angle: -175, arc: 18, y: 150, height: 50, face: { kind: "glass" } },
];

const RADIUS = 339;
const RAD = Math.PI / 180;
// A card is cut into flat strips at most this many degrees wide, so it bends around the ring
const MAX_STRIP = 3.4;

const STAR = "M0-15C1-4 3-1.6 13 0C3 1.6 1 4 0 15C-1 4-3 1.6-13 0C-3-1.6-1-4 0-15Z";

function faceStyle(face: Face): CSSProperties {
  if (face.kind === "tile") return { backgroundImage: `url(${face.src})`, backgroundPosition: face.position ?? "50% 40%" };
  if (face.kind === "logo") return { background: face.background, color: face.color };
  if (face.kind === "card" && face.photo) {
    return { background: `linear-gradient(90deg,rgba(251,251,250,.96) 38%,rgba(251,251,250,.3)),url(${face.photo}) center/cover` };
  }
  return {};
}

function PanelStrips({ angle, arc, y, height, face }: Panel) {
  const count = Math.ceil(arc / MAX_STRIP);
  const step = arc / count;
  const width = RADIUS * arc * RAD;
  const slice = width / count;
  // Wider than its slice, so no gap shows between strips, even on the dark cards
  const chord = 2 * RADIUS * Math.sin((step * RAD) / 2) + 3;
  const depth = RADIUS * Math.cos((step * RAD) / 2);
  const className = face.kind === "card" ? "os-glass" : `os-${face.kind}`;

  return Array.from({ length: count }, (_, i) => (
    <div
      key={i}
      className="os-strip"
      style={{
        width: chord,
        height,
        left: -chord / 2,
        top: y - height / 2,
        transform: `rotateY(${angle - arc / 2 + step * (i + 0.5)}deg) translateZ(${depth}px)`,
      }}
    >
      <div className={className} style={{ width, height, left: -i * slice - (chord - slice) / 2, ...faceStyle(face) }}>
        {face.kind === "logo" && (
          <div className="os-content os-logo">
            <face.Logo />
          </div>
        )}
        {face.kind === "card" && (
          <div className="os-content">
            <i style={{ background: `linear-gradient(150deg,${face.icon})` }}>
              <svg viewBox="0 0 12 12">
                <path
                  d="M6 1.3C3.2 1.3 1.2 3.1 1.2 5.4c0 1.2.6 2.3 1.6 3l-.4 2 2.1-1.1c.5.1 1 .2 1.5.2 2.8 0 4.8-1.8 4.8-4.1S8.8 1.3 6 1.3z"
                  fill="#fff"
                />
              </svg>
            </i>
            <b>{face.title}</b>
            <small>{face.text}</small>
          </div>
        )}
      </div>
    </div>
  ));
}

export interface OrbitSceneProps {
  /** Seconds for one full turn of the ring */
  ringSeconds?: number;
  className?: string;
}

export function OrbitScene({ ringSeconds = 46, className = "" }: OrbitSceneProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);

  // Fit the stage to the scene; tall screens get their own arrangement
  useLayoutEffect(() => {
    const root = rootRef.current!;
    const fit = () => {
      const { clientWidth: width, clientHeight: height } = root;
      const tall = width / height < 1.15;
      const scale = tall ? Math.min(width / 800, height / 1560) : Math.min(width / 1440, height / 910);

      root.classList.toggle("os-tall", tall);
      root.style.setProperty("--os-s", String(scale));
    };
    const observer = new ResizeObserver(fit);

    fit();
    observer.observe(root);

    return () => observer.disconnect();
  }, []);

  // Turn the ring and blank the cards that face away
  useEffect(() => {
    const spin = spinRef.current!;
    const panels = [...spin.children];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const back: boolean[] = [];
    let frame = 0;
    let turned = 0;
    let last = 0;

    const place = () => {
      spin.style.transform = `rotateY(${turned.toFixed(2)}deg)`;
      PANELS.forEach((panel, i) => {
        const away = Math.cos((panel.angle + turned) * RAD) < 0.02;

        if (away !== back[i]) {
          back[i] = away;
          panels[i].classList.toggle("os-back", away);
        }
      });
    };

    const tick = (now: number) => {
      // Capped, so the ring does not jump after the tab was hidden
      if (last) turned = (turned + (Math.min(now - last, 100) / 1000) * (360 / ringSeconds)) % 360;
      last = now;
      place();
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (!reduced.matches) frame = requestAnimationFrame(tick);
    };

    place();
    start();
    reduced.addEventListener("change", start);

    return () => {
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", start);
    };
  }, [ringSeconds]);

  return (
    <div ref={rootRef} aria-hidden className={`os ${className}`}>
      {/* Behind everything: warm glows in the accent and UNP's gold and blue, a dot grid, orbit rings and the page's name */}
      <div className="os-bg">
        <i className="os-glow os-glow-a" />
        <i className="os-glow os-glow-b" />
        <i className="os-glow os-glow-c" />
        <div className="os-dots" />
        <div className="os-orbits">
          <span /><span /><span />
        </div>
        <p className="os-word">Journey</p>
        <div className="os-grain" />
      </div>

      <div className="os-stage">
        <svg className="os-lines" viewBox="0 0 1440 981">
          <path d="M219 446C219 490 250 515 345 520" />
          <path d="M1222 488C1220 540 1182 570 1090 582" />
          <path className="os-pulse" d="M219 446C219 490 250 515 345 520" />
          <path className="os-pulse" d="M1222 488C1220 540 1182 570 1090 582" />
        </svg>

        <div className="os-world">
          <div className="os-world-in">
            <img className="os-person" src={personSrc} width={718} height={784} alt="" />
            <div className="os-ring">
              <div className="os-tilt">
                <div className="os-path" />
                <div ref={spinRef} className="os-spin">
                  {PANELS.map((panel) => (
                    <div key={panel.angle} className="os-panel">
                      <PanelStrips {...panel} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="os-card os-card-l">
          <div className="os-float">
            <div className="os-mascot">
              <ClaudeCodeMascot />
            </div>
            <div className="os-wave">
              <b /><b /><b /><b /><b />
            </div>
            <p className="os-title">Turn thoughts<br />into progress.</p>
            <p className="os-text">Capture, organise and<br />do more.</p>
          </div>
        </div>

        <div className="os-card os-card-r">
          <div className="os-float">
            <div className="os-avatars">
              {[avatar1, avatar2, avatar3].map((src) => <img key={src} src={src} alt="" />)}
              <span>+</span>
            </div>
            <p className="os-title">Ideas, anytime,<br />anywhere.</p>
            <p className="os-text">Sync across all<br />your devices.</p>
          </div>
        </div>

        <div className="os-app os-app-claude">
          <ClaudeLogo />
        </div>
        <div className="os-app os-app-anthropic">
          <AnthropicLogo />
        </div>

        {/* RV7's university, as a seal with its name on a tag below */}
        <div className="os-unp">
          <div className="os-unp-seal">
            <img src={unpLogo} width={320} height={320} alt="" />
          </div>
          <span className="os-unp-tag">Universitas Negeri Padang</span>
        </div>

        <div className="os-badge">
          <svg className="os-badge-text" viewBox="0 0 90 90">
            <defs><path id="os-circle" d="M45 45m-36 0a36 36 0 1 1 72 0a36 36 0 1 1 -72 0" /></defs>
            <text><textPath href="#os-circle" textLength="222">A MORE FOCUSED YOU • EVERYDAY —</textPath></text>
          </svg>
          <svg className="os-star" viewBox="-15 -15 30 30"><path d={STAR} fill="#141414" /></svg>
        </div>
        <svg className="os-star os-corner-star" viewBox="-15 -15 30 30"><path d={STAR} fill="#141414" /></svg>
      </div>
    </div>
  );
}

export default OrbitScene;
