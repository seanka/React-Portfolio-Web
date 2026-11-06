// Phase 3 only: a temporary page that exercises every ui/ primitive with live content.
// Phase 4 deletes this file and renders the real sections in its place.

import { useState } from "react";

import { BRAND_LABELS } from "@/assets/icons/brandIcons";
import { useCertifications, useProfile, useProjects } from "@/content/resources";
import type { Project, ProjectLinkType } from "@/content/types";
import { BrandIcon } from "@/ui/BrandIcon";
import { Button } from "@/ui/Button";
import { Carousel } from "@/ui/Carousel";
import { Chip } from "@/ui/Chip";
import { Dialog } from "@/ui/Dialog";
import { Disclosure } from "@/ui/Disclosure";
import { LinkButton } from "@/ui/LinkButton";
import { Section } from "@/ui/Section";
import { SectionState } from "@/ui/SectionState";
import { TextLink } from "@/ui/TextLink";

const PROJECT_LINK_LABELS: Record<ProjectLinkType, string> = {
  "app-store": "View on the App Store",
  "play-store": "Get it on Google Play",
  github: "View the code on GitHub",
  website: "Visit the website",
  demo: "Open the demo",
  dashboard: "Open the dashboard",
  video: "Watch the video",
};

export function PrimitivesPreview() {
  const profile = useProfile();
  const projects = useProjects();
  const certifications = useCertifications();
  const [categoryId, setCategoryId] = useState<string>();
  const [selected, setSelected] = useState<Project>();
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <>
      <div className="px-4 pt-6 medium:px-6">
        <div className="mx-auto max-w-text">
          <h1 className="text-name font-black">Phase 3 preview</h1>
          <p className="mt-4 max-w-[68ch] text-lead">
            A temporary page for checking the shared components with live content. Phase 4 replaces it with the
            real sections.
          </p>
        </div>
      </div>

      <Section id="links" title="Buttons and links">
        <SectionState resource={profile} loadingText="Loading contact links…" reserveClassName="min-h-24">
          {({ links }) => (
            <div className="flex flex-wrap gap-3">
              {links.map((link) =>
                link.type === "email" ? (
                  <LinkButton key={link.url} variant="accent" href={link.url}>
                    Email me
                  </LinkButton>
                ) : (
                  <LinkButton key={link.url} href={link.url}>
                    <BrandIcon type={link.type} />
                    {BRAND_LABELS[link.type]}
                  </LinkButton>
                ),
              )}
            </div>
          )}
        </SectionState>
      </Section>

      <Section id="screenshots" title="Screenshots" width="wide">
        <SectionState resource={projects} loadingText="Loading screenshots…" reserveClassName="min-h-96">
          {({ featured: [lead] }) =>
            lead ? (
              <Carousel images={lead.images} label={`${lead.title} screenshots`} />
            ) : (
              <p>No featured project has screenshots yet.</p>
            )
          }
        </SectionState>
      </Section>

      <Section id="filter" title="Filter chips and dialog" width="wide">
        <SectionState resource={projects} loadingText="Loading projects…" reserveClassName="min-h-96">
          {({ grid, categories }) => {
            const shown = categoryId ? grid.filter((project) => project.category.id === categoryId) : grid;
            const active = categories.find((category) => category.id === categoryId);
            return (
              <>
                <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2">
                  <Chip pressed={categoryId === undefined} onClick={() => setCategoryId(undefined)}>
                    All
                  </Chip>
                  {categories.map((category) => (
                    <Chip
                      key={category.id}
                      pressed={category.id === categoryId}
                      onClick={() => setCategoryId(category.id)}
                    >
                      {category.shortLabel}
                    </Chip>
                  ))}
                </div>
                {shown.length === 0 ? (
                  <div className="mt-6 flex flex-col items-start gap-3">
                    <p>No {active?.shortLabel} projects yet.</p>
                    <Button onClick={() => setCategoryId(undefined)}>Show all projects</Button>
                  </div>
                ) : (
                  <ul className="mt-6 grid gap-4 medium:grid-cols-2 wide:grid-cols-3">
                    {shown.map((project) => (
                      <li key={project.id} className="flex flex-col gap-3 rounded-card bg-surface p-4">
                        <h3 className="text-title font-bold">{project.title}</h3>
                        {project.summary && <p>{project.summary}</p>}
                        <Button
                          className="mt-auto self-start"
                          onClick={() => {
                            setSelected(project);
                            setDialogOpen(true);
                          }}
                        >
                          See project details
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            );
          }}
        </SectionState>
      </Section>

      <Section id="certifications" title="Disclosure">
        <SectionState resource={certifications} loadingText="Loading certifications…" reserveClassName="min-h-11">
          {(groups) => (
            <Disclosure
              label={`Certifications (${groups.reduce((total, group) => total + group.certifications.length, 0)})`}
            >
              <div className="flex flex-col gap-6">
                {groups.map((group) => (
                  <div key={group.issuer}>
                    <h3 className="text-title font-bold">{group.issuer}</h3>
                    <ul className="mt-1">
                      {group.certifications.map((certification) => (
                        <li key={certification.id} className="flex min-h-11 items-center">
                          {certification.credentialUrl ? (
                            <TextLink
                              href={certification.credentialUrl}
                              className="inline-flex min-h-11 items-center"
                            >
                              {certification.title}
                            </TextLink>
                          ) : (
                            certification.title
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Disclosure>
          )}
        </SectionState>
      </Section>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={selected?.title ?? ""}>
        {selected && (
          <div className="flex flex-col gap-4">
            {selected.summary && <p className="text-lead text-fg">{selected.summary}</p>}
            {selected.description.map((paragraph, index) => (
              <p key={index} className="max-w-[68ch]">
                {paragraph}
              </p>
            ))}
            {selected.links.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {selected.links.map((link) => (
                  <LinkButton key={link.url} href={link.url}>
                    {PROJECT_LINK_LABELS[link.type]}
                  </LinkButton>
                ))}
              </div>
            )}
          </div>
        )}
      </Dialog>
    </>
  );
}
