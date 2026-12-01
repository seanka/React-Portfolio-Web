// Firestore documents exactly as stored (docs/CONTENT-MODEL.md section 2).
// Firestore doesn't enforce these shapes, so mappers.ts checks every field before using it.

/** "YYYY-MM" */
export type YearMonth = string;
/** "YYYY", allowed for education only */
export type Year = string;

export const PROFILE_LINK_TYPES = ["email", "linkedin", "github", "instagram", "whatsapp"] as const;
export type ProfileLinkType = (typeof PROFILE_LINK_TYPES)[number];

export const PROJECT_LINK_TYPES = [
  "app-store",
  "play-store",
  "github",
  "website",
  "demo",
  "dashboard",
  "video",
] as const;
export type ProjectLinkType = (typeof PROJECT_LINK_TYPES)[number];

export const EMPLOYMENT_TYPES = ["full-time", "contract", "internship", "self-employed"] as const;
export type Employment = (typeof EMPLOYMENT_TYPES)[number];

/** A stored document plus its Firestore doc ID (a slug such as `poke-peek`). */
export type WithId<T> = T & { id: string };

export interface RawImage {
  url: string;
  alt: string;
  width: number;
  height: number;
}

/** `profile/main`, the only doc in `profile`. It has no `published` flag. */
export interface RawProfile {
  name: string;
  /** `{iosYears}` is replaced with the years derived from `iosSince`. */
  pitch: string;
  iosSince: YearMonth;
  location: string;
  interests: string;
  contactInvite: string;
  /** Array order is display order. */
  links: RawProfileLink[];
  coverPhoto: RawImage;
  summary: string;
  nationality: string;
}

export interface RawProfileLink {
  type: ProfileLinkType;
  url: string;
  published: boolean;
}

/** `jobs/{slug}` */
export interface RawJob {
  company: string;
  location: string;
  roles: RawRole[];
  published: boolean;
}

export interface RawRole {
  title: string;
  team?: string;
  employment: Employment;
  start: YearMonth;
  /** Left out for the current role. */
  end?: YearMonth;
}

/** `projects/{slug}` */
export interface RawProject {
  title: string;
  /** A `projectCategories` doc ID. */
  category: string;
  date: YearMonth;
  /** 1 is the lead, 2 and 3 are "also shipped". */
  featured: number | null;
  /** A `jobs` doc ID. */
  jobId: string | null;
  role: string;
  stack: string[];
  summary: string;
  description: string[];
  features: string[];
  responsibilities: string[];
  /** The first image is the thumbnail. */
  images: RawImage[];
  links: RawProjectLink[];
  published: boolean;
}

export interface RawProjectLink {
  type: ProjectLinkType;
  url: string;
}

/** `projectCategories/{slug}` */
export interface RawProjectCategory {
  label: string;
  shortLabel: string;
  order: number;
  published: boolean;
}

/** `skills/{slug}` */
export interface RawSkillGroup {
  title: string;
  order: number;
  published: boolean;
  items: RawSkill[];
}

export interface RawSkill {
  name: string;
  /** Image URL. */
  logo: string;
}

/** `education/{slug}` */
export interface RawEducation {
  institution: string;
  program: string;
  degree?: string;
  grade: string;
  start: YearMonth | Year;
  end: YearMonth | Year;
  highlights: string[];
  /** Image URL. */
  logo: string;
  published: boolean;
}

/** `certifications/{slug}`, one doc per certificate. */
export interface RawCertification {
  title: string;
  issuer: string;
  /** Image URL. */
  issuerLogo: string;
  issued: YearMonth;
  credentialUrl: string;
  published: boolean;
}
