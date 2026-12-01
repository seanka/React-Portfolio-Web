// Shared by Button, LinkButton and TextLink. Every control is at least 44 by 44px,
// and hover and press change the background or the underline (DESIGN.md section 6).

import { cx } from "./cx";

export type ButtonVariant = "accent" | "neutral";

const base =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-control text-base font-medium " +
  "motion-safe:transition-colors motion-safe:duration-(--duration-hover) " +
  "disabled:opacity-50 aria-disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  // The accent fill is reserved for "Email me" (DESIGN.md section 4), so its hover is an underline.
  accent: "bg-accent text-on-accent underline-offset-4 hover:underline active:underline active:decoration-2",
  neutral:
    "border border-control-border text-fg hover:bg-surface-raised active:border-fg active:bg-surface-raised",
};

export function buttonClasses(variant: ButtonVariant, iconOnly: boolean, className?: string): string {
  return cx(base, variants[variant], iconOnly ? "px-0" : "px-4", className);
}

/** External links open in a new tab, with noopener so the new page can't reach this one. */
export function externalLinkProps(href: string) {
  return /^https?:\/\//i.test(href) ? ({ target: "_blank", rel: "noopener noreferrer" } as const) : {};
}
