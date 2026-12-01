import type { AnchorHTMLAttributes } from "react";

import { externalLinkProps } from "./buttonStyles";
import { cx } from "./cx";

export interface TextLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
}

/** An inline text link: the text color with an underline, never the accent (DESIGN.md section 4). */
export function TextLink({ href, className, children, ...props }: TextLinkProps) {
  const external = externalLinkProps(href);
  return (
    <a
      href={href}
      className={cx(
        "text-fg underline decoration-1 underline-offset-2 hover:decoration-2 active:decoration-2",
        className,
      )}
      {...external}
      {...props}
    >
      {children}
      {"target" in external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
