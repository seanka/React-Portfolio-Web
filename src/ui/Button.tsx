// Actions are <button>; navigation uses LinkButton or TextLink (docs/ARCHITECTURE.md section 7).

import type { ButtonHTMLAttributes, MouseEvent } from "react";

import { type ButtonVariant, buttonClasses } from "./buttonStyles";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  /** A square button holding only an icon. It needs an aria-label. */
  iconOnly?: boolean;
}

/**
 * Use `aria-disabled` instead of `disabled` for a control that can be disabled while focused,
 * such as a carousel arrow at the last slide, so focus isn't thrown back to the page.
 */
export function Button({
  variant = "neutral",
  iconOnly = false,
  className,
  type = "button",
  onClick,
  ...props
}: ButtonProps) {
  const blocked = props["aria-disabled"] === true || props["aria-disabled"] === "true";
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (blocked) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };
  return <button type={type} className={buttonClasses(variant, iconOnly, className)} onClick={handleClick} {...props} />;
}
