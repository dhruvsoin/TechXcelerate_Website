"use client";

import { useRouter } from "next/navigation";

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

  return (
    <tr
      className={`${className} cursor-pointer`}
      onClick={(event) => {
        // Links and buttons inside the row do their own thing.
        if ((event.target as HTMLElement).closest("a, button")) return;
        // Do not open while the person is selecting text to copy.
        if (window.getSelection()?.toString()) return;
        router.push(href, { scroll: false });
      }}
    >
      {children}
    </tr>
  );
}
