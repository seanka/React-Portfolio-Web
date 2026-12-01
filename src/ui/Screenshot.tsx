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
 * An app screenshot at its true proportions. A single phone screen (taller than wide) gets a
 * corner radius of about 14% of its width so it reads as a phone (DESIGN.md section 2); the
 * wrapper is a size container for that cqw unit. A wide image, such as several screens composed
 * into one, gets the standard image radius instead, so its corners don't clip the phones in it.
 */
export function Screenshot({ image, eager = false, className }: ScreenshotProps) {
  const sized = Boolean(image.width && image.height);
  const phone = !sized || (image.height ?? 0) > (image.width ?? 0);
  return (
    <div className={cx("@container", className)}>
      <img
        src={image.url}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className={cx("block h-auto w-full bg-surface-raised object-cover", !phone && "rounded-image")}
        style={{
          aspectRatio: sized ? `${image.width} / ${image.height}` : PHONE_RATIO,
          borderRadius: phone ? "14cqw" : undefined,
        }}
      />
    </div>
  );
}
