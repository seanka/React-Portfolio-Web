// The invitation with "Email me", the page's one accent action (a real mailto:), next to a list of
// the other channels, then the interests line. All from profile/main.
//
// Side by side from the medium breakpoint, stacked below it. The list is what the intro doesn't
// have: one row per channel with a note on what it's for, so the section isn't the intro's
// buttons a second time.

import { BRAND_LABELS } from "@/assets/icons/brandIcons";
import { FALLBACK_EMAIL } from "@/config";
import { useProfile } from "@/content/resources";
import type { ProfileLink, ProfileLinkType } from "@/content/types";
import { BrandIcon } from "@/ui/BrandIcon";
import { externalLinkProps } from "@/ui/buttonStyles";
import { LinkButton } from "@/ui/LinkButton";
import { Section } from "@/ui/Section";
import { SectionState } from "@/ui/SectionState";

/** What each channel is good for, shown at the end of its row. A type without a note shows none. */
const CHANNEL_NOTES: Partial<Record<ProfileLinkType, string>> = {
  linkedin: "Work history",
  github: "Code",
  whatsapp: "Quick questions",
  instagram: "Outside work",
};

export function Contact() {
  const profile = useProfile();
  return (
    <Section id="contact" title="Contact">
      <SectionState resource={profile} loadingText="Loading contact details…" reserveClassName="min-h-[25rem] medium:min-h-[16rem]">
        {(data) => {
          const mailto = data.links.find((link) => link.type === "email")?.url ?? `mailto:${FALLBACK_EMAIL}`;
          const address = mailto.replace(/^mailto:/i, "").split("?")[0];
          const channels = data.links.filter((link) => link.type !== "email");
          return (
            <div className="flex flex-col gap-8">
              <div className="grid gap-8 medium:grid-cols-2 medium:items-start medium:gap-12">
                <div className="flex flex-col items-start gap-6">
                  {data.contactInvite && <p className="text-lead text-fg">{data.contactInvite}</p>}
                  <div className="flex flex-col items-start gap-2">
                    <LinkButton variant="accent" href={mailto}>
                      Email me
                    </LinkButton>
                    <p className="text-meta font-medium text-fg-muted">{address}</p>
                  </div>
                </div>
                {channels.length > 0 && (
                  <ul className="divide-y divide-divider border-y border-divider">
                    {channels.map((link) => (
                      <li key={link.url}>
                        <Channel link={link} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {data.interests && <p className="max-w-[68ch]">{data.interests}</p>}
            </div>
          );
        }}
      </SectionState>
    </Section>
  );
}

/**
 * One channel as a full-width link. The name is underlined like every other link on the page, and
 * hover and press thicken that underline. The note is part of the link, so the whole row is the
 * target.
 */
function Channel({ link }: { link: ProfileLink }) {
  const external = externalLinkProps(link.url);
  const note = CHANNEL_NOTES[link.type];
  return (
    <a href={link.url} className="group relative flex min-h-13 items-center gap-3 py-3" {...external}>
      <BrandIcon type={link.type} className="text-fg" />
      <span className="font-medium text-fg underline decoration-1 underline-offset-4 group-hover:decoration-2 group-active:decoration-2">
        {BRAND_LABELS[link.type]}
      </span>
      {note && <span className="ml-auto text-meta font-medium text-fg-muted">{note}</span>}
      {"target" in external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
