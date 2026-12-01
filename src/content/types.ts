// Clean domain types the UI uses. mappers.ts builds them from the raw documents in raw.ts.
// A field is optional only where the content can really be missing.

import type { Employment, ProfileLinkType, ProjectLinkType } from "./raw";

export type { Employment, ProfileLinkType, ProjectLinkType };

/** A month, or a whole year for education dates stored as "YYYY". */
export interface PartialDate {
  year: number;
  /** 1 to 12. Missing for a whole year. */
  month?: number;
}

export interface Image {
  url: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface Profile {
  /** The page's only h1. */
  name: string;
  /** With `{iosYears}` already replaced. Missing if it needed the years and `iosSince` was invalid. */
  pitch?: string;
  /** Whole years since `iosSince`, floored. Shown as "N+". */
  iosYears?: number;
  location?: string;
  interests?: string;
  contactInvite?: string;
  summary?: string;
  nationality?: string;
  /** Published links in display order. */
  links: ProfileLink[];
  coverPhoto?: Image;
}

export interface ProfileLink {
  type: ProfileLinkType;
  url: string;
}

export interface WorkHistory {
  /** Newest first, by each job's latest role start. */
  jobs: Job[];
  /** The one role that counts as current, for the Intro "Now" line and the Experience accent. */
  current?: CurrentRole;
}

export interface Job {
  id: string;
  company: string;
  location?: string;
  /** Newest first. Never empty. */
  roles: Role[];
}

export interface Role {
  title: string;
  team?: string;
  employment?: Employment;
  start: PartialDate;
  /** Missing while the role is ongoing. */
  end?: PartialDate;
  /** True for exactly one role across all jobs, or none. */
  current: boolean;
}

export interface CurrentRole {
  jobId: string;
  company: string;
  role: Role;
}

export interface ProjectsContent {
  /** At most 3, lead first. */
  featured: Project[];
  /** Every other project, newest first. */
  grid: Project[];
  /** Published categories in display order. */
  categories: ProjectCategory[];
}

export interface ProjectCategory {
  id: string;
  label: string;
  /** For filter chips and the empty-filter message. */
  shortLabel: string;
}

export interface Project {
  id: string;
  title: string;
  category: ProjectCategory;
  date: PartialDate;
  jobId?: string;
  role?: string;
  stack: string[];
  summary?: string;
  /** One paragraph per item. */
  description: string[];
  features: string[];
  responsibilities: string[];
  /** The first image is the thumbnail. */
  images: Image[];
  links: ProjectLink[];
}

export interface ProjectLink {
  type: ProjectLinkType;
  url: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  skills: Skill[];
}

export interface Skill {
  name: string;
  logo?: string;
}

export interface Education {
  id: string;
  institution: string;
  program?: string;
  degree?: string;
  grade?: string;
  start?: PartialDate;
  end: PartialDate;
  highlights: string[];
  logo?: string;
}

export interface CertificationGroup {
  issuer: string;
  logo?: string;
  /** Newest first. */
  certifications: Certification[];
}

export interface Certification {
  id: string;
  title: string;
  issued: PartialDate;
  credentialUrl?: string;
}
