// One test per normalization rule in docs/CONTENT-MODEL.md section 4.
// Fixtures use made-up people and companies. Real content lives only in Firestore.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  mapCertifications,
  mapEducation,
  mapProfile,
  mapProjects,
  mapSkills,
  mapWorkHistory,
} from "./mappers";
import type {
  RawCertification,
  RawEducation,
  RawJob,
  RawProfile,
  RawProject,
  RawProjectCategory,
  RawSkillGroup,
  WithId,
} from "./raw";

/** 6 November 2026, local time. */
const NOW = new Date(2026, 10, 6);

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => undefined);
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

const warnings = () => vi.mocked(console.warn).mock.calls.map(([message]) => String(message));
const errors = () => vi.mocked(console.error).mock.calls.map(([message]) => String(message));

/** Builds a stored doc. Overrides can hold malformed values, as Firestore would allow. */
function doc<T>(id: string, base: T, overrides: Record<string, unknown> = {}): WithId<T> {
  return { ...base, ...overrides, id } as WithId<T>;
}

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === "object") {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

// ---------------------------------------------------------------------------
// Fixtures

function rawProfile(overrides: Record<string, unknown> = {}): RawProfile {
  return {
    name: "Ada Example",
    pitch: "I build iOS apps. {iosYears} years so far.",
    iosSince: "2021-03",
    location: "Bandung, Indonesia",
    interests: "Hiking and ramen.",
    contactInvite: "Open to iOS roles.",
    links: [
      { type: "email", url: "mailto:ada@example.com", published: true },
      { type: "linkedin", url: "https://www.linkedin.com/in/ada-example", published: true },
    ],
    coverPhoto: { url: "https://example.com/ada.webp", alt: "Ada at her desk", width: 800, height: 1000 },
    summary: "A summary.",
    nationality: "Indonesian",
    ...overrides,
  } as RawProfile;
}

const role = (title: string, start: string, end?: string, extra: Record<string, unknown> = {}) => ({
  title,
  employment: "full-time",
  start,
  ...(end === undefined ? {} : { end }),
  ...extra,
});

function rawJob(id: string, roles: unknown[], overrides: Record<string, unknown> = {}): WithId<RawJob> {
  return doc<RawJob>(id, { company: `${id} Ltd`, location: "Jakarta", roles: [], published: true }, {
    roles,
    ...overrides,
  });
}

function rawCategory(id: string, order: number, overrides: Record<string, unknown> = {}) {
  return doc<RawProjectCategory>(id, { label: `${id} label`, shortLabel: id, order, published: true }, overrides);
}

const image = (n: number) => ({ url: `https://example.com/${n}.png`, alt: `Screen ${n}`, width: 390, height: 844 });

function rawProject(id: string, overrides: Record<string, unknown> = {}): WithId<RawProject> {
  return doc<RawProject>(
    id,
    {
      title: `Project ${id}`,
      category: "mobile",
      date: "2024-01",
      featured: null,
      jobId: null,
      role: "iOS developer",
      stack: ["Swift"],
      summary: "An app.",
      description: ["What it is."],
      features: [],
      responsibilities: [],
      images: [image(1)],
      links: [],
      published: true,
    },
    overrides,
  );
}

const categories = [rawCategory("mobile", 0), rawCategory("web", 1)];

// ---------------------------------------------------------------------------
// Rule 1: published

describe("rule 1: published", () => {
  it("drops docs that aren't published in every collection", () => {
    const jobs = mapWorkHistory([
      rawJob("live", [role("Dev", "2020-01", "2021-01")]),
      rawJob("draft", [role("Dev", "2022-01")], { published: false }),
      rawJob("unflagged", [role("Dev", "2022-01")], { published: undefined }),
    ]);
    expect(jobs.jobs.map((job) => job.id)).toEqual(["live"]);

    const projects = mapProjects({
      projects: [rawProject("live"), rawProject("draft", { published: false })],
      categories,
    });
    expect(projects.grid.map((project) => project.id)).toEqual(["live"]);

    const skills = mapSkills([
      doc<RawSkillGroup>("a", { title: "A", order: 1, published: false, items: [{ name: "Swift", logo: "" }] }),
    ]);
    expect(skills).toEqual([]);
  });

  it("drops profile links with published: false", () => {
    const profile = mapProfile(
      rawProfile({
        links: [
          { type: "email", url: "mailto:ada@example.com", published: true },
          { type: "instagram", url: "https://instagram.com/ada", published: false },
        ],
      }),
      NOW,
    );
    expect(profile.links.map((link) => link.type)).toEqual(["email"]);
  });

  it("drops a project in an unpublished category", () => {
    const result = mapProjects({
      projects: [rawProject("iot-bin", { category: "iot" }), rawProject("app")],
      categories: [...categories, rawCategory("iot", 2, { published: false })],
    });
    expect(result.grid.map((project) => project.id)).toEqual(["app"]);
    expect(result.categories.map((category) => category.id)).toEqual(["mobile", "web"]);
    expect(warnings()).toContainEqual(expect.stringContaining('projects/iot-bin: category "iot"'));
  });
});

// ---------------------------------------------------------------------------
// Rule 2: order

describe("rule 2: order", () => {
  it("sorts jobs by their latest role start and roles newest first", () => {
    const { jobs } = mapWorkHistory([
      rawJob("old", [role("Intern", "2018-01", "2018-06")]),
      rawJob("new", [role("Junior", "2021-01", "2022-12"), role("Senior", "2023-01", "2024-01")]),
      rawJob("middle", [role("Dev", "2019-01", "2020-12")]),
    ]);
    expect(jobs.map((job) => job.id)).toEqual(["new", "middle", "old"]);
    expect(jobs[0].roles.map((r) => r.title)).toEqual(["Senior", "Junior"]);
  });

  it("sorts the grid newest date first", () => {
    const { grid } = mapProjects({
      projects: [
        rawProject("b", { date: "2023-05" }),
        rawProject("c", { date: "2024-11" }),
        rawProject("a", { date: "2021-02" }),
      ],
      categories,
    });
    expect(grid.map((project) => project.id)).toEqual(["c", "b", "a"]);
  });

  it("sorts categories and skills by ascending order, with order 0 first and ties kept", () => {
    const result = mapProjects({
      projects: [],
      categories: [rawCategory("third", 2), rawCategory("tie-a", 1), rawCategory("zero", 0), rawCategory("tie-b", 1)],
    });
    expect(result.categories.map((category) => category.id)).toEqual(["zero", "tie-a", "tie-b", "third"]);

    const skills = mapSkills(
      ["late", "zero", "tie-a", "tie-b"].map((id, index) =>
        doc<RawSkillGroup>(id, {
          title: id,
          order: [5, 0, 2, 2][index],
          published: true,
          items: [{ name: "Swift", logo: "https://example.com/swift.svg" }],
        }),
      ),
    );
    expect(skills.map((group) => group.id)).toEqual(["zero", "tie-a", "tie-b", "late"]);
  });

  it("sorts a category with a missing order last, with a warning", () => {
    const result = mapProjects({
      projects: [],
      categories: [rawCategory("unordered", 0, { order: undefined }), rawCategory("first", 3)],
    });
    expect(result.categories.map((category) => category.id)).toEqual(["first", "unordered"]);
    expect(warnings()).toContainEqual(expect.stringContaining("projectCategories/unordered: order"));
  });

  it("sorts education newest end first, accepting YYYY and YYYY-MM", () => {
    const education = mapEducation(
      [
        ["degree", "2016", "2020"],
        ["bootcamp", "2024-09", "2025-04"],
        ["course", "2021-01", "2021-06"],
      ].map(([id, start, end]) =>
        doc<RawEducation>(id, {
          institution: `${id} school`,
          program: "Program",
          grade: "",
          start,
          end,
          highlights: [],
          logo: "",
          published: true,
        }),
      ),
    );
    expect(education.map((entry) => entry.id)).toEqual(["bootcamp", "course", "degree"]);
    expect(education[2]).toMatchObject({ start: { year: 2016 }, end: { year: 2020 } });
    expect(education[0]).toMatchObject({ start: { year: 2024, month: 9 }, end: { year: 2025, month: 4 } });
  });

  it("sorts certifications newest first, then groups them by issuer", () => {
    const cert = (id: string, issuer: string, issued: string, issuerLogo = "") =>
      doc<RawCertification>(id, {
        title: id,
        issuer,
        issuerLogo,
        issued,
        credentialUrl: `https://example.com/${id}`,
        published: true,
      });
    const groups = mapCertifications([
      cert("swift-1", "Swift School", "2022-01"),
      cert("data-1", "Data Org", "2024-03", "https://example.com/data.png"),
      cert("swift-2", "Swift School", "2025-06", ""),
      cert("data-2", "Data Org", "2023-08"),
      cert("swift-3", "Swift School", "2023-02", "https://example.com/swift.png"),
    ]);
    expect(groups.map((group) => group.issuer)).toEqual(["Swift School", "Data Org"]);
    expect(groups[0].certifications.map((c) => c.id)).toEqual(["swift-2", "swift-3", "swift-1"]);
    expect(groups[1].certifications.map((c) => c.id)).toEqual(["data-1", "data-2"]);
    expect(groups[0].logo).toBe("https://example.com/swift.png");
  });
});

// ---------------------------------------------------------------------------
// Rule 3: current role

describe("rule 3: current role", () => {
  it("picks the open role in a current job with two roles", () => {
    const { jobs, current } = mapWorkHistory([
      rawJob("northwind", [role("iOS developer", "2023-01", "2024-05"), role("Senior iOS developer", "2024-06")]),
      rawJob("contoso", [role("Intern", "2021-01", "2021-06")]),
    ]);
    expect(current).toMatchObject({ jobId: "northwind", company: "northwind Ltd" });
    expect(current?.role.title).toBe("Senior iOS developer");
    expect(jobs[0].roles.map((r) => [r.title, r.current])).toEqual([
      ["Senior iOS developer", true],
      ["iOS developer", false],
    ]);
    expect(jobs[1].roles[0].current).toBe(false);
  });

  it("uses the newest when two roles have no end, and warns", () => {
    const { jobs, current } = mapWorkHistory([
      rawJob("older", [role("Contractor", "2022-02")]),
      rawJob("newer", [role("Lead", "2025-11")]),
    ]);
    expect(current?.jobId).toBe("newer");
    expect(jobs.flatMap((job) => job.roles).filter((r) => r.current)).toHaveLength(1);
    expect(warnings()).toContainEqual(expect.stringContaining("2 roles have no end"));
  });

  it("has no current role when every role has ended", () => {
    expect(mapWorkHistory([rawJob("done", [role("Dev", "2020-01", "2021-01")])]).current).toBeUndefined();
  });

  it("treats an empty end as missing, but drops a malformed one", () => {
    const { jobs, current } = mapWorkHistory([
      rawJob("a", [role("Open", "2024-01", "  "), role("Bad end", "2022-01", "Present")]),
    ]);
    expect(current?.role.title).toBe("Open");
    expect(jobs[0].roles.map((r) => r.title)).toEqual(["Open"]);
    expect(warnings()).toContainEqual(expect.stringContaining('end "Present"'));
  });

  it("drops roles without a valid start, and jobs left with no roles", () => {
    const { jobs } = mapWorkHistory([
      rawJob("kept", [role("Dev", "2020-01", "2021-01"), role("No start", "2019")]),
      rawJob("empty", [role("Bad", "soon")]),
    ]);
    expect(jobs.map((job) => [job.id, job.roles.length])).toEqual([["kept", 1]]);
    expect(warnings()).toContainEqual(expect.stringContaining("jobs/empty: no valid roles"));
  });

  it("keeps a role with an unknown employment type, without the type", () => {
    const { jobs } = mapWorkHistory([rawJob("a", [role("Dev", "2020-01", undefined, { employment: "freelance" })])]);
    expect(jobs[0].roles[0].employment).toBeUndefined();
    expect(warnings()).toContainEqual(expect.stringContaining('employment "freelance"'));
  });
});

// ---------------------------------------------------------------------------
// Rule 4: years of iOS experience

describe("rule 4: years from iosSince", () => {
  it.each([
    ["2021-03", 5],
    ["2021-11", 5],
    ["2021-12", 4],
    ["2026-11", 0],
  ])("iosSince %s gives %i whole years on 6 Nov 2026", (iosSince, years) => {
    const profile = mapProfile(rawProfile({ iosSince }), NOW);
    expect(profile.iosYears).toBe(years);
    expect(profile.pitch).toBe(`I build iOS apps. ${years}+ years so far.`);
  });

  it.each([undefined, "", "2021/03", "2021-13", "2021-3", "March 2021", "2027-01"])(
    "drops text that uses the token when iosSince is %j, and logs an error",
    (iosSince) => {
      const profile = mapProfile(rawProfile({ iosSince }), NOW);
      expect(profile.iosYears).toBeUndefined();
      expect(profile.pitch).toBeUndefined();
      expect(profile.location).toBe("Bandung, Indonesia");
      expect(errors()).toContainEqual(expect.stringContaining("iosSince"));
    },
  );

  it("replaces the token in any profile text", () => {
    const profile = mapProfile(rawProfile({ contactInvite: "{iosYears} years of iOS, ready for more." }), NOW);
    expect(profile.contactInvite).toBe("5+ years of iOS, ready for more.");
  });
});

// ---------------------------------------------------------------------------
// Rule 5: featured

describe("rule 5: featured", () => {
  it("orders featured projects ascending and keeps them out of the grid", () => {
    const result = mapProjects({
      projects: [
        rawProject("third", { featured: 3 }),
        rawProject("lead", { featured: 1 }),
        rawProject("plain"),
        rawProject("second", { featured: 2 }),
      ],
      categories,
    });
    expect(result.featured.map((project) => project.id)).toEqual(["lead", "second", "third"]);
    expect(result.grid.map((project) => project.id)).toEqual(["plain"]);
  });

  it("shows a featured project with no images in the grid instead", () => {
    const result = mapProjects({
      projects: [rawProject("no-shots", { featured: 1, images: [] }), rawProject("lead", { featured: 2 })],
      categories,
    });
    expect(result.featured.map((project) => project.id)).toEqual(["lead"]);
    expect(result.grid.map((project) => project.id)).toEqual(["no-shots"]);
    expect(warnings()).toContainEqual(expect.stringContaining("projects/no-shots: featured but has no images"));
  });

  it.each([0, -1, 1.5, "1"])("doesn't feature a project with featured %j", (featured) => {
    const result = mapProjects({ projects: [rawProject("odd", { featured })], categories });
    expect(result.featured).toEqual([]);
    expect(result.grid.map((project) => project.id)).toEqual(["odd"]);
  });

  it("shows at most 3, and puts the rest in the grid", () => {
    const result = mapProjects({
      projects: [1, 2, 3, 4].map((n) => rawProject(`f${n}`, { featured: n })),
      categories,
    });
    expect(result.featured.map((project) => project.id)).toEqual(["f1", "f2", "f3"]);
    expect(result.grid.map((project) => project.id)).toEqual(["f4"]);
    expect(warnings()).toContainEqual(expect.stringContaining("f4 shown in the grid"));
  });
});

// ---------------------------------------------------------------------------
// Rule 6: references

describe("rule 6: references", () => {
  it("drops a project whose category doesn't exist", () => {
    const result = mapProjects({ projects: [rawProject("lost", { category: "games" })], categories });
    expect(result.grid).toEqual([]);
    expect(warnings()).toContainEqual(expect.stringContaining('category "games"'));
  });

  it("ignores a jobId that doesn't match a job", () => {
    const result = mapProjects({
      projects: [rawProject("at-job", { jobId: "northwind" }), rawProject("ghost", { jobId: "gone-corp" })],
      categories,
      jobIds: ["northwind"],
    });
    const byId = Object.fromEntries(result.grid.map((project) => [project.id, project.jobId]));
    expect(byId).toEqual({ "at-job": "northwind", ghost: undefined });
    expect(warnings()).toContainEqual(expect.stringContaining('projects/ghost: jobId "gone-corp"'));
  });

  it("leaves jobId unchecked when the jobs aren't known", () => {
    const result = mapProjects({ projects: [rawProject("p", { jobId: "gone-corp" })], categories });
    expect(result.grid[0].jobId).toBe("gone-corp");
  });
});

// ---------------------------------------------------------------------------
// Rule 7: text

describe("rule 7: text", () => {
  it("trims strings, treats empty ones as missing and drops empty list items", () => {
    const profile = mapProfile(rawProfile({ name: "  Ada Example ", location: "   ", interests: "" }), NOW);
    expect(profile.name).toBe("Ada Example");
    expect(profile.location).toBeUndefined();
    expect(profile.interests).toBeUndefined();

    const [project] = mapProjects({
      projects: [rawProject("p", { description: [" First. ", "", "  ", "Second."], stack: ["Swift", " "], summary: " " })],
      categories,
    }).grid;
    expect(project.description).toEqual(["First.", "Second."]);
    expect(project.stack).toEqual(["Swift"]);
    expect(project.summary).toBeUndefined();
  });

  it("throws when the profile has no name, so the intro shows its error state", () => {
    expect(() => mapProfile(rawProfile({ name: " " }), NOW)).toThrow("profile/main has no name.");
  });
});

// ---------------------------------------------------------------------------
// Rule 8: links

describe("rule 8: links", () => {
  it("keeps https: and mailto: links and drops the rest with a warning", () => {
    const profile = mapProfile(
      rawProfile({
        links: [
          { type: "email", url: "mailto:ada@example.com", published: true },
          { type: "github", url: "http://github.com/ada", published: true },
          { type: "linkedin", url: "javascript:alert(1)", published: true },
          { type: "whatsapp", url: "wa.me/123", published: true },
          { type: "instagram", url: "https://instagram.com/ada", published: true },
          { type: "myspace", url: "https://myspace.com/ada", published: true },
        ],
      }),
      NOW,
    );
    expect(profile.links).toEqual([
      { type: "email", url: "mailto:ada@example.com" },
      { type: "instagram", url: "https://instagram.com/ada" },
    ]);
    expect(warnings().filter((message) => message.includes("Dropped."))).toHaveLength(4);
  });

  it("applies the same rule to project links and credential URLs", () => {
    const [project] = mapProjects({
      projects: [
        rawProject("p", {
          links: [
            { type: "app-store", url: "https://apps.apple.com/app/id1" },
            { type: "github", url: "ftp://example.com/repo" },
            { type: "blog", url: "https://example.com/blog" },
          ],
        }),
      ],
      categories,
    }).grid;
    expect(project.links).toEqual([{ type: "app-store", url: "https://apps.apple.com/app/id1" }]);

    const [group] = mapCertifications([
      doc<RawCertification>("c", {
        title: "Cert",
        issuer: "Org",
        issuerLogo: "",
        issued: "2024-01",
        credentialUrl: "http://example.com/c",
        published: true,
      }),
    ]);
    expect(group.certifications[0].credentialUrl).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// Rule 9: images

describe("rule 9: images", () => {
  it("drops images without a URL and fills a missing alt from the title", () => {
    const [project] = mapProjects({
      projects: [
        rawProject("p", {
          title: "Tide Tracker",
          images: [{ url: "", alt: "Gone" }, { url: "https://example.com/a.png", alt: " " }, image(2)],
        }),
      ],
      categories,
    }).grid;
    expect(project.images).toEqual([
      { url: "https://example.com/a.png", alt: "Tide Tracker screenshot 1", width: undefined, height: undefined },
      { url: "https://example.com/2.png", alt: "Screen 2", width: 390, height: 844 },
    ]);
    expect(warnings()).toContainEqual(expect.stringContaining('Using "Tide Tracker screenshot 1"'));
  });

  it("falls back to the name for the cover photo alt, and drops a cover without a URL", () => {
    const withoutAlt = mapProfile(rawProfile({ coverPhoto: { url: "https://example.com/c.webp", alt: "" } }), NOW);
    expect(withoutAlt.coverPhoto?.alt).toBe("Ada Example");
    expect(mapProfile(rawProfile({ coverPhoto: { url: "" } }), NOW).coverPhoto).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// Rule 10: no mutation, no randomness

describe("rule 10: no mutation, no randomness", () => {
  it("leaves frozen input untouched and gives the same output twice", () => {
    const jobs = deepFreeze([
      rawJob("b", [role("Old", "2019-01", "2020-01"), role("New", "2020-02")]),
      rawJob("a", [role("Dev", "2017-01", "2018-01")]),
    ]);
    const projectsInput = deepFreeze({
      projects: [rawProject("x", { date: "2020-01" }), rawProject("y", { date: "2022-01", featured: 1 })],
      categories: [rawCategory("web", 1), rawCategory("mobile", 0)],
      jobIds: ["a"],
    });
    const profile = deepFreeze(rawProfile());

    expect(mapWorkHistory(jobs)).toEqual(mapWorkHistory(jobs));
    expect(mapProjects(projectsInput)).toEqual(mapProjects(projectsInput));
    expect(mapProfile(profile, NOW)).toEqual(mapProfile(profile, NOW));
  });
});
