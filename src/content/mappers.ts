// Every rule that turns stored documents into what the page shows (docs/CONTENT-MODEL.md section 4).
// Mappers are pure: they never mutate their input, and the same input always gives the same output.
// Firestore doesn't enforce the shapes in raw.ts, so every field is checked before it is used,
// and anything dropped or replaced is logged with the doc it came from.

import {
  EMPLOYMENT_TYPES,
  PROFILE_LINK_TYPES,
  PROJECT_LINK_TYPES,
  type RawCertification,
  type RawEducation,
  type RawImage,
  type RawJob,
  type RawProfile,
  type RawProfileLink,
  type RawProject,
  type RawProjectCategory,
  type RawProjectLink,
  type RawRole,
  type RawSkill,
  type RawSkillGroup,
  type WithId,
} from "./raw";
import type {
  Certification,
  CertificationGroup,
  CurrentRole,
  Education,
  Image,
  Job,
  PartialDate,
  Profile,
  ProfileLink,
  Project,
  ProjectCategory,
  ProjectLink,
  ProjectsContent,
  Role,
  Skill,
  SkillGroup,
  WorkHistory,
} from "./types";

const IOS_YEARS_TOKEN = "{iosYears}";
const MAX_FEATURED = 3;

// ---------------------------------------------------------------------------
// Field helpers

/** A stored object whose fields haven't been checked yet. */
type Unchecked<T> = { readonly [K in keyof T]?: unknown };

function record<T>(value: unknown): Unchecked<T> | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Unchecked<T>)
    : undefined;
}

function list(value: unknown): readonly unknown[] {
  return Array.isArray(value) ? value : [];
}

function isDefined<T>(value: T | undefined): value is T {
  return value !== undefined;
}

function warn(where: string, message: string): void {
  console.warn(`[content] ${where}: ${message}`);
}

/** Logs why an entry was dropped, and returns undefined so callers can `return drop(...)`. */
function drop(where: string, reason: string): undefined {
  warn(where, `${reason} Dropped.`);
  return undefined;
}

function isPublished(doc: { published?: unknown }): boolean {
  return doc.published === true;
}

/** Rule 7: strings are trimmed, and an empty string counts as missing. */
function text(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
}

/** Rule 7: empty array items are dropped. */
function textList(value: unknown): string[] {
  return list(value).map(text).filter(isDefined);
}

function oneOf<T extends string>(allowed: readonly T[], value: unknown): T | undefined {
  return allowed.find((item) => item === value);
}

function positiveNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined;
}

/** Rule 8: only https: and mailto: URLs pass. */
function safeUrl(value: unknown, where: string): string | undefined {
  const url = text(value);
  if (url === undefined) return undefined;
  let protocol = "";
  try {
    protocol = new URL(url).protocol;
  } catch {
    // Not a URL at all, so it gets the warning below.
  }
  if (protocol === "https:" || protocol === "mailto:") return url;
  return drop(where, `link "${url}" isn't https: or mailto:.`);
}

/** Rule 9: an image without a URL is dropped, and a missing alt gets `fallbackAlt`. */
function mapImage(value: unknown, fallbackAlt: string, where: string): Image | undefined {
  const image = record<RawImage>(value);
  const url = text(image?.url);
  if (url === undefined) return drop(where, "an image has no URL.");
  let alt = text(image?.alt);
  if (alt === undefined) {
    alt = fallbackAlt;
    warn(where, `an image has no alt text. Using "${alt}".`);
  }
  return { url, alt, width: positiveNumber(image?.width), height: positiveNumber(image?.height) };
}

/** Rule 9 for project screenshots: the fallback alt is "<project title> screenshot <n>". */
function mapScreenshots(value: unknown, title: string, where: string): Image[] {
  const images: Image[] = [];
  for (const item of list(value)) {
    const image = mapImage(item, `${title} screenshot ${images.length + 1}`, where);
    if (image) images.push(image);
  }
  return images;
}

// ---------------------------------------------------------------------------
// Dates and ordering

const YEAR_MONTH = /^(\d{4})-(\d{2})$/;
const YEAR = /^(\d{4})$/;

/** "YYYY-MM", or also "YYYY" when `allowYear` is set. Anything else is undefined. */
function parseDate(value: unknown, allowYear = false): PartialDate | undefined {
  const raw = text(value);
  if (raw === undefined) return undefined;
  const yearMonth = YEAR_MONTH.exec(raw);
  if (yearMonth) {
    const month = Number(yearMonth[2]);
    return month >= 1 && month <= 12 ? { year: Number(yearMonth[1]), month } : undefined;
  }
  const year = allowYear ? YEAR.exec(raw) : null;
  return year ? { year: Number(year[1]) } : undefined;
}

function newestFirst(a: PartialDate, b: PartialDate): number {
  return b.year * 12 + (b.month ?? 0) - (a.year * 12 + (a.month ?? 0));
}

interface Ordered<T> {
  order: number;
  value: T;
}

function order(value: unknown, where: string): number {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  warn(where, `order "${String(value)}" isn't a number. Sorted last.`);
  return Number.MAX_SAFE_INTEGER;
}

/** Rule 2: ascending `order`, including 0. Ties keep their order, since Array.prototype.sort is stable. */
function byOrder<T>(entries: readonly (Ordered<T> | undefined)[]): T[] {
  return entries
    .filter(isDefined)
    .sort((a, b) => a.order - b.order)
    .map((entry) => entry.value);
}

/** Rule 4: whole years from `since` to `now`, floored. Undefined if `since` is in the future. */
function wholeYearsSince(since: PartialDate, now: Date): number | undefined {
  if (since.month === undefined) return undefined;
  const months = (now.getFullYear() - since.year) * 12 + (now.getMonth() + 1 - since.month);
  return months < 0 ? undefined : Math.floor(months / 12);
}

// ---------------------------------------------------------------------------
// profile/main

/**
 * Throws if the doc has no name, since the intro can't render without its h1.
 * `now` is passed in so the derived years stay testable.
 */
export function mapProfile(raw: RawProfile, now: Date): Profile {
  const where = "profile/main";
  const doc: Unchecked<RawProfile> = raw;

  const name = text(doc.name);
  if (name === undefined) throw new Error(`${where} has no name.`);

  const since = parseDate(doc.iosSince);
  const iosYears = since && wholeYearsSince(since, now);
  if (iosYears === undefined) {
    console.error(
      `[content] ${where}: iosSince "${String(doc.iosSince)}" is missing, not "YYYY-MM", or in the future. Text that uses ${IOS_YEARS_TOKEN} is hidden.`,
    );
  }

  // Rule 4: no number is better than a wrong one, so text that needs the years and can't get them is dropped.
  const withYears = (value: unknown): string | undefined => {
    const content = text(value);
    if (content === undefined || !content.includes(IOS_YEARS_TOKEN)) return content;
    return iosYears === undefined ? undefined : content.split(IOS_YEARS_TOKEN).join(`${iosYears}+`);
  };

  const links: ProfileLink[] = [];
  list(doc.links).forEach((item, index) => {
    const link = record<RawProfileLink>(item);
    if (!link || !isPublished(link)) return;
    const type = oneOf(PROFILE_LINK_TYPES, link.type);
    if (type === undefined) {
      drop(where, `link ${index + 1} has unknown type "${String(link.type)}".`);
      return;
    }
    const url = safeUrl(link.url, where);
    if (url !== undefined) links.push({ type, url });
  });

  return {
    name,
    pitch: withYears(doc.pitch),
    iosYears,
    location: withYears(doc.location),
    interests: withYears(doc.interests),
    contactInvite: withYears(doc.contactInvite),
    summary: withYears(doc.summary),
    nationality: withYears(doc.nationality),
    links,
    coverPhoto: doc.coverPhoto === undefined ? undefined : mapImage(doc.coverPhoto, name, `${where} coverPhoto`),
  };
}

// ---------------------------------------------------------------------------
// jobs

function mapRole(value: unknown, index: number, where: string): Omit<Role, "current"> | undefined {
  const role = record<RawRole>(value);
  const title = text(role?.title);
  const label = `role ${index + 1}${title ? ` "${title}"` : ""}`;
  if (title === undefined) return drop(where, `${label} has no title.`);

  const start = parseDate(role?.start);
  if (start === undefined) return drop(where, `${label} start "${String(role?.start)}" isn't "YYYY-MM".`);

  // Rule 7 makes an empty end count as missing, so it reads as a current role.
  const endText = text(role?.end);
  const end = parseDate(endText);
  if (endText !== undefined && end === undefined) {
    return drop(where, `${label} end "${endText}" isn't "YYYY-MM". Leave it out for a current role.`);
  }

  const employment = oneOf(EMPLOYMENT_TYPES, role?.employment);
  if (employment === undefined) {
    warn(where, `${label} employment "${String(role?.employment)}" isn't one of ${EMPLOYMENT_TYPES.join(", ")}.`);
  }

  return { title, team: text(role?.team), employment, start, end };
}

function mapJob(raw: WithId<RawJob>) {
  const where = `jobs/${raw.id}`;
  const doc: Unchecked<RawJob> = raw;
  const company = text(doc.company);
  if (company === undefined) return drop(where, "no company.");

  const roles = list(doc.roles)
    .map((role, index) => mapRole(role, index, where))
    .filter(isDefined)
    .sort((a, b) => newestFirst(a.start, b.start));
  if (roles.length === 0) return drop(where, "no valid roles.");

  return { id: raw.id, company, location: text(doc.location), roles };
}

/**
 * Rule 2: jobs newest first by their latest role start, and roles newest first.
 * Rule 3: the role with no `end` is current. If several have none, the newest wins.
 */
export function mapWorkHistory(raw: readonly WithId<RawJob>[]): WorkHistory {
  const drafts = raw.filter(isPublished).map(mapJob).filter(isDefined);

  const openRoles = drafts
    .flatMap((job) => job.roles.filter((role) => role.end === undefined).map((role) => ({ job, role })))
    .sort((a, b) => newestFirst(a.role.start, b.role.start));
  if (openRoles.length > 1) {
    const names = openRoles.map(({ job, role }) => `"${role.title}" at ${job.company}`).join(", ");
    warn("jobs", `${openRoles.length} roles have no end: ${names}. Only the newest counts as current.`);
  }
  const currentDraft = openRoles[0]?.role;

  const jobs: Job[] = drafts
    .map((job) => ({ ...job, roles: job.roles.map((role) => ({ ...role, current: role === currentDraft })) }))
    .sort((a, b) => newestFirst(a.roles[0].start, b.roles[0].start));

  const current: CurrentRole | undefined = jobs
    .flatMap((job) => job.roles.map((role) => ({ jobId: job.id, company: job.company, role })))
    .find(({ role }) => role.current);

  return { jobs, current };
}

// ---------------------------------------------------------------------------
// projects and projectCategories

function mapCategory(raw: WithId<RawProjectCategory>): Ordered<ProjectCategory> | undefined {
  const where = `projectCategories/${raw.id}`;
  const doc: Unchecked<RawProjectCategory> = raw;
  const label = text(doc.label);
  if (label === undefined) return drop(where, "no label.");
  return {
    order: order(doc.order, where),
    value: { id: raw.id, label, shortLabel: text(doc.shortLabel) ?? label },
  };
}

interface MappedProject {
  project: Project;
  featured?: number;
}

function mapProject(
  raw: WithId<RawProject>,
  categories: ReadonlyMap<string, ProjectCategory>,
  jobIds: ReadonlySet<string> | undefined,
): MappedProject | undefined {
  const where = `projects/${raw.id}`;
  const doc: Unchecked<RawProject> = raw;

  const title = text(doc.title);
  if (title === undefined) return drop(where, "no title.");

  // Rule 6: a project needs a published category.
  const categoryId = text(doc.category);
  const category = categoryId === undefined ? undefined : categories.get(categoryId);
  if (category === undefined) {
    return drop(where, `category "${String(doc.category)}" isn't a published category.`);
  }

  const date = parseDate(doc.date);
  if (date === undefined) return drop(where, `date "${String(doc.date)}" isn't "YYYY-MM".`);

  // Rule 6: a jobId that doesn't match a job is ignored. It stays unchecked when the jobs aren't known.
  let jobId = text(doc.jobId);
  if (jobId !== undefined && jobIds !== undefined && !jobIds.has(jobId)) {
    warn(where, `jobId "${jobId}" doesn't match a published job. Ignored.`);
    jobId = undefined;
  }

  const featured =
    typeof doc.featured === "number" && Number.isInteger(doc.featured) && doc.featured >= 1
      ? doc.featured
      : undefined;
  if (featured === undefined && doc.featured !== null && doc.featured !== undefined) {
    warn(where, `featured "${String(doc.featured)}" isn't a whole number of 1 or more. Not featured.`);
  }

  const links: ProjectLink[] = [];
  list(doc.links).forEach((item, index) => {
    const link = record<RawProjectLink>(item);
    const type = oneOf(PROJECT_LINK_TYPES, link?.type);
    if (type === undefined) {
      drop(where, `link ${index + 1} has unknown type "${String(link?.type)}".`);
      return;
    }
    const url = safeUrl(link?.url, where);
    if (url !== undefined) links.push({ type, url });
  });

  const project: Project = {
    id: raw.id,
    title,
    category,
    date,
    jobId,
    role: text(doc.role),
    stack: textList(doc.stack),
    summary: text(doc.summary),
    description: textList(doc.description),
    features: textList(doc.features),
    responsibilities: textList(doc.responsibilities),
    images: mapScreenshots(doc.images, title, where),
    links,
  };
  return { project, featured };
}

export interface ProjectsInput {
  projects: readonly WithId<RawProject>[];
  categories: readonly WithId<RawProjectCategory>[];
  /** Published job IDs, to check `jobId` references. Leave out when the jobs failed to load. */
  jobIds?: readonly string[];
}

/**
 * Rule 5: a project is featured when `featured` is a whole number of 1 or more and it has an image.
 * At most 3 show, lowest number first, and they stay out of the grid. The grid is newest first.
 */
export function mapProjects({ projects, categories, jobIds }: ProjectsInput): ProjectsContent {
  const orderedCategories = byOrder(categories.filter(isPublished).map(mapCategory));
  const categoryById = new Map(orderedCategories.map((category) => [category.id, category]));
  const knownJobs = jobIds === undefined ? undefined : new Set(jobIds);

  const mapped = projects
    .filter(isPublished)
    .map((project) => mapProject(project, categoryById, knownJobs))
    .filter(isDefined);

  const candidates = mapped.filter(({ project, featured }) => {
    if (featured === undefined) return false;
    if (project.images.length > 0) return true;
    warn(`projects/${project.id}`, "featured but has no images. Shown in the grid instead.");
    return false;
  });
  const featured = byOrder(candidates.map((entry) => ({ order: entry.featured ?? 0, value: entry }))).slice(
    0,
    MAX_FEATURED,
  );
  if (candidates.length > MAX_FEATURED) {
    const extra = candidates.filter((entry) => !featured.includes(entry)).map(({ project }) => project.id);
    warn("projects", `more than ${MAX_FEATURED} are featured. ${extra.join(", ")} shown in the grid instead.`);
  }

  const grid = mapped
    .filter((entry) => !featured.includes(entry))
    .map(({ project }) => project)
    .sort((a, b) => newestFirst(a.date, b.date));

  return { featured: featured.map(({ project }) => project), grid, categories: orderedCategories };
}

// ---------------------------------------------------------------------------
// skills

/** Rule 2: ascending `order`, ties keep their order. A group with no skills is left out. */
export function mapSkills(raw: readonly WithId<RawSkillGroup>[]): SkillGroup[] {
  return byOrder(
    raw.filter(isPublished).map((group): Ordered<SkillGroup> | undefined => {
      const where = `skills/${group.id}`;
      const doc: Unchecked<RawSkillGroup> = group;
      const title = text(doc.title);
      if (title === undefined) return drop(where, "no title.");

      const skills = list(doc.items)
        .map((item, index): Skill | undefined => {
          const skill = record<RawSkill>(item);
          const name = text(skill?.name);
          if (name === undefined) return drop(where, `item ${index + 1} has no name.`);
          return { name, logo: text(skill?.logo) };
        })
        .filter(isDefined);
      if (skills.length === 0) return drop(where, "no skills.");

      return { order: order(doc.order, where), value: { id: group.id, title, skills } };
    }),
  );
}

// ---------------------------------------------------------------------------
// education

/** Rule 2: newest `end` first. `start` and `end` may be "YYYY" or "YYYY-MM". */
export function mapEducation(raw: readonly WithId<RawEducation>[]): Education[] {
  return raw
    .filter(isPublished)
    .map((entry): Education | undefined => {
      const where = `education/${entry.id}`;
      const doc: Unchecked<RawEducation> = entry;
      const institution = text(doc.institution);
      if (institution === undefined) return drop(where, "no institution.");

      const end = parseDate(doc.end, true);
      if (end === undefined) return drop(where, `end "${String(doc.end)}" isn't "YYYY" or "YYYY-MM".`);

      const start = parseDate(doc.start, true);
      if (start === undefined && text(doc.start) !== undefined) {
        warn(where, `start "${String(doc.start)}" isn't "YYYY" or "YYYY-MM". Left out.`);
      }

      return {
        id: entry.id,
        institution,
        program: text(doc.program),
        degree: text(doc.degree),
        grade: text(doc.grade),
        start,
        end,
        highlights: textList(doc.highlights),
        logo: text(doc.logo),
      };
    })
    .filter(isDefined)
    .sort((a, b) => newestFirst(a.end, b.end));
}

// ---------------------------------------------------------------------------
// certifications

/**
 * Rule 2: newest `issued` first, then grouped by issuer.
 * Groups come in the order of their newest certificate.
 */
export function mapCertifications(raw: readonly WithId<RawCertification>[]): CertificationGroup[] {
  const certificates = raw
    .filter(isPublished)
    .map((entry) => {
      const where = `certifications/${entry.id}`;
      const doc: Unchecked<RawCertification> = entry;
      const title = text(doc.title);
      if (title === undefined) return drop(where, "no title.");
      const issuer = text(doc.issuer);
      if (issuer === undefined) return drop(where, "no issuer.");
      const issued = parseDate(doc.issued);
      if (issued === undefined) return drop(where, `issued "${String(doc.issued)}" isn't "YYYY-MM".`);

      const certification: Certification = {
        id: entry.id,
        title,
        issued,
        credentialUrl: safeUrl(doc.credentialUrl, where),
      };
      return { issuer, logo: text(doc.issuerLogo), certification };
    })
    .filter(isDefined)
    .sort((a, b) => newestFirst(a.certification.issued, b.certification.issued));

  const groups = new Map<string, CertificationGroup>();
  for (const { issuer, logo, certification } of certificates) {
    const group = groups.get(issuer);
    if (group) {
      group.certifications.push(certification);
      group.logo ??= logo;
    } else {
      groups.set(issuer, { issuer, logo, certifications: [certification] });
    }
  }
  return [...groups.values()];
}
