// Cover photo, the name (the page's only h1), the pitch, the "Now" line, location and contact links.
// It reads profile/main, and jobs for the "Now" line. If jobs fail, the intro still renders
// without that line (docs/ARCHITECTURE.md section 5.3).

import { BRAND_LABELS } from "@/assets/icons/brandIcons";
import { useProfile, useWorkHistory } from "@/content/resources";
import type { Image, WorkHistory } from "@/content/types";
import type { Resource } from "@/content/useResource";
import { BrandIcon } from "@/ui/BrandIcon";
import { LinkButton } from "@/ui/LinkButton";
import { SectionState } from "@/ui/SectionState";

import { formatDate, isoDate } from "../shared/format";

export function Intro() {
  const profile = useProfile();
  const work = useWorkHistory();

  return (
    <div className="px-4 pt-4 medium:px-6 wide:pt-10">
      <div className="mx-auto max-w-text">
        <SectionState
          resource={profile}
          loadingText="Loading profile…"
          reserveClassName="min-h-[38rem] medium:min-h-[20rem] wide:min-h-[24rem]"
        >
          {(data) => (
            <div className="grid gap-6 medium:grid-cols-[12rem_minmax(0,1fr)] medium:items-start medium:gap-8">
              {data.coverPhoto && <CoverPhoto image={data.coverPhoto} />}
              <div>
                <h1 className="text-name font-black">{data.name}</h1>
                {data.pitch && <p className="mt-4 max-w-[40ch] text-lead">{data.pitch}</p>}
                <NowLine work={work} />
                {data.location && (
                  <p className="mt-1 text-meta font-medium text-fg-muted">Based in {data.location}</p>
                )}
                {data.links.length > 0 && (
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {data.links.map((link) => (
                      <li key={link.url}>
                        <LinkButton href={link.url}>
                          <BrandIcon type={link.type} />
                          {BRAND_LABELS[link.type]}
                        </LinkButton>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </SectionState>
      </div>
    </div>
  );
}

/** The largest image on first load: sized from Firestore, never lazy, fetched first (R-40). */
function CoverPhoto({ image }: { image: Image }) {
  return (
    <img
      src={image.url}
      alt={image.alt}
      width={image.width}
      height={image.height}
      // React 18 passes the attribute through only in lowercase (docs/ARCHITECTURE.md section 8).
      {...{ fetchpriority: "high" }}
      className="w-36 rounded-image bg-surface-raised object-cover medium:w-full"
      style={image.width && image.height ? { aspectRatio: `${image.width} / ${image.height}` } : undefined}
    />
  );
}

/** The current role and company in the accent: one of its four places (DESIGN.md section 4). */
function NowLine({ work }: { work: Resource<WorkHistory> }) {
  // Holds the line's height while jobs load, so the links below don't jump.
  if (work.status === "loading") return <p aria-hidden="true" className="mt-4 h-[1.6em]" />;
  if (work.status !== "ready" || !work.data.current) return null;
  const { role, company } = work.data.current;
  return (
    <p className="mt-4 font-medium">
      <span className="text-accent">
        Now: {role.title} at {company}
      </span>
      <span className="text-fg-muted">
        , since <time dateTime={isoDate(role.start)}>{formatDate(role.start)}</time>
      </span>
    </p>
  );
}
