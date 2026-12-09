/**
 * Home-only build: every control keeps its look and does nothing.
 *
 * - Links are rendered without an href (shims/next-link.tsx).
 * - Buttons, fields, selects and labels ignore the pointer (inert.css) and
 *   are taken out of the tab order, with aria-disabled so assistive
 *   technology announces them as unavailable rather than broken.
 * - As a backstop, clicks, submits, edits and key presses never reach the
 *   page's own handlers: the header menu, the region and language pickers,
 *   the sound toggle, the finder and every form stay as they first render.
 *   Scrolling, by wheel, touch or keyboard, still works.
 */
const FOCUSABLE = "a, button, input, select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable], [tabindex]";
const CONTROLS = "button, input, select, textarea, summary";

function quieten(root: ParentNode) {
  root.querySelectorAll<HTMLElement>(FOCUSABLE).forEach((el) => {
    if (el.id === "main") return; // the page body, focusable only by script
    if (el.getAttribute("tabindex") !== "-1") el.setAttribute("tabindex", "-1");
    if (el.matches(CONTROLS) && el.getAttribute("aria-disabled") !== "true") el.setAttribute("aria-disabled", "true");
    if (el.hasAttribute("href")) el.removeAttribute("href");
  });
}

export function makeInert() {
  const stop = (e: Event) => {
    e.stopPropagation();
    e.stopImmediatePropagation();
    if (e.cancelable && e.type !== "pointerdown" && e.type !== "mousedown" && e.type !== "touchstart") e.preventDefault();
  };
  // Pressing on a control must not focus it; elsewhere a press must still allow touch scrolling.
  const press = (e: Event) => {
    e.stopPropagation();
    e.stopImmediatePropagation();
    const t = e.target as Element | null;
    if (e.cancelable && e.type !== "touchstart" && t?.closest?.(`${CONTROLS}, a, label`)) e.preventDefault();
  };
  for (const type of ["click", "dblclick", "auxclick", "submit", "reset", "beforeinput", "input", "change", "toggle", "dragstart"]) {
    window.addEventListener(type, stop, { capture: true });
  }
  for (const type of ["pointerdown", "mousedown", "touchstart"]) {
    window.addEventListener(type, press, { capture: true, passive: false });
  }
  // Keys still scroll the page (their default action), but never reach a handler.
  window.addEventListener(
    "keydown",
    (e) => {
      e.stopPropagation();
      e.stopImmediatePropagation();
      const t = e.target as Element | null;
      if (t?.closest?.(`${CONTROLS}, a, label, [role="listbox"], [role="option"]`)) e.preventDefault();
    },
    { capture: true },
  );
  window.addEventListener("focusin", (e) => {
    const t = e.target as HTMLElement | null;
    if (t && t.id !== "main" && t !== document.body && t.matches?.(FOCUSABLE)) t.blur();
  });

  const start = () => {
    quieten(document);
    new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === "attributes") quieten(r.target.parentNode ?? document);
        else r.addedNodes.forEach((n) => n instanceof Element && (quieten(n), n.matches(FOCUSABLE) && quieten(n.parentNode ?? document)));
      }
    }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["tabindex", "href"] });
  };
  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start);
}
