// Every other project, newest first, with category filter chips. Featured apps are left out so
// they don't repeat. Changing the filter cross-fades the grid without reshuffling it.

import { useRef, useState } from "react";

import { useProjects } from "@/content/resources";
import type { ProjectCategory, Project } from "@/content/types";
import { Button } from "@/ui/Button";
import { Chip } from "@/ui/Chip";
import { Section } from "@/ui/Section";
import { SectionState } from "@/ui/SectionState";

import { ProjectCard } from "../shared/ProjectCard";
import { ProjectDialog } from "../shared/ProjectDialog";
import { useProjectDialog } from "../shared/useProjectDialog";
import { showsProjects } from "../visibility";

export function Projects() {
  const projects = useProjects();
  const dialog = useProjectDialog();
  const [categoryId, setCategoryId] = useState<string>();
  if (!showsProjects(projects)) return null;

  return (
    <Section id="projects" title="More projects" width="wide">
      <SectionState
        resource={projects}
        loadingText="Loading projects…"
        reserveClassName="min-h-[199rem] medium:min-h-[118rem] wide:min-h-[90rem]"
      >
        {({ grid, categories }) => (
          <FilteredGrid
            grid={grid}
            categories={categories}
            categoryId={categoryId}
            onFilter={setCategoryId}
            onOpen={dialog.show}
          />
        )}
      </SectionState>
      <ProjectDialog project={dialog.project} open={dialog.open} onClose={dialog.close} />
    </Section>
  );
}

function FilteredGrid({
  grid,
  categories,
  categoryId,
  onFilter,
  onOpen,
}: {
  grid: Project[];
  categories: ProjectCategory[];
  categoryId?: string;
  onFilter: (categoryId?: string) => void;
  onOpen: (project: Project) => void;
}) {
  const active = categories.find((category) => category.id === categoryId);
  const shown = active ? grid.filter((project) => project.category.id === active.id) : grid;
  const allChip = useRef<HTMLButtonElement>(null);

  // "Show all projects" disappears once pressed, so focus moves to the chip that now holds the state.
  const showAll = () => {
    onFilter(undefined);
    allChip.current?.focus();
  };

  return (
    <>
      <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2">
        <Chip ref={allChip} pressed={!active} onClick={() => onFilter(undefined)}>
          All
        </Chip>
        {categories.map((category) => (
          <Chip key={category.id} pressed={category.id === active?.id} onClick={() => onFilter(category.id)}>
            {category.shortLabel}
          </Chip>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {shown.length === 1 ? "1 project" : `${shown.length} projects`}
      </p>

      {/* A new key remounts the grid, which replays the fade-in. */}
      <div key={active?.id ?? "all"} className="mt-6 motion-safe:animate-fade-in">
        {shown.length === 0 ? (
          <div className="flex flex-col items-start gap-3">
            <p>No {active?.shortLabel} projects yet.</p>
            <Button onClick={showAll}>Show all projects</Button>
          </div>
        ) : (
          <ul className="grid gap-4 medium:grid-cols-2 wide:grid-cols-3">
            {shown.map((project) => (
              <li key={project.id}>
                <ProjectCard project={project} label={project.category.label} onOpen={() => onOpen(project)} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
