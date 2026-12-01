/**
 * Press feedback in the style of Apple's controls: the button dims and
 * shrinks while held, then springs back on release (styles in
 * static/css/theme/controls.css). The pressed state is held for a minimum
 * time so a quick tap is still visible, and phones that support it get a
 * light haptic tick.
 */
const MIN_HOLD_MS = 110;
const CONTROLS = "[data-press], .btn, .chip, .icon-btn, .segmented > button";

export function attachPress(el) {
  if (el.dataset.pressBound) return;
  el.dataset.pressBound = "1";
  let downAt = 0;
  let timer = 0;

  const release = () => {
    if (!downAt) return;
    const wait = Math.max(0, MIN_HOLD_MS - (performance.now() - downAt));
    downAt = 0;
    clearTimeout(timer);
    timer = setTimeout(() => el.classList.remove("is-pressed"), wait);
  };
  const press = (e) => {
    if (el.disabled || (e.button !== undefined && e.button > 0)) return;
    clearTimeout(timer);
    downAt = performance.now();
    el.classList.add("is-pressed");
  };

  el.addEventListener("pointerdown", press);
  el.addEventListener("pointerup", release);
  el.addEventListener("pointerleave", release);
  el.addEventListener("pointercancel", release);
  el.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && !e.repeat) press(e);
  });
  el.addEventListener("keyup", release);
  if (el.hasAttribute("data-press")) el.addEventListener("click", () => navigator.vibrate?.(8));
}

/** Wires every control under root that is not wired yet. */
export function wirePress(root = document) {
  root.querySelectorAll(CONTROLS).forEach((el) => attachPress(el));
}
