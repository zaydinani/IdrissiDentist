// Relative on purpose: next.config.ts loads this file and does not resolve "@/".
import { brand } from "../../brand.config";
import { INTRO_SESSION_KEY, REDUCE_MOTION_SESSION_KEY, THEME_STORAGE_KEY } from "./storage-keys";

export { THEME_STORAGE_KEY };

/**
 * Runs in <head> before first paint:
 * - applies the saved theme without a flash;
 * - marks <html data-js> so scroll reveals only hide content when JS can show it again;
 * - restores the kit’s reduced-motion test switch (<html data-reduce-motion>);
 * - marks <html data-intro> on the first visit of a session (unless reduced motion), which
 *   is what makes the intro loader visible. Deciding here, not after hydration, means the
 *   loader never flashes for returning visitors.
 * Built from constants only (no user input).
 */

export function buildHeadScript({ intro }: { intro: boolean }) {
  const introPart = intro
    ? `try{if(!d.hasAttribute("data-reduce-motion")&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!sessionStorage.getItem("${INTRO_SESSION_KEY}")){sessionStorage.setItem("${INTRO_SESSION_KEY}","1");d.setAttribute("data-intro","");}}catch(e){}`
    : "";
  return `(function(){var d=document.documentElement;d.setAttribute("data-js","");try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t="light";}d.setAttribute("data-theme",t);}catch(e){d.setAttribute("data-theme","light");}try{if(sessionStorage.getItem("${REDUCE_MOTION_SESSION_KEY}")){d.setAttribute("data-reduce-motion","");}}catch(e){}${introPart}})();`;
}

export const themeScript = buildHeadScript({ intro: brand.features.introLoader });
