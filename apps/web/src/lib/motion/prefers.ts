/** True when motion should stay off: the OS setting, or the kit's test switch. */
export function motionReduced(): boolean {
  return (
    document.documentElement.hasAttribute("data-reduce-motion") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Desktop mouse or trackpad: the only place for magnetic buttons and the custom cursor. */
export function finePointer(): boolean {
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}
