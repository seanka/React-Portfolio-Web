import type { Project } from "@/content/types";
import { Button } from "@/ui/Button";

import { ProjectThumbnail } from "./ProjectThumbnail";

/**
 * A project card that opens the dialog. The whole card is the target: the button's ::after covers
 * it, so the card has one control with one name instead of a clickable div (antislop R-39).
 */
export function ProjectCard({
  project,
  label,
  onOpen,
}: {
  project: Project;
  /** A short line above the title, such as the category. */
  label?: string;
  onOpen: () => void;
}) {
  const [thumbnail] = project.images;
  return (
    <article className="relative flex h-full flex-col gap-3 rounded-card bg-surface p-4 has-[button:hover]:bg-surface-raised motion-safe:transition-colors motion-safe:duration-(--duration-hover)">
      {thumbnail && <ProjectThumbnail image={thumbnail} />}
      <div className="flex flex-1 flex-col gap-2">
        {label && <p className="text-meta font-medium text-fg-muted">{label}</p>}
        <h3 className="text-title font-bold">{project.title}</h3>
        {project.summary && <p>{project.summary}</p>}
        <Button className="mt-auto self-start after:absolute after:inset-0 after:rounded-card" onClick={onOpen}>
          See project details<span className="sr-only"> for {project.title}</span>
        </Button>
      </div>
    </article>
  );
}
