/**
 * Which projects RV7 updated on each day of December 2026, and how many of their files changed.
 *
 * Written by scripts/update-activity.mjs (npm run activity) on 30 December 2026; edit the script, not this file.
 * Read from each file's last-modified date and from each project's Git commits.
 * Build output and dependencies are left out; the script lists which folders make up each project.
 */

export type ProjectUpdate = { project: string; files: number };

/** The last day with data; the days after it are still ahead */
export const ACTIVITY_UPDATED = 30;
export const DAYS_IN_MONTH = 31;

/** Totals for the month; a file changed or committed many times counts once, and merges are left out */
export const MONTH_TOTALS = { filesWorkedOn: 3351, filesCommitted: 3035, commits: 255 };

export const DECEMBER_ACTIVITY: Record<number, ProjectUpdate[]> = {
  4: [{ project: "Posyandu", files: 3 }],
  5: [{ project: "DormWise", files: 14 }],
  6: [
    { project: "DormWise", files: 32 },
    { project: "Traffic light", files: 4 },
  ],
  7: [
    { project: "Kosku", files: 152 },
    { project: "DormWise", files: 22 },
  ],
  8: [{ project: "DormWise", files: 5 }],
  9: [
    { project: "Smart Store", files: 13 },
    { project: "DormWise", files: 1 },
    { project: "Kosku", files: 1 },
  ],
  10: [
    { project: "DormWise", files: 11 },
    { project: "This portfolio", files: 11 },
    { project: "Smart Store", files: 2 },
  ],
  11: [
    { project: "This portfolio", files: 39 },
    { project: "Posyandu", files: 14 },
    { project: "DormWise", files: 7 },
    { project: "Smart Store", files: 2 },
    { project: "Kosku", files: 1 },
  ],
  12: [
    { project: "This portfolio", files: 7 },
    { project: "DormWise", files: 6 },
    { project: "Posyandu", files: 3 },
    { project: "Smart Store", files: 2 },
    { project: "Second Brain HUD", files: 1 },
  ],
  13: [
    { project: "Kosku", files: 44 },
    { project: "ParkPintar", files: 13 },
    { project: "Posyandu", files: 5 },
    { project: "Smart Store", files: 3 },
  ],
  14: [{ project: "Route", files: 7 }],
  15: [
    { project: "DormWise", files: 37 },
    { project: "Kas Organisasi", files: 18 },
    { project: "ParkPintar", files: 10 },
  ],
  16: [
    { project: "SMAN 13 Merangin", files: 8 },
    { project: "ParkPintar", files: 6 },
    { project: "Route", files: 5 },
    { project: "Statistics", files: 5 },
    { project: "DormWise", files: 3 },
    { project: "Handtracking", files: 2 },
    { project: "This portfolio", files: 1 },
  ],
  17: [
    { project: "Handtracking", files: 12 },
    { project: "SMAN 13 Merangin", files: 8 },
    { project: "This portfolio", files: 3 },
    { project: "Smart Store", files: 2 },
    { project: "Second Brain HUD", files: 1 },
  ],
  18: [
    { project: "DormWise", files: 19 },
    { project: "Voxel Builder", files: 10 },
    { project: "Smart Store", files: 1 },
  ],
  19: [
    { project: "Dapur Senja", files: 32 },
    { project: "DormWise", files: 24 },
    { project: "This portfolio", files: 20 },
  ],
  20: [
    { project: "Second Brain HUD", files: 12 },
    { project: "Cyberworld", files: 6 },
  ],
  21: [{ project: "Cyberworld", files: 6 }],
  22: [
    { project: "DormWise", files: 17 },
    { project: "Dapur Senja", files: 7 },
    { project: "Route", files: 3 },
  ],
  23: [
    { project: "DormWise", files: 92 },
    { project: "Cyberworld", files: 22 },
    { project: "Route", files: 3 },
  ],
  24: [{ project: "Miselium", files: 888 }],
  25: [
    { project: "Miselium", files: 1443 },
    { project: "Second Brain HUD", files: 2 },
    { project: "RV Mart 3D", files: 1 },
  ],
  26: [
    { project: "Miselium", files: 720 },
    { project: "Smart Store", files: 2 },
    { project: "RV Mart 3D", files: 2 },
  ],
  27: [
    { project: "Miselium", files: 693 },
    { project: "Cyberworld", files: 10 },
  ],
  28: [
    { project: "Miselium", files: 250 },
    { project: "This portfolio", files: 16 },
    { project: "Hologram Hand Tracking", files: 12 },
    { project: "Handtracking", files: 11 },
    { project: "Cyberworld", files: 11 },
    { project: "DormWise", files: 7 },
  ],
  29: [
    { project: "Cyberworld", files: 13 },
    { project: "Miselium", files: 8 },
  ],
  30: [
    { project: "Miselium", files: 41 },
    { project: "Cyberworld", files: 19 },
    { project: "Hermes", files: 13 },
    { project: "This portfolio", files: 4 },
  ],
};
