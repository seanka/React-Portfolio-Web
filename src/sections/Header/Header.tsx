import { ThemeToggle } from "@/app/ThemeToggle";

/**
 * Not sticky (DESIGN.md section 3). Phase 4 adds the anchor links, one per section that rendered,
 * so the nav never points at a section that isn't there.
 */
export function Header() {
  return (
    <header className="px-4 py-3 medium:px-6">
      <div className="mx-auto flex max-w-wide items-center justify-end">
        <ThemeToggle />
      </div>
    </header>
  );
}
