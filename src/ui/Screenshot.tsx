import type { Image } from "@/content/types";

import { cx } from "./cx";

/** iPhone screen proportions, for screenshots stored without dimensions. */
const PHONE_RATIO = "9 / 19.5";

export interface ScreenshotProps {
  /** `alt` is required by the type: it names the app and the screen. */
  image: Image;
  /** Only for screenshots above the fold. Everything else loads lazily. */
  eager?: boolean;
  className?: string;
}

/**
 * An app screenshot at its true proportions, with a corner radius of about 14% of its width so it
 * reads as a phone screen (DESIGN.md section 2). The wrapper is a size container for the cqw unit.
 */
export function Screenshot({ image, eager = false, className }: ScreenshotProps) {
  const ratio = image.width && image.height ? `${image.width} / ${image.height}` : PHONE_RATIO;
  return (
    <div className={cx("@container", className)}>
      <img
        src={image.url}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className="block h-auto w-full bg-surface-raised object-cover"
        style={{ aspectRatio: ratio, borderRadius: "14cqw" }}
      />
    </div>
  );
}
