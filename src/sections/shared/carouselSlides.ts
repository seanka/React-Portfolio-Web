import type { Image } from "@/content/types";

import { isPhoneScreen } from "./format";

/**
 * Slide widths for a project's screenshots. Phone screens show several at once; wide images,
 * such as several screens composed into one, get most of the row so they stay readable.
 */
export function slideWidths(images: Image[], context: "featured" | "dialog"): string {
  const phones = images.every(isPhoneScreen);
  if (context === "featured") {
    return phones ? "basis-[60%] medium:basis-[30%] wide:basis-[31%]" : "basis-[88%] medium:basis-[70%]";
  }
  return phones ? "basis-[55%] medium:basis-[36%]" : "basis-[92%]";
}
