// Display text built from Firestore values: dates and the labels for stored keys.

import type { Employment, Image, PartialDate, ProjectLinkType } from "@/content/types";

const monthYear = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });

/** "Nov 2025", or "2023" for a date stored as a whole year. */
export function formatDate(date: PartialDate): string {
  return date.month === undefined ? String(date.year) : monthYear.format(Date.UTC(date.year, date.month - 1, 1));
}

/** The machine-readable form for <time dateTime>. */
export function isoDate(date: PartialDate): string {
  return date.month === undefined ? String(date.year) : `${date.year}-${String(date.month).padStart(2, "0")}`;
}

export const EMPLOYMENT_LABELS: Record<Employment, string> = {
  "full-time": "Full-time",
  contract: "Contract",
  internship: "Internship",
  "self-employed": "Self-employed",
};

/** Each button names its action (DESIGN.md section 2). */
export const PROJECT_LINK_LABELS: Record<ProjectLinkType, string> = {
  "app-store": "View on the App Store",
  "play-store": "Get it on Google Play",
  github: "View the code on GitHub",
  website: "Visit the website",
  demo: "Try the demo",
  dashboard: "Open the dashboard",
  video: "Watch the video",
};

/** A single phone screen is taller than wide. Images without dimensions are treated as phone screens. */
export function isPhoneScreen(image: Image): boolean {
  return !image.width || !image.height || image.height > image.width;
}
