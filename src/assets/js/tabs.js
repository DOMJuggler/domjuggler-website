// Accessible tabs (install commands, multi-file snippets).
// Roving tabindex + Left/Right/Home/End, panel visibility via [hidden].

import { on } from "domjuggler";

export function initTabs() {
  for (const tabs of document.querySelectorAll("[data-js-tabs]")) {
    const buttons = [...tabs.querySelectorAll('[role="tab"]')];
    const panels = [...tabs.querySelectorAll('[role="tabpanel"]')];
    if (buttons.length === 0) continue;

    const select = (i) => {
      buttons.forEach((b, j) => {
        const selected = j === i;
        b.setAttribute("aria-selected", selected ? "true" : "false");
        b.tabIndex = selected ? 0 : -1;
      });
      panels.forEach((p, j) => {
        if (j === i) p.removeAttribute("hidden");
        else p.setAttribute("hidden", "");
      });
    };

    buttons.forEach((btn, i) => {
      on(btn, "click", () => select(i));
      on(btn, "keydown", (e) => {
        let next = null;
        if (e.key === "ArrowRight") next = (i + 1) % buttons.length;
        else if (e.key === "ArrowLeft") next = (i - 1 + buttons.length) % buttons.length;
        else if (e.key === "Home") next = 0;
        else if (e.key === "End") next = buttons.length - 1;
        if (next !== null) {
          e.preventDefault();
          select(next);
          buttons[next].focus();
        }
      });
    });
  }
}
