/**
 * Which projects RV7 updated on each day of December 2026, and how many of their files changed.
 *
 * Written by scripts/update-activity.mjs (npm run activity) on 17 December 2026; edit the script, not this file.
 * Read from each file's last-modified date, so a file changed on two days counts only on the later one.
 * Build output and dependencies are left out; the script lists which folders make up each project.
 */

export type ProjectUpdate = { project: string; files: number };

/** The last day with data; the days after it are still ahead */
export const ACTIVITY_UPDATED = 17;
export const DAYS_IN_MONTH = 31;

export const DECEMBER_ACTIVITY: Record<number, ProjectUpdate[]> = {
  4: [{ project: "Posyandu", files: 3 }],
  5: [{ project: "DormWise", files: 14 }],
  6: [
    { project: "DormWise", files: 16 },
    { project: "Traffic light", files: 4 },
  ],
  7: [
    { project: "Kosku", files: 128 },
    { project: "DormWise", files: 9 },
  ],
  8: [{ project: "DormWise", files: 1 }],
  9: [
    { project: "Smart Store", files: 11 },
    { project: "Kosku", files: 1 },
  ],
  10: [
    { project: "This portfolio", files: 19 },
    { project: "DormWise", files: 7 },
  ],
  11: [
    { project: "This portfolio", files: 15 },
    { project: "DormWise", files: 7 },
    { project: "Posyandu", files: 4 },
    { project: "Kosku", files: 1 },
  ],
  12: [
    { project: "DormWise", files: 6 },
    { project: "Posyandu", files: 3 },
    { project: "This portfolio", files: 3 },
  ],
  13: [
    { project: "Kosku", files: 44 },
    { project: "Posyandu", files: 5 },
    { project: "Smart Store", files: 2 },
    { project: "ParkPintar", files: 2 },
  ],
  14: [{ project: "Route", files: 2 }],
  15: [
    { project: "DormWise", files: 37 },
    { project: "ParkPintar", files: 7 },
  ],
  16: [
    { project: "ParkPintar", files: 6 },
    { project: "Route", files: 5 },
    { project: "DormWise", files: 3 },
    { project: "Handtracking", files: 3 },
    { project: "This portfolio", files: 1 },
  ],
  17: [
    { project: "Handtracking", files: 9 },
    { project: "This portfolio", files: 3 },
    { project: "Smart Store", files: 2 },
  ],
};
