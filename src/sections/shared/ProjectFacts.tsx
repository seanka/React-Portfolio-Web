import type { ReactNode } from "react";

import type { Project } from "@/content/types";
import { cx } from "@/ui/cx";

import { formatDate, isoDate } from "./format";

/** Sean's role and the stack as plain text, plus the start date and category when asked for. */
export function ProjectFacts({
  project,
  withDetails = false,
  className,
}: {
  project: Project;
  withDetails?: boolean;
  className?: string;
}) {
  const rows: [string, ReactNode][] = [];
  if (project.role) rows.push(["My role", project.role]);
  if (project.stack.length > 0) rows.push(["Stack", project.stack.join(", ")]);
  if (withDetails) {
    rows.push(["Started", <time dateTime={isoDate(project.date)}>{formatDate(project.date)}</time>]);
    rows.push(["Category", project.category.label]);
  }
  if (rows.length === 0) return null;
  return (
    <dl className={cx("grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-meta font-medium", className)}>
      {rows.map(([term, value]) => (
        <div key={term} className="contents">
          <dt className="text-fg-muted">{term}</dt>
          <dd className="text-fg">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
