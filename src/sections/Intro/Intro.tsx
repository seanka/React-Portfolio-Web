// Cover photo, the name (the page's only h1), the pitch, the "Now" line, location, and the two
// links a hiring reader uses first.
// It reads profile/main, and jobs for the "Now" line. If jobs fail, the intro still renders
// without that line (docs/ARCHITECTURE.md section 5.3).

import { BRAND_LABELS } from "@/assets/icons/brandIcons";
import { useProfile, useWorkHistory } from "@/content/resources";
import type { Image, ProfileLink, ProfileLinkType, WorkHistory } from "@/content/types";
import type { Resource } from "@/content/useResource";
import { BrandIcon } from "@/ui/BrandIcon";
import { cx } from "@/ui/cx";
import { LinkButton } from "@/ui/LinkButton";
import { SectionState } from "@/ui/SectionState";

import { formatDate, isoDate } from "../shared/format";

/** The intro shows only these. Every published link, these included, is in Contact. */
const INTRO_LINK_TYPES: readonly ProfileLinkType[] = ["linkedin", "email"];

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
            // Two columns only with a photo. Without one, the text would land in the 12rem photo track.
            <div
              className={cx(
                "grid gap-6",
                data.coverPhoto && "medium:grid-cols-[12rem_minmax(0,1fr)] medium:items-start medium:gap-8",
              )}
            >
              {data.coverPhoto && <CoverPhoto image={data.coverPhoto} />}
              <div>
                <h1 className="text-name font-black">{data.name}</h1>
                {data.pitch && <p className="mt-4 max-w-[40ch] text-lead">{data.pitch}</p>}
                <NowLine work={work} />
                {data.location && (
                  <p className="mt-1 text-meta font-medium text-fg-muted">Based in {data.location}</p>
                )}
                <IntroLinks links={data.links.filter((link) => INTRO_LINK_TYPES.includes(link.type))} />
              </div>
            </div>
          )}
        </SectionState>
      </div>
    </div>
  );
}

function IntroLinks({ links }: { links: ProfileLink[] }) {
  if (links.length === 0) return null;
  return (
    <ul className="mt-6 flex flex-wrap gap-2">
      {links.map((link) => (
        <li key={link.url}>
          <LinkButton href={link.url}>
            <BrandIcon type={link.type} />
            {BRAND_LABELS[link.type]}
          </LinkButton>
        </li>
      ))}
    </ul>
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
