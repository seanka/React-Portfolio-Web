import type { ReactNode } from "react";

import { cx } from "./cx";

export interface SectionProps {
  /** The anchor the header links to. */
  id: string;
  title: string;
  /** "text" for reading sections (720px), "wide" for visual ones (1120px). */
  width?: "text" | "wide";
  children: ReactNode;
  className?: string;
}

/**
 * A page section: a labelled <section> with its h2. Sections aren't cards: they sit on the page
 * background, separated by space and their heading (DESIGN.md section 3).
 */
export function Section({ id, title, width = "text", children, className }: SectionProps) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className={cx("scroll-mt-6 px-4 medium:px-6", className)}>
      <div className={cx("mx-auto", width === "text" ? "max-w-text" : "max-w-wide")}>
        <h2 id={headingId} className="text-heading font-bold">
          {title}
        </h2>
        <div className="mt-6 wide:mt-8">{children}</div>
      </div>
    </section>
  );
}
