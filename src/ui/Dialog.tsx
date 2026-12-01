// Native <dialog> with showModal(): the browser makes the page behind it inert, traps focus
// and closes it on Escape. This adds closing on the scrim and puts focus back on the opener.
// Bottom sheet on narrow screens, centered from 640px (styles/components.css).

import { type MouseEvent, type PointerEvent, type ReactNode, useEffect, useId, useRef } from "react";

import { Button } from "./Button";
import { CloseIcon } from "./icons";

export interface DialogProps {
  open: boolean;
  /** Called whenever the dialog closes: Escape, the scrim, or the close button. */
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
}

export function Dialog({ open, onClose, title, children }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const pressStartedOnScrim = useRef(false);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
      // The dialog stays mounted between opens, so its scroller would keep the last position.
      // This runs after showModal() because a closed dialog is display: none and ignores scrollTop.
      if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleClose = () => {
    // Browsers usually restore focus themselves. This covers the ones that don't.
    const opener = openerRef.current;
    if (opener?.isConnected && document.activeElement !== opener) opener.focus();
    onClose();
  };

  // A click on the dialog element itself can only land on the scrim: the content fills the box.
  // Checking where the press started stops a text selection dragged outside from closing it.
  const handlePointerDown = (event: PointerEvent<HTMLDialogElement>) => {
    pressStartedOnScrim.current = event.target === event.currentTarget;
  };
  const handleClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (pressStartedOnScrim.current && event.target === event.currentTarget) dialogRef.current?.close();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="dialog"
      onClose={handleClose}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      <div className="flex items-start justify-between gap-4 border-b border-divider px-4 py-3 medium:px-6">
        <h2 id={titleId} className="self-center text-title font-bold">
          {title}
        </h2>
        <Button iconOnly aria-label="Close" onClick={() => dialogRef.current?.close()}>
          <CloseIcon />
        </Button>
      </div>
      {/* `relative` keeps hidden link text, such as "(opens in a new tab)", inside this scroller.
          Without it that text is placed against the dialog, which then scrolls as well. */}
      <div ref={scrollerRef} className="relative min-h-0 overflow-y-auto overscroll-contain px-4 py-6 medium:px-6">
        {children}
      </div>
    </dialog>
  );
}
