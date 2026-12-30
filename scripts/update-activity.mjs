/**
 * Rewrites src/data/december-activity.ts from the files on disk: for each day of December 2026, which
 * projects had files changed that day, and how many.
 *
 *   npm run activity
 *
 * It walks the project folders listed in PROJECTS (inside the "code claude" folder, one level above this
 * site), skips build output and dependencies, and groups every file by the day it was last changed.
 * The disk keeps no history, so for projects with a repository (REPOS) the files in each day's commits are
 * added too. A file counts once per project per day, whichever source it came from.
 */

import { execFileSync } from "node:child_process";
import { opendir, stat, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const YEAR = 2026;
const MONTH = 12; // December
const DAYS_IN_MONTH = new Date(YEAR, MONTH, 0).getDate();

// The "code claude" folder, which holds every project
const ROOT = path.resolve(fileURLToPath(import.meta.url), "../../..");
const OUTPUT = path.resolve(fileURLToPath(import.meta.url), "../../src/data/december-activity.ts");

// Project name on the chart -> its folders or files, relative to ROOT. Projects left out on purpose
// (claude-website, hydra-lite, studi_kasus_15, dokumentasi, ...) are simply not listed.
const PROJECTS = {
  DormWise: ["proyek_dormwise", "dormwise ringkas", "data-tes-dormwise", "proyek-baru"],
  "Smart Store": ["smart-store"],
  Kosku: ["belanti-putri", "belanti-putri.zip"],
  "Traffic light": ["Project", "Laporan_Lampu_Lalu_Lintas_4_Arah.docx"],
  Posyandu: ["Posyandu Web Fix", "Posyandu Web Fix.zip", "Posyandu Web Fix (update 11 Des 2026).zip"],
  Route: ["route"],
  Handtracking: ["handtracking"],
  ParkPintar: ["smart-parking"],
  "Voxel Builder": ["voxel-builder"],
  // Only its own code: the folder also holds logs that change whenever the HUD runs
  "Second Brain HUD": ["second-brain-hud/index.html", "second-brain-hud/live.js", "second-brain-hud/peluncur.js", "second-brain-hud/raphael.html", "second-brain-hud/server.js"],
  "SMAN 13 Merangin": ["sman-13-merangin"],
  "Kas Organisasi": ["laporan-kas-organisasi", "TA_INF620046_KelompokE_KasOrganisasi (1).zip"],
  Statistics: ["Laporan_Statistik_Uji_T_Regresi_ANOVA.docx", "Laporan_Statistik_Uji_T_Regresi_ANOVA.pdf", "regresi1.xlsx", "regresi1_anova.xlsx", "screenshot_anova_excel.png"],
  "Dapur Senja": ["dapur-senja"],
  Cyberworld: ["cyberworld"],
  Miselium: ["Mycelium"],
  "RV Mart 3D": ["toko-retail-3d"],
  Hermes: ["hermes_def", "hermes_scan"],
  "Hologram Hand Tracking": ["hologram-hand-tracking"],
  "This portfolio": ["portofolio"],
};

// Project name -> its Git repository (or repositories), relative to ROOT. Projects without one count from file dates alone.
const REPOS = {
  DormWise: "proyek-baru",
  "Smart Store": "smart-store",
  Kosku: "belanti-putri",
  Posyandu: "Posyandu Web Fix/Posyandu Web Fix/posyandu_web",
  Route: "route",
  Handtracking: "handtracking",
  ParkPintar: "smart-parking",
  "Voxel Builder": "voxel-builder",
  "Second Brain HUD": "second-brain-hud",
  "Dapur Senja": "dapur-senja",
  Cyberworld: "cyberworld",
  Miselium: "Mycelium",
  Hermes: ["hermes_def", "hermes_scan"],
  "Hologram Hand Tracking": "hologram-hand-tracking",
  "This portfolio": "portofolio",
};

// Folders never walked: dependencies, build output, version control, editor state, backup copies
const SKIP_DIRS = new Set(["node_modules", "dist", "build", ".next", ".git", ".cache", ".turbo", ".vercel", ".claude", "coverage", "__pycache__", ".godot", "addons", "cadangan"]);
// Files that change on their own (.import and .uid are written by Godot) or would count the script itself
const SKIP_FILES = [/\.tsbuildinfo$/, /december-activity\.ts$/, /\.import$/, /\.uid$/];

/** Every file under a folder (or the path itself if it is a file), skipping SKIP_DIRS */
async function* walk(target) {
  let info;
  try {
    info = await stat(target);
  } catch {
    console.warn(`  (not found, skipped) ${path.relative(ROOT, target)}`);
    return;
  }
  if (info.isFile()) {
    yield { file: target, date: info.mtime };
    return;
  }
  for await (const entry of await opendir(target)) {
    const full = path.join(target, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) yield* walk(full);
    } else if (entry.isFile() && !SKIP_FILES.some((re) => re.test(entry.name))) {
      try {
        yield { file: full, date: (await stat(full)).mtime };
      } catch {
        // A file removed while walking: nothing to count
      }
    }
  }
}

/** Every commit of a repository with its day and files; the skip lists apply to the files here too */
function* committed(repo) {
  const log = execFileSync(
    "git",
    ["-c", "core.quotepath=off", "log", "--no-merges", "--name-only", "--format=%x00%aI"],
    { cwd: repo, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 },
  );
  for (const commit of log.split("\0").slice(1)) {
    const [when, ...names] = commit.split("\n").filter(Boolean);
    const files = names.filter((name) => {
      const parts = name.split("/");
      return !parts.slice(0, -1).some((dir) => SKIP_DIRS.has(dir)) && !SKIP_FILES.some((re) => re.test(name));
    });
    yield { date: new Date(when), files: files.map((name) => path.join(repo, name)) };
  }
}

const started = Date.now();
/** day -> project -> the files changed */
const byDay = new Map();
// Local time, so a file saved at 23:30 counts on that day
const thisMonth = (date) => date.getFullYear() === YEAR && date.getMonth() + 1 === MONTH;
// Totals for the month; a file changed or committed many times counts once
const totals = { filesWorkedOn: 0, filesCommitted: 0, commits: 0 };

for (const [project, targets] of Object.entries(PROJECTS)) {
  const changed = new Set();
  const inCommits = new Set();
  let commits = 0;
  const count = ({ file, date }) => {
    if (!thisMonth(date)) return;
    const day = date.getDate();
    if (!byDay.has(day)) byDay.set(day, new Map());
    const projects = byDay.get(day);
    if (!projects.has(project)) projects.set(project, new Set());
    projects.get(project).add(file);
    changed.add(file);
  };
  for (const target of targets) {
    for await (const entry of walk(path.join(ROOT, target))) count(entry);
  }
  for (const repo of [REPOS[project] ?? []].flat()) {
    for (const { date, files } of committed(path.join(ROOT, repo))) {
      if (!thisMonth(date)) continue;
      commits += 1;
      for (const file of files) {
        inCommits.add(file);
        count({ file, date });
      }
    }
  }
  totals.filesWorkedOn += changed.size;
  totals.filesCommitted += inCommits.size;
  totals.commits += commits;
  console.log(`${project}: ${changed.size} files changed, ${inCommits.size} committed in ${commits} commits`);
}

// The last day with data: today while the month runs, the month's last day once it is over
const now = new Date();
const inMonth = now.getFullYear() === YEAR && now.getMonth() + 1 === MONTH;
const afterMonth = now > new Date(YEAR, MONTH, 0, 23, 59, 59);
const updated = inMonth ? now.getDate() : afterMonth ? DAYS_IN_MONTH : 0;
const monthName = new Date(YEAR, MONTH - 1, 1).toLocaleDateString("en-GB", { month: "long" });

const days = [...byDay.keys()].sort((a, b) => a - b);
const entries = days.map((day) => {
  // Most files first, so the tooltip leads with the day's main project
  const updates = [...byDay.get(day)].map(([project, files]) => [project, files.size]).sort((a, b) => b[1] - a[1]);
  const items = updates.map(([project, files]) => `{ project: ${JSON.stringify(project)}, files: ${files} }`);
  return items.length === 1
    ? `  ${day}: [${items[0]}],`
    : `  ${day}: [\n${items.map((item) => `    ${item},`).join("\n")}\n  ],`;
});

const source = `/**
 * Which projects RV7 updated on each day of ${monthName} ${YEAR}, and how many of their files changed.
 *
 * Written by scripts/update-activity.mjs (npm run activity) on ${now.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}; edit the script, not this file.
 * Read from each file's last-modified date and from each project's Git commits.
 * Build output and dependencies are left out; the script lists which folders make up each project.
 */

export type ProjectUpdate = { project: string; files: number };

/** The last day with data; the days after it are still ahead */
export const ACTIVITY_UPDATED = ${updated};
export const DAYS_IN_MONTH = ${DAYS_IN_MONTH};

/** Totals for the month; a file changed or committed many times counts once, and merges are left out */
export const MONTH_TOTALS = ${JSON.stringify(totals).replace(/[{,:]/g, "$& ").replace("}", " }").replaceAll('"', "")};

export const DECEMBER_ACTIVITY: Record<number, ProjectUpdate[]> = {
${entries.join("\n")}
};
`;

await writeFile(OUTPUT, source, "utf8");
console.log(`\nWrote ${path.relative(ROOT, OUTPUT)}: ${days.length} active days up to ${updated} ${monthName}, in ${((Date.now() - started) / 1000).toFixed(1)}s`);
