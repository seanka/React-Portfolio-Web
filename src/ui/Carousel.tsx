// A manual screenshot carousel on Embla: swipe, previous and next buttons, and thumbnails.
// No autoplay (DESIGN.md section 8). Under reduced motion the buttons and thumbnails jump
// instead of sliding, while a finger drag still follows the finger.

import useEmblaCarousel from "embla-carousel-react";
import { useEffect, useState } from "react";

import type { Image } from "@/content/types";

import { Button } from "./Button";
import { cx } from "./cx";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import { Screenshot } from "./Screenshot";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

export interface CarouselProps {
  images: Image[];
  /** Names the carousel for screen readers, such as "Tide Tracker screenshots". */
  label: string;
  /** Slide widths per breakpoint, chosen per image so mixed sets size each slide on its own. */
  slideClassName?: (image: Image) => string;
  /** Loads the first slides eagerly, for a carousel above the fold. */
  eager?: boolean;
}

const defaultSlideClassName = () => "basis-[70%] medium:basis-[40%] wide:basis-[28%]";

export function Carousel({
  images,
  label,
  slideClassName = defaultSlideClassName,
  eager = false,
}: CarouselProps) {
  const jump = usePrefersReducedMotion();
  // keepSnaps gives every slide its own snap, so a thumbnail index is a snap index.
  const [viewportRef, embla] = useEmblaCarousel({ align: "start", containScroll: "keepSnaps" });
  const [selected, setSelected] = useState(0);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);

  useEffect(() => {
    if (!embla) return;
    const update = () => {
      setSelected(embla.selectedScrollSnap());
      setCanGoBack(embla.canScrollPrev());
      setCanGoForward(embla.canScrollNext());
    };
    update();
    embla.on("select", update).on("reInit", update);
    return () => {
      embla.off("select", update).off("reInit", update);
    };
  }, [embla]);

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <div ref={viewportRef} className="overflow-hidden">
        <div className="-ml-3 flex touch-pan-y touch-pinch-zoom items-center">
          {images.map((image, index) => (
            <div
              key={image.url}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${images.length}`}
              className={cx("min-w-0 shrink-0 grow-0 pl-3", slideClassName(image))}
            >
              <Screenshot image={image} eager={eager && index < 2} />
            </div>
          ))}
        </div>
      </div>

      {images.length > 1 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <ol className="flex flex-wrap gap-2">
            {images.map((image, index) => (
              <li key={image.url}>
                <button
                  type="button"
                  aria-label={`Show screenshot ${index + 1}`}
                  aria-current={index === selected ? "true" : undefined}
                  onClick={() => embla?.scrollTo(index, jump)}
                  className={cx(
                    "flex min-h-11 w-11 items-center justify-center rounded-control",
                    "motion-safe:transition-opacity motion-safe:duration-(--duration-hover)",
                    index === selected ? "opacity-100" : "opacity-60 hover:opacity-100",
                  )}
                >
                  <Screenshot
                    image={{ ...image, alt: "" }}
                    className={cx(
                      "w-7 rounded-[4px] outline-offset-2",
                      index === selected && "outline-2 outline-fg outline-solid",
                    )}
                  />
                </button>
              </li>
            ))}
          </ol>
          <div className="flex gap-3">
            <Button
              iconOnly
              aria-label="Previous screenshot"
              aria-disabled={!canGoBack}
              onClick={() => embla?.scrollPrev(jump)}
            >
              <ChevronLeftIcon />
            </Button>
            <Button
              iconOnly
              aria-label="Next screenshot"
              aria-disabled={!canGoForward}
              onClick={() => embla?.scrollNext(jump)}
            >
              <ChevronRightIcon />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
