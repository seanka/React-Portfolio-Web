// The page's one bold moment (DESIGN.md section 3): the lead app shown large with its screenshots,
// and up to two "also shipped" cards. Which apps, and their order, come from `featured` in Firestore.

import { useProjects } from "@/content/resources";
import type { Project } from "@/content/types";
import { Button } from "@/ui/Button";
import { Carousel } from "@/ui/Carousel";
import { LinkButton } from "@/ui/LinkButton";
import { Section } from "@/ui/Section";
import { SectionState } from "@/ui/SectionState";

import { slideWidths } from "../shared/carouselSlides";
import { PROJECT_LINK_LABELS } from "../shared/format";
import { ProjectCard } from "../shared/ProjectCard";
import { ProjectDialog } from "../shared/ProjectDialog";
import { ProjectFacts } from "../shared/ProjectFacts";
import { useProjectDialog } from "../shared/useProjectDialog";
import { showsFeatured } from "../visibility";

export function FeaturedWork() {
  const projects = useProjects();
  const dialog = useProjectDialog();
  if (!showsFeatured(projects)) return null;

  return (
    // The focal section gets the most space around it.
    <Section id="featured" title="Featured iOS work" width="wide" className="wide:py-8">
      <SectionState
        resource={projects}
        loadingText="Loading featured work…"
        reserveClassName="min-h-[72rem] medium:min-h-[81rem] wide:min-h-[72rem]"
      >
        {({ featured: [lead, ...alsoShipped] }) => (
          <>
            {lead && <LeadApp project={lead} onOpen={() => dialog.show(lead)} />}
            {alsoShipped.length > 0 && (
              <div className="mt-14 wide:mt-16">
                <p className="text-meta font-medium text-fg-muted">Also shipped</p>
                <ul className="mt-3 grid gap-4 medium:grid-cols-2">
                  {alsoShipped.map((project) => (
                    <li key={project.id}>
                      <ProjectCard project={project} onOpen={() => dialog.show(project)} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </SectionState>
      <ProjectDialog project={dialog.project} open={dialog.open} onClose={dialog.close} />
    </Section>
  );
}

/** Text first (about 40%), screenshots after (about 60%); side by side from the wide breakpoint. */
function LeadApp({ project, onOpen }: { project: Project; onOpen: () => void }) {
  return (
    <article className="grid items-center gap-8 wide:grid-cols-[2fr_3fr] wide:gap-12">
      <div>
        <h3 className="text-heading font-bold">{project.title}</h3>
        {project.summary && <p className="mt-3 text-lead">{project.summary}</p>}
        <ProjectFacts project={project} className="mt-6" />
        <div className="mt-6 flex flex-wrap gap-3">
          {project.links.map((link) => (
            <LinkButton key={link.url} href={link.url}>
              {PROJECT_LINK_LABELS[link.type]}
            </LinkButton>
          ))}
          <Button onClick={onOpen}>
            See project details<span className="sr-only"> for {project.title}</span>
          </Button>
        </div>
      </div>
      {project.images.length > 0 && (
        <div className="min-w-0">
          <Carousel
            images={project.images}
            label={`${project.title} screenshots`}
            slideClassName={slideWidths(project.images, "featured")}
          />
        </div>
      )}
    </article>
  );
}
