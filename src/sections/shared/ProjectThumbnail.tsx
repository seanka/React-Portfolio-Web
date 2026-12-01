import type { Image } from "@/content/types";
import { Screenshot } from "@/ui/Screenshot";

import { isPhoneScreen } from "./format";

/**
 * A fixed 4:3 box, so cards line up whatever the image. A phone screen stands in it at true
 * proportions with its top showing (the screenshot motif, DESIGN.md section 2); any other image
 * fills the box.
 */
export function ProjectThumbnail({ image }: { image: Image }) {
  if (isPhoneScreen(image)) {
    return (
      <div className="flex aspect-[4/3] justify-center overflow-hidden rounded-image bg-surface-raised px-4 pt-4">
        <Screenshot image={image} className="w-2/5" />
      </div>
    );
  }
  return (
    <img
      src={image.url}
      alt={image.alt}
      width={image.width}
      height={image.height}
      loading="lazy"
      decoding="async"
      className="aspect-[4/3] w-full rounded-image bg-surface-raised object-cover"
    />
  );
}
