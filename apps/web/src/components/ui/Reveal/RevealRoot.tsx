"use client";

import { useEffect } from "react";
import { motionReduced } from "@/lib/motion/prefers";

/**
 * One IntersectionObserver for the whole page. Sets data-inview="true" on every
 * [data-reveal] element the first time it enters the viewport, then stops watching it.
 * Elements that arrive in the same batch (a row of arches, a list) get a stagger order,
 * in reading order, so rows ripple without each component counting its children.
 * Reduced motion: everything is marked in view at once (CSS shows the final state anyway).
 */
export function RevealRoot() {
  useEffect(() => {
    const mark = (el: Element) => el.setAttribute("data-inview", "true");

    if (motionReduced() || !("IntersectionObserver" in window)) {
      document.querySelectorAll("[data-reveal]").forEach(mark);
      const late = new MutationObserver(() =>
        document.querySelectorAll("[data-reveal]:not([data-inview])").forEach(mark),
      );
      late.observe(document.body, { childList: true, subtree: true });
      return () => late.disconnect();
    }

    const rtl = document.documentElement.dir === "rtl";
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .map((e) => ({ el: e.target as HTMLElement, box: e.boundingClientRect }))
          // Reading order: rows top to bottom, then along the line (mirrored in Arabic).
          .sort((a, b) =>
            Math.abs(a.box.top - b.box.top) > 24
              ? a.box.top - b.box.top
              : rtl
                ? b.box.left - a.box.left
                : a.box.left - b.box.left,
          );
        visible.forEach(({ el }, i) => {
          if (visible.length > 1) el.style.setProperty("--reveal-stagger", String(Math.min(i, 8)));
          mark(el);
          observer.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    // Hero areas animate from first paint in CSS; just mark them, no stagger to re-time them.
    const watch = (root: ParentNode) =>
      root.querySelectorAll("[data-reveal]:not([data-inview])").forEach((el) => {
        if (el.closest("[data-reveal-now]")) mark(el);
        else observer.observe(el);
      });
    watch(document);

    // Client-rendered content (tabs, booking steps) can add new reveal targets later.
    const mutations = new MutationObserver((records) => {
      for (const r of records)
        r.addedNodes.forEach((n) => n instanceof Element && watch(n.parentNode ?? n));
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, []);

  return null;
}
