import type { Image } from "@/content/types";

import { isPhoneScreen } from "./format";

/**
 * Slide width for one screenshot, judged by that image alone. Phone screens share the row with
 * others; a wide image, such as several screens composed into one, gets most of the row so it
 * stays readable. A project that mixes both keeps its phones at phone size.
 */
export function slideWidth(context: "featured" | "dialog"): (image: Image) => string {
  return (image) => {
    const phone = isPhoneScreen(image);
    if (context === "featured") {
      return phone ? "basis-[60%] medium:basis-[30%] wide:basis-[31%]" : "basis-[88%] medium:basis-[70%]";
    }
    return phone ? "basis-[55%] medium:basis-[36%]" : "basis-[92%]";
  };
}
