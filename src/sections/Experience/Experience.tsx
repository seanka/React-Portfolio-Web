// A vertical timeline, current role first. Only the current role's node and its "Now" use the
// accent, with no glow (DESIGN.md section 7). Dates are formatted from `start` and `end`.

import { useWorkHistory } from "@/content/resources";
import type { Job, Role } from "@/content/types";
import { cx } from "@/ui/cx";
import { Section } from "@/ui/Section";
import { SectionState } from "@/ui/SectionState";

import { DateRange } from "../shared/DateRange";
import { EMPLOYMENT_LABELS, formatDate, isoDate } from "../shared/format";
import { showsExperience } from "../visibility";

export function Experience() {
  const work = useWorkHistory();
  if (!showsExperience(work)) return null;

  return (
    <Section id="experience" title="Experience">
      <SectionState resource={work} loadingText="Loading experience…" reserveClassName="min-h-[50rem] medium:min-h-[46rem]">
        {({ jobs }) => (
          <ol className="flex flex-col gap-10">
            {jobs.map((job) => (
              <JobEntry key={job.id} job={job} />
            ))}
          </ol>
        )}
      </SectionState>
    </Section>
  );
}

function JobEntry({ job }: { job: Job }) {
  return (
    <li>
      <h3 className="text-title font-bold">{job.company}</h3>
      {job.location && <p className="text-meta font-medium text-fg-muted">{job.location}</p>}
      <ol className="mt-4 ml-1.5 flex flex-col gap-5 border-l-2 border-divider">
        {job.roles.map((role, index) => (
          <RoleEntry key={`${role.title}-${index}`} role={role} />
        ))}
      </ol>
    </li>
  );
}

function RoleEntry({ role }: { role: Role }) {
  return (
    <li className="relative pl-6">
      <span
        aria-hidden="true"
        className={cx(
          "absolute top-[0.45em] -left-[7px] size-3 rounded-full border-2",
          role.current ? "border-accent bg-accent" : "border-control-border bg-bg",
        )}
      />
      <p className="font-bold text-fg">
        {role.title}
        {role.team && <span className="font-medium text-fg-body"> · {role.team}</span>}
      </p>
      <p className="text-meta font-medium text-fg-muted">
        {role.current ? (
          <>
            <span className="text-accent">Now</span>, since{" "}
            <time dateTime={isoDate(role.start)}>{formatDate(role.start)}</time>
          </>
        ) : (
          <DateRange start={role.start} end={role.end} />
        )}
        {role.employment && ` · ${EMPLOYMENT_LABELS[role.employment]}`}
      </p>
    </li>
  );
}
