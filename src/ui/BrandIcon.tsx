import { BRAND_ICON_PATHS } from "@/assets/icons/brandIcons";
import type { ProfileLinkType } from "@/content/types";

import { cx } from "./cx";

export interface BrandIconProps {
  type: ProfileLinkType;
  className?: string;
}

/**
 * A brand mark in the current text color, so the palette stays neutrals plus one accent.
 * Always aria-hidden: the visible label or the aria-label sits on the link around it.
 */
export function BrandIcon({ type, className }: BrandIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={cx("size-5 shrink-0 fill-current", className)}
    >
      {/* The envelope cuts its flap out with evenodd. Simple Icons paths use the default rule. */}
      <path d={BRAND_ICON_PATHS[type]} fillRule={type === "email" ? "evenodd" : undefined} />
    </svg>
  );
}
