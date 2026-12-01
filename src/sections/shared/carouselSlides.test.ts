import { describe, expect, it } from "vitest";

import { slideWidth } from "./carouselSlides";

const phone = { url: "p.png", alt: "phone", width: 330, height: 730 };
const wide = { url: "w.png", alt: "wide", width: 1024, height: 768 };

describe("slideWidth", () => {
  it("sizes each slide by its own image in a mixed set", () => {
    const dialog = slideWidth("dialog");
    expect(dialog(phone)).toBe("basis-[55%] medium:basis-[36%]");
    expect(dialog(wide)).toBe("basis-[92%]");
  });

  it("gives featured phones a third of the row and wide images most of it", () => {
    const featured = slideWidth("featured");
    expect(featured(phone)).toContain("wide:basis-[31%]");
    expect(featured(wide)).toBe("basis-[88%] medium:basis-[70%]");
  });

  it("treats an image without dimensions as a phone screen", () => {
    expect(slideWidth("dialog")({ url: "x.png", alt: "x" })).toBe("basis-[55%] medium:basis-[36%]");
  });
});
