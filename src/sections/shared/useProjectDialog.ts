import { useState } from "react";

import type { Project } from "@/content/types";

/** Which project the dialog shows. The project stays set after closing, so the fade-out keeps its content. */
export function useProjectDialog() {
  const [project, setProject] = useState<Project>();
  const [open, setOpen] = useState(false);
  return {
    project,
    open,
    show: (next: Project) => {
      setProject(next);
      setOpen(true);
    },
    close: () => setOpen(false),
  };
}
