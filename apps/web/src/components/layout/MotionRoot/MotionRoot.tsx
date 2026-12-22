"use client";

import { useEffect } from "react";
import { finePointer, motionReduced } from "@/lib/motion/prefers";

const MAX_LEAN = 6;
const LOOP_PRIORITY: Record<string, number> = { dot: 0, edge: 1, badge: 2 };
const MAX_LOOPS = 2;
// Spring: stiffness and damping per frame. Underdamped, so arches swing past upright and
// settle after two or three small wobbles, like soft rubber.
const STIFFNESS = 0.07;
const DAMPING = 0.16;

interface Wobble {
  lean: number;
  leanV: number;
  squash: number;
  squashV: number;
  /** Big photo arches swing less than small pills and badges. */
  amp: number;
}

/**
 * Arches lean in the scroll direction and wobble back when scrolling stops; hovering
 * (or tapping) one gives it a little push of its own. Only arches on screen are written,
 * and only while something still moves, so an idle page does no work at all.
 */
function startArchWobble(): () => void {
  const onScreen = new Map<HTMLElement, Wobble>();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const el = e.target as HTMLElement;
      if (e.isIntersecting) {
        const h = e.boundingClientRect.height || 100;
        onScreen.set(el, {
          lean: 0,
          leanV: 0,
          squash: 0,
          squashV: 0,
          amp: Math.min(1, Math.max(0.3, 160 / h)),
        });
      } else {
        onScreen.delete(el);
        el.style.removeProperty("--lean");
        el.style.removeProperty("--squash");
      }
    }
  });
  const seen = new WeakSet<Element>();
  const watch = () =>
    document.querySelectorAll<HTMLElement>("[data-arch]").forEach((el) => {
      if (seen.has(el)) return;
      seen.add(el);
      io.observe(el);
    });
  watch();
  const mo = new MutationObserver(watch);
  mo.observe(document.body, { childList: true, subtree: true });

  let lastY = window.scrollY;
  let lastT = performance.now();
  let target = 0;
  let frame = 0;
  let idle: number | undefined;

  const tick = () => {
    let moving = target !== 0;
    onScreen.forEach((w, el) => {
      w.leanV += STIFFNESS * (target * w.amp - w.lean) - DAMPING * w.leanV;
      w.lean += w.leanV;
      w.squashV += STIFFNESS * -w.squash - DAMPING * w.squashV;
      w.squash += w.squashV;
      const still =
        Math.abs(w.lean) < 0.02 &&
        Math.abs(w.leanV) < 0.02 &&
        Math.abs(w.squash) < 0.0005 &&
        Math.abs(w.squashV) < 0.0005;
      if (still && target === 0) {
        w.lean = w.leanV = w.squash = w.squashV = 0;
        el.style.removeProperty("--lean");
        el.style.removeProperty("--squash");
        return;
      }
      moving = true;
      el.style.setProperty("--lean", w.lean.toFixed(2));
      el.style.setProperty("--squash", w.squash.toFixed(4));
    });
    frame = moving ? requestAnimationFrame(tick) : 0;
  };
  const run = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  const onScroll = () => {
    const now = performance.now();
    const velocity = (window.scrollY - lastY) / Math.max(now - lastT, 1);
    lastY = window.scrollY;
    lastT = now;
    target = Math.max(-MAX_LEAN, Math.min(MAX_LEAN, velocity * 3));
    window.clearTimeout(idle);
    idle = window.setTimeout(() => {
      target = 0;
      run();
    }, 120);
    if (onScreen.size) run();
  };

  // A push on hover (mouse) or tap (touch): a sideways swing and a little squash.
  let pushed: Element | null = null;
  const push = (e: PointerEvent) => {
    const from = e.target as Element | null;
    const el =
      from?.closest<HTMLElement>("[data-arch]") ??
      from?.closest("a, button")?.querySelector<HTMLElement>("[data-arch]") ??
      null;
    if (e.type === "pointerover" && el === pushed) return;
    pushed = el;
    const w = el ? onScreen.get(el) : undefined;
    if (!el || !w) return;
    const box = el.getBoundingClientRect();
    const side = e.clientX < box.left + box.width / 2 ? -1 : 1;
    w.leanV += side * 1.4 * w.amp;
    w.squashV += 0.012;
    run();
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  const hoverEvent = finePointer() ? "pointerover" : "pointerdown";
  document.addEventListener(hoverEvent, push, { passive: true });
  return () => {
    window.removeEventListener("scroll", onScroll);
    document.removeEventListener(hoverEvent, push);
    cancelAnimationFrame(frame);
    window.clearTimeout(idle);
    io.disconnect();
    mo.disconnect();
    onScreen.forEach((_, el) => {
      el.style.removeProperty("--lean");
      el.style.removeProperty("--squash");
    });
  };
}

/**
 * Looping animations run only on screen, only while the tab is visible, and never more than
 * two at once: the open-now dot first, then the hero edge, then the badge.
 */
function startLoopGuard(): () => void {
  const visible = new Set<Element>();
  const apply = () => {
    const all = document.querySelectorAll("[data-loop]");
    const running = document.hidden
      ? []
      : [...visible]
          .filter((el) => el.isConnected && el.hasAttribute("data-loop"))
          .sort(
            (a, b) =>
              (LOOP_PRIORITY[a.getAttribute("data-loop") ?? ""] ?? 9) -
              (LOOP_PRIORITY[b.getAttribute("data-loop") ?? ""] ?? 9),
          )
          .slice(0, MAX_LOOPS);
    all.forEach((el) => el.toggleAttribute("data-loop-paused", !running.includes(el)));
  };

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) visible.add(e.target);
      else visible.delete(e.target);
    }
    apply();
  });
  // A set, not a DOM marker: a remount (dev strict mode) must observe everything again.
  const watched = new WeakSet<Element>();
  const watch = () =>
    document.querySelectorAll("[data-loop]").forEach((el) => {
      if (watched.has(el)) return;
      watched.add(el);
      io.observe(el);
    });
  watch();
  apply();

  const mo = new MutationObserver(() => {
    watch();
    apply();
  });
  mo.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["data-loop"],
  });
  document.addEventListener("visibilitychange", apply);
  return () => {
    io.disconnect();
    mo.disconnect();
    document.removeEventListener("visibilitychange", apply);
  };
}

/**
 * Numbers count up once when their reveal fires. The server renders the final value, so
 * without JS or with reduced motion the number is simply there. Screen readers get the final
 * value from a hidden copy; the moving digits are hidden from them.
 */
function startCountUp(): () => void {
  const run = (el: HTMLElement) => {
    if (el.dataset.counted) return;
    el.dataset.counted = "";
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target) || target === 0) return;
    // Years start near their value ("2019" counts from 1990), small counts from 0.
    const from = target > 1000 ? target - 30 : 0;
    const width = el.getBoundingClientRect().width;
    el.style.display = "inline-block";
    el.style.minInlineSize = `${width}px`;
    const start = performance.now();
    const duration = 1100;
    const step = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(from + (target - from) * eased));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const check = () =>
    document
      .querySelectorAll<HTMLElement>("[data-inview] [data-count]:not([data-counted])")
      .forEach(run);
  check();
  const mo = new MutationObserver(check);
  mo.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["data-inview"],
  });
  return () => mo.disconnect();
}

/** Primary pill buttons lean toward the cursor by a few pixels (desktop only). */
function startMagnetic(): () => void {
  if (!finePointer()) return () => {};
  const PULL = 0.18;
  const MAX = 6;
  let active: HTMLElement | null = null;

  const release = () => {
    if (active) active.style.removeProperty("translate");
    active = null;
  };
  const onMove = (e: PointerEvent) => {
    const target = (e.target as Element | null)?.closest<HTMLElement>("[data-magnetic]") ?? null;
    if (target !== active) release();
    if (!target) return;
    active = target;
    const box = target.getBoundingClientRect();
    const dx = Math.max(-MAX, Math.min(MAX, (e.clientX - box.left - box.width / 2) * PULL));
    const dy = Math.max(-MAX, Math.min(MAX, (e.clientY - box.top - box.height / 2) * PULL));
    target.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
  };
  document.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerleave", release);
  return () => {
    document.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerleave", release);
    release();
  };
}

/** Page-wide motion helpers, mounted once in the layout. Nothing runs with reduced motion. */
export function MotionRoot() {
  useEffect(() => {
    const stopLoops = startLoopGuard();
    if (motionReduced()) return stopLoops;
    const stops = [stopLoops, startArchWobble(), startCountUp(), startMagnetic()];
    return () => stops.forEach((stop) => stop());
  }, []);
  return null;
}
