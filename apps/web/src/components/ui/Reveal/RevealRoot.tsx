"use client";

import { useEffect } from "react";

/**
 * One IntersectionObserver for the whole page. Sets data-inview="true" on every
 * [data-reveal] element the first time it enters the viewport, then stops watching it.
 * Reduced motion: everything is marked in view at once (CSS shows the final state anyway).
 */
export function RevealRoot() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mark = (el: Element) => el.setAttribute("data-inview", "true");

    if (reduce || !("IntersectionObserver" in window)) {
      document.querySelectorAll("[data-reveal]").forEach(mark);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            mark(entry.target);
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    const watch = (root: ParentNode) =>
      root
        .querySelectorAll("[data-reveal]:not([data-inview])")
        .forEach((el) => observer.observe(el));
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
