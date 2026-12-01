import { type ButtonHTMLAttributes, forwardRef } from "react";

import { cx } from "./cx";

export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-pressed"> {
  pressed: boolean;
}

/** The project filter: a toggle button with aria-pressed. The active chip takes the accent fill. */
export const Chip = forwardRef<HTMLButtonElement, ChipProps>(function Chip(
  { pressed, className, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-pressed={pressed}
      className={cx(
        "inline-flex min-h-11 items-center rounded-control border px-4 text-meta font-medium",
        "motion-safe:transition-colors motion-safe:duration-(--duration-hover)",
        // Forced colors replace the accent fill, so the pressed chip uses the system selection colors.
        pressed
          ? "border-accent bg-accent text-on-accent forced-colors:border-[color:Highlight] forced-colors:bg-[color:Highlight] forced-colors:text-[color:HighlightText]"
          : "border-control-border text-fg-body hover:bg-surface-raised active:border-fg active:bg-surface-raised",
        className,
      )}
      {...props}
    />
  );
});
