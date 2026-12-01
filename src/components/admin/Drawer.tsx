"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { styles } from "./styles";

type Props = {
  title: string;
  closeHref: string; // where to go when the panel is closed
  returnFocusId: string; // id of the element that gets keyboard focus after closing
  children: React.ReactNode;
};

// A panel on the right, built on the browser's <dialog>. The browser keeps keyboard focus
// inside it and closes it on Escape.
export function Drawer({ title, closeHref, returnFocusId, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const close = () => router.replace(closeHref, { scroll: false });

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => {
      dialog?.close();
      // Put the keyboard on the row that was opened, even if it was opened by mouse.
      // If that row is not in the list, go to the page content instead.
      const target = document.getElementById(returnFocusId) ?? document.getElementById("main");
      target?.focus();
    };
  }, [returnFocusId]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="drawer-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClose={() => {
        // Some browsers close on a second Escape without asking first.
        if (!ref.current?.open) close();
      }}
      onClick={(event) => {
        // Only a click on the dimmed area outside the panel reaches the dialog itself.
        if (event.target === event.currentTarget) close();
      }}
      className="my-0 mr-0 ml-auto h-dvh max-h-none w-full max-w-xl border-l border-(--line) bg-(--bg) p-0 text-(--text) backdrop:bg-gray-900/40"
    >
      <div className="flex h-full flex-col">
        <div className={`flex items-center justify-between gap-4 border-b border-(--line) bg-white ${styles.pad}`}>
          <h2 id="drawer-title" className={styles.heading}>
            {title}
          </h2>
          <button type="button" onClick={close} className={styles.button}>
            Close
          </button>
        </div>
        <div className={`flex-1 overflow-y-auto ${styles.pad}`}>{children}</div>
      </div>
    </dialog>
  );
}
