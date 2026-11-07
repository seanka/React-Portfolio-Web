// The project details, opened from Featured work and More projects. Text renders from the stored
// arrays, with no HTML parsing (docs/ARCHITECTURE.md section 5.4). No full-screen viewer (D2).

import type { Project } from "@/content/types";
import { Carousel } from "@/ui/Carousel";
import { Dialog } from "@/ui/Dialog";
import { LinkButton } from "@/ui/LinkButton";

import { slideWidths } from "./carouselSlides";
import { PROJECT_LINK_LABELS } from "./format";
import { ProjectFacts } from "./ProjectFacts";

export interface ProjectDialogProps {
  /** Kept after closing, so the content doesn't vanish while the dialog fades out. */
  project?: Project;
  open: boolean;
  onClose: () => void;
}

export function ProjectDialog({ project, open, onClose }: ProjectDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={project?.title ?? ""}>
      {project && <ProjectDetails project={project} />}
    </Dialog>
  );
}

function ProjectDetails({ project }: { project: Project }) {
  return (
    <div className="flex flex-col gap-6">
      {project.summary && <p className="text-lead text-fg">{project.summary}</p>}

      <ProjectFacts project={project} withDetails />

      {project.images.length > 0 && (
        <Carousel
          images={project.images}
          label={`${project.title} screenshots`}
          slideClassName={slideWidths(project.images, "dialog")}
        />
      )}

      {project.description.length > 0 && (
        <div className="flex max-w-[68ch] flex-col gap-3">
          {project.description.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      )}

      <BulletList title="What it does" items={project.features} />
      <BulletList title="What I did" items={project.responsibilities} />

      {project.links.length > 0 && (
        <div className="flex flex-wrap gap-3">
          {project.links.map((link) => (
            <LinkButton key={link.url} href={link.url}>
              {PROJECT_LINK_LABELS[link.type]}
            </LinkButton>
          ))}
        </div>
      )}
    </div>
  );
}

function BulletList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="max-w-[68ch]">
      <h3 className="text-title font-bold">{title}</h3>
      <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 marker:text-fg-muted">
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
