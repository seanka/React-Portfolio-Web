import { ThemeToggle } from "@/app/ThemeToggle";
import { useProjects, useWorkHistory } from "@/content/resources";

import { showsExperience, showsFeatured, showsProjects } from "../visibility";

/**
 * Anchor links for the sections that rendered, and the theme toggle. Sticky (DESIGN.md
 * section 3), so Contact stays one click away on a long page. "Work" points at the first of
 * Featured iOS work and More projects that rendered.
 *
 * The bar is opaque and its height is the --header-height token, which anchor jumps and focus
 * scrolling also clear (scroll-padding-top in styles/base.css).
 */
export function Header() {
  const projects = useProjects();
  const work = useWorkHistory();

  const links: { href: string; label: string }[] = [];
  if (showsFeatured(projects)) links.push({ href: "#featured", label: "Work" });
  else if (showsProjects(projects)) links.push({ href: "#projects", label: "Work" });
  if (showsExperience(work)) links.push({ href: "#experience", label: "Experience" });
  links.push({ href: "#contact", label: "Contact" });

  return (
    <header className="sticky top-0 z-10 border-b border-divider bg-bg px-4 medium:px-6">
      <div className="mx-auto flex h-(--header-height) max-w-wide items-center justify-between gap-4">
        <nav aria-label="Sections">
          <ul className="-ml-2 flex gap-1">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="inline-flex min-h-11 items-center rounded-control px-2 text-meta font-medium text-fg underline-offset-4 hover:underline active:underline active:decoration-2"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
