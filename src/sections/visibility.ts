// Whether each section renders. A section with no data at all is hidden, heading included, and
// the header drops its link (DESIGN.md section 7, antislop R-24). While loading or after an
// error, the section still shows, with its loading or error state.
// Contact always renders: "Email me" falls back to the address in config.ts.

import type { ProjectsContent, WorkHistory } from "@/content/types";
import type { Resource } from "@/content/useResource";

export const showsFeatured = (projects: Resource<ProjectsContent>) =>
  projects.status !== "ready" || projects.data.featured.length > 0;

export const showsProjects = (projects: Resource<ProjectsContent>) =>
  projects.status !== "ready" || projects.data.grid.length > 0;

export const showsExperience = (work: Resource<WorkHistory>) =>
  work.status !== "ready" || work.data.jobs.length > 0;
