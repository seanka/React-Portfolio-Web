import { type ReactNode, useId, useState } from "react";

import { cx } from "./cx";
import { ChevronDownIcon } from "./icons";

export interface DisclosureProps {
  /** The button text. It stays the same open or closed; aria-expanded carries the state. */
  label: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}

/** A button that shows and hides a panel. The panel's height animates (styles/components.css). */
export function Disclosure({ label, children, defaultOpen = false, className }: DisclosureProps) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();
  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className={cx(
          "inline-flex min-h-11 items-center gap-2 rounded-control border border-control-border px-4 text-base font-medium text-fg",
          "motion-safe:transition-colors motion-safe:duration-(--duration-hover)",
          "hover:bg-surface-raised active:border-fg active:bg-surface-raised",
        )}
      >
        {label}
        <ChevronDownIcon className={cx(open && "rotate-180")} />
      </button>
      <div id={panelId} className="disclosure-panel" data-open={open}>
        <div className="disclosure-inner">
          <div className="pt-4">{children}</div>
        </div>
      </div>
    </div>
  );
}
