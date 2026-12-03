"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { announce } from "./Announcer";

// A table row that opens `href` when clicked. Keyboard users use the link inside the row.
export function ClickableRow({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  // "opening" is true from the click until the details arrive. The row shows it (admin.css).
  const [opening, startOpening] = useTransition();
  const open = () => {
    announce("Opening…");
    startOpening(() => router.push(href, { scroll: false }));
  };

  return (
    <tr
      className={`${className} cursor-pointer`}
      data-pending={opening || undefined}
      onClickCapture={(event) => {
        // The row's own link (the ID) opens the same way, so it shows "Opening…" too.
        // Clicks meant for a new tab or window are left to the browser.
        const link = (event.target as HTMLElement).closest("a");
        if (link?.getAttribute("href") !== href) return;
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        open();
      }}
      onClick={(event) => {
        // Links and buttons inside the row do their own thing.
        if ((event.target as HTMLElement).closest("a, button")) return;
        // Do not open while the person is selecting text to copy.
        if (window.getSelection()?.toString()) return;
        open();
      }}
    >
      {children}
    </tr>
  );
}
