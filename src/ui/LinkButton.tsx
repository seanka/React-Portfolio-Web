import type { AnchorHTMLAttributes } from "react";

import { type ButtonVariant, buttonClasses, externalLinkProps } from "./buttonStyles";

export interface LinkButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: ButtonVariant;
}

/** A link that looks like a button, for navigation and external actions such as "Email me". */
export function LinkButton({ href, variant = "neutral", className, children, ...props }: LinkButtonProps) {
  const external = externalLinkProps(href);
  return (
    <a href={href} className={buttonClasses(variant, false, className)} {...external} {...props}>
      {children}
      {"target" in external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}
