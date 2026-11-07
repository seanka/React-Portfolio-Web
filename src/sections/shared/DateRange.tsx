import type { PartialDate } from "@/content/types";

import { formatDate, isoDate } from "./format";

/** "Jul 2024 – Nov 2025", or "Since Nov 2025" while it's ongoing. */
export function DateRange({ start, end }: { start?: PartialDate; end?: PartialDate }) {
  if (!start) return end ? <time dateTime={isoDate(end)}>{formatDate(end)}</time> : null;
  if (!end) {
    return (
      <>
        Since <time dateTime={isoDate(start)}>{formatDate(start)}</time>
      </>
    );
  }
  return (
    <>
      <time dateTime={isoDate(start)}>{formatDate(start)}</time> – <time dateTime={isoDate(end)}>{formatDate(end)}</time>
    </>
  );
}
