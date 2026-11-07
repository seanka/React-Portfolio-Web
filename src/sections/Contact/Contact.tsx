// The invitation, "Email me" as the page's one accent action (a real mailto:), the other links,
// and the interests line, all from profile/main.

import { BRAND_LABELS } from "@/assets/icons/brandIcons";
import { FALLBACK_EMAIL } from "@/config";
import { useProfile } from "@/content/resources";
import { BrandIcon } from "@/ui/BrandIcon";
import { LinkButton } from "@/ui/LinkButton";
import { Section } from "@/ui/Section";
import { SectionState } from "@/ui/SectionState";

export function Contact() {
  const profile = useProfile();
  return (
    <Section id="contact" title="Contact">
      <SectionState resource={profile} loadingText="Loading contact details…" reserveClassName="min-h-[22rem] medium:min-h-[16rem]">
        {(data) => {
          const mailto = data.links.find((link) => link.type === "email")?.url ?? `mailto:${FALLBACK_EMAIL}`;
          const address = mailto.replace(/^mailto:/i, "").split("?")[0];
          const otherLinks = data.links.filter((link) => link.type !== "email");
          return (
            <div className="flex flex-col items-start gap-6">
              {data.contactInvite && <p className="max-w-[40ch] text-lead text-fg">{data.contactInvite}</p>}
              <div className="flex flex-col items-start gap-2">
                <LinkButton variant="accent" href={mailto}>
                  Email me
                </LinkButton>
                <p className="text-meta font-medium text-fg-muted">{address}</p>
              </div>
              {otherLinks.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                  {otherLinks.map((link) => (
                    <li key={link.url}>
                      <LinkButton href={link.url}>
                        <BrandIcon type={link.type} />
                        {BRAND_LABELS[link.type]}
                      </LinkButton>
                    </li>
                  ))}
                </ul>
              )}
              {data.interests && <p className="max-w-[68ch]">{data.interests}</p>}
            </div>
          );
        }}
      </SectionState>
    </Section>
  );
}
