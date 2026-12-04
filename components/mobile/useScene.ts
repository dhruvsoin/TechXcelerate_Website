"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Life cycle of a phone scene.
 *
 * - `data-in`: "true" plays the one-time entrance, "wait" holds it back until the scene is reached,
 *   "static" (the server render of a home chapter) simply shows everything. Without JavaScript the
 *   content is therefore always visible.
 * - `data-live`: endless effects run only while the scene is on screen and the tab is in front.
 * - `data-near`: artwork is requested only once the scene is close to being seen.
 *
 * A scene hidden with `display: none` (on wider screens) never intersects, so it never loads or runs.
 */
export function useScene(asChapter: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(!asChapter);
  const [entrance, setEntrance] = useState<"static" | "wait" | "true">(asChapter ? "static" : "true");
  const [live, setLive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let visible = false;
    const sync = () => setLive(visible && !document.hidden);

    const approach = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setNear(true);
        approach.disconnect();
      },
      { rootMargin: "120% 0px" },
    );

    let armed = false;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        visible = entry.isIntersecting;
        sync();
        if (visible) setEntrance((now) => (now === "wait" ? "true" : now));
        else if (!armed && asChapter && entry.boundingClientRect.top > window.innerHeight * 0.6) setEntrance("wait");
        armed = true;
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    approach.observe(el);
    watch.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      approach.disconnect();
      watch.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [asChapter]);

  return { ref, "data-near": near, "data-in": entrance, "data-live": live } as const;
}
