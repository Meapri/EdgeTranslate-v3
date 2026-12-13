// Shared helper for dismissing PDF.js "door hanger" menus, used by the
// EdgeTranslate PDF viewer bootstrap and theme modules.

export const PDF_FIND_BAR_ID = "findbar";

const DISMISSIBLE_SELECTOR = ".menu, .doorHanger, .doorHangerRight";

export function isDismissibleMenu(el) {
  return !!(
    el &&
    el.classList &&
    (el.classList.contains("menu") ||
      el.classList.contains("doorHanger") ||
      el.classList.contains("doorHangerRight"))
  );
}

// The PDF.js find bar is also a `.doorHanger`, but it manages its own
// open/close and `aria-expanded` state through PDFFindBar. Hiding it directly
// desyncs its internal `opened` flag from the DOM (the button stays "toggled"),
// so the generic menu logic must never touch it.
export function isPdfFindBar(el) {
  return !!(el && el.id === PDF_FIND_BAR_ID);
}

// Hide every dismissible menu under `root`, except `except` (an element to
// keep open) and always except the PDF find bar. `skipHidden` mirrors the two
// historical call sites: background-click dismissal skips already-hidden menus,
// while the theme menu re-processes them (resetting their controller's
// aria-expanded).
export function dismissMenus({ root = document, except = null, skipHidden = true } = {}) {
  const menus = root.querySelectorAll(DISMISSIBLE_SELECTOR);
  for (const el of menus) {
    if (isPdfFindBar(el) || (except && el === except)) continue;
    if (!el.classList) continue;
    if (skipHidden && el.classList.contains("hidden")) continue;
    el.classList.add("hidden");
    const id = el.id;
    if (id) {
      const controller = root.querySelector(`[aria-controls="${CSS.escape(id)}"]`);
      if (controller && controller.getAttribute("aria-expanded") === "true") {
        controller.setAttribute("aria-expanded", "false");
      }
    }
  }
}
