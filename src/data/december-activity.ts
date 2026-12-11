/**
 * Which projects RV7 updated on each day of December 2026, and how many of their files changed.
 *
 * Written by scripts/update-activity.mjs (npm run activity) on 11 December 2026; edit the script, not this file.
 * Read from each file's last-modified date, so a file changed on two days counts only on the later one.
 * Build output and dependencies are left out; the script lists which folders make up each project.
 */

export type ProjectUpdate = { project: string; files: number };

/** The last day with data; the days after it are still ahead */
export const ACTIVITY_UPDATED = 11;
export const DAYS_IN_MONTH = 31;

export const DECEMBER_ACTIVITY: Record<number, ProjectUpdate[]> = {
  5: [{ project: "DormWise", files: 14 }],
  6: [
    { project: "DormWise", files: 17 },
    { project: "Traffic light", files: 4 },
  ],
  7: [
    { project: "Kosku", files: 172 },
    { project: "DormWise", files: 9 },
  ],
  8: [{ project: "DormWise", files: 1 }],
  9: [
    { project: "Smart Store", files: 11 },
    { project: "Kosku", files: 1 },
  ],
  10: [
    { project: "This portfolio", files: 23 },
    { project: "DormWise", files: 7 },
  ],
  11: [
    { project: "This portfolio", files: 13 },
    { project: "DormWise", files: 7 },
    { project: "Smart Store", files: 2 },
  ],
};
