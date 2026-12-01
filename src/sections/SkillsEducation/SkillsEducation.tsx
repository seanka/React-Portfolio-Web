// Skills in their Firestore order (software development first), then education, with the
// certifications behind a disclosure. Each part loads and fails on its own; the section hides
// only when all three are empty.
//
// Side by side from the wide breakpoint (DESIGN.md section 3). The section uses the wide container
// so each column gets about 540px: at 720px the long education highlights ran three times taller
// than the skills. Wide screens put skills and certifications on the left and education on the
// right; the source order, used when stacked and by screen readers, stays skills, education,
// certifications.

import { useCertifications, useEducation, useSkills } from "@/content/resources";
import type { CertificationGroup, Education, SkillGroup } from "@/content/types";
import type { Resource } from "@/content/useResource";
import { Disclosure } from "@/ui/Disclosure";
import { Section } from "@/ui/Section";
import { SectionState } from "@/ui/SectionState";
import { TextLink } from "@/ui/TextLink";

import { DateRange } from "../shared/DateRange";
import { formatDate, isoDate } from "../shared/format";

const isEmpty = (resource: Resource<unknown[]>) => resource.status === "ready" && resource.data.length === 0;

export function SkillsEducation() {
  const skills = useSkills();
  const education = useEducation();
  const certifications = useCertifications();
  if (isEmpty(skills) && isEmpty(education) && isEmpty(certifications)) return null;

  return (
    <Section id="skills" title="Skills and education" width="wide">
      <div className="grid gap-12 wide:grid-cols-2 wide:grid-rows-[auto_1fr] wide:gap-x-12">
        {!isEmpty(skills) && (
          <div>
            <h3 className="text-title font-bold">Skills</h3>
            <div className="mt-4">
              <SectionState
                resource={skills}
                loadingText="Loading skills…"
                reserveClassName="min-h-[22rem] medium:min-h-[16rem] wide:min-h-[16rem]"
              >
                {(groups) => <Skills groups={groups} />}
              </SectionState>
            </div>
          </div>
        )}
        {!isEmpty(education) && (
          <div className="wide:col-start-2 wide:row-span-2 wide:row-start-1">
            <h3 className="text-title font-bold">Education</h3>
            <div className="mt-4">
              <SectionState
                resource={education}
                loadingText="Loading education…"
                reserveClassName="min-h-[104rem] medium:min-h-[43rem] wide:min-h-[53rem]"
              >
                {(entries) => <EducationList entries={entries} />}
              </SectionState>
            </div>
          </div>
        )}
        {!isEmpty(certifications) && (
          <div className="wide:col-start-1 wide:row-start-2">
            <h3 className="text-title font-bold">Certifications</h3>
            <div className="mt-4">
              <SectionState resource={certifications} loadingText="Loading certifications…" reserveClassName="min-h-11">
                {(groups) => <Certifications groups={groups} />}
              </SectionState>
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}

/** Logos always sit next to their names; the logo itself is decorative. */
function Skills({ groups }: { groups: SkillGroup[] }) {
  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => (
        <div key={group.id}>
          <h4 className="font-bold text-fg">{group.title}</h4>
          <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
            {group.skills.map((skill) => (
              <li key={skill.name} className="flex items-center gap-2">
                {skill.logo && (
                  <img
                    src={skill.logo}
                    alt=""
                    width={20}
                    height={20}
                    loading="lazy"
                    decoding="async"
                    className="size-5 object-contain"
                  />
                )}
                {skill.name}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function EducationList({ entries }: { entries: Education[] }) {
  return (
    <ol className="flex flex-col gap-8">
      {entries.map((entry) => (
        <li key={entry.id} className="flex gap-4">
          {entry.logo && (
            <img
              src={entry.logo}
              alt=""
              width={40}
              height={40}
              loading="lazy"
              decoding="async"
              className="size-10 shrink-0 rounded-control bg-surface object-contain"
            />
          )}
          <div>
            <h4 className="font-bold text-fg">{entry.institution}</h4>
            {(entry.degree || entry.program) && (
              <p>{[entry.degree, entry.program].filter(Boolean).join(", ")}</p>
            )}
            <p className="text-meta font-medium text-fg-muted">
              <DateRange start={entry.start} end={entry.end} />
              {entry.grade && ` · ${entry.grade}`}
            </p>
            {entry.highlights.length > 0 && (
              <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 marker:text-fg-muted">
                {entry.highlights.map((highlight, index) => (
                  <li key={index}>{highlight}</li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

/**
 * Low weight for iOS hiring, so they start collapsed (DESIGN.md section 8). Open, the list scrolls
 * inside a box of fixed maximum height, so a long list can't push the rest of the page down.
 * The box takes keyboard focus, so the arrow keys scroll it even where a title has no link.
 */
function Certifications({ groups }: { groups: CertificationGroup[] }) {
  const total = groups.reduce((count, group) => count + group.certifications.length, 0);
  return (
    <Disclosure label={`${total} certificates`}>
      <div
        role="group"
        aria-label="Certificates"
        tabIndex={0}
        // `relative` keeps the hidden "(opens in a new tab)" text scrolling with its link.
        className="relative flex max-h-96 flex-col gap-6 overflow-y-auto rounded-image border border-divider px-4 py-3"
      >
        {groups.map((group) => (
          <div key={group.issuer}>
            <h4 className="flex items-center gap-2 font-bold text-fg">
              {group.logo && (
                <img
                  src={group.logo}
                  alt=""
                  width={20}
                  height={20}
                  loading="lazy"
                  decoding="async"
                  className="size-5 object-contain"
                />
              )}
              {group.issuer}
            </h4>
            <ul className="mt-1 flex flex-col gap-1">
              {group.certifications.map((certification) => (
                // Padding, not a fixed height, makes the 44px target, so a title that wraps to
                // two lines keeps the same gap above its date.
                <li key={certification.id} className="flex flex-col items-start">
                  {certification.credentialUrl ? (
                    <TextLink href={certification.credentialUrl} className="inline-block py-2.5">
                      {certification.title}
                    </TextLink>
                  ) : (
                    <span className="inline-block py-2.5 text-fg">{certification.title}</span>
                  )}
                  <time
                    dateTime={isoDate(certification.issued)}
                    className="-mt-2 text-meta font-medium text-fg-muted"
                  >
                    {formatDate(certification.issued)}
                  </time>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Disclosure>
  );
}
