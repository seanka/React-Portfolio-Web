// Loading and error states for a data section (docs/ARCHITECTURE.md section 5.3, DESIGN.md section 7).
// The empty state is the section's own call: with no data it renders nothing, heading included.

import type { ReactNode } from "react";

import type { Resource } from "@/content/useResource";
import { FALLBACK_EMAIL } from "@/config";

import { Button } from "./Button";
import { TextLink } from "./TextLink";
import { cx } from "./cx";
import { AlertIcon } from "./icons";

export interface SectionStateProps<T> {
  resource: Resource<T>;
  /** Names what's loading, such as "Loading projects…". */
  loadingText: string;
  /**
   * Min-height classes close to the loaded section at each breakpoint, so nothing jumps while
   * loading. The error state doesn't keep it: a short message in a tall empty box reads as broken.
   */
  reserveClassName: string;
  children: (data: T) => ReactNode;
}

export function SectionState<T>({ resource, loadingText, reserveClassName, children }: SectionStateProps<T>) {
  if (resource.status === "ready") return <>{children(resource.data)}</>;

  return (
    <div
      role="status"
      className={cx("flex flex-col items-start gap-4", resource.status === "loading" && reserveClassName)}
    >
      {resource.status === "loading" ? (
        <p className="text-fg-muted">{loadingText}</p>
      ) : (
        <>
          <p className="flex items-center gap-2 text-fg">
            <AlertIcon />
            Couldn&apos;t load this section.
          </p>
          <Button onClick={resource.retry}>Retry</Button>
          <p>
            You can still email me at <TextLink href={`mailto:${FALLBACK_EMAIL}`}>{FALLBACK_EMAIL}</TextLink>.
          </p>
        </>
      )}
    </div>
  );
}
