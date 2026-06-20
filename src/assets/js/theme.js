// Dark / light / system theme toggle (post-paint).
// The pre-paint <head> script already set the initial data-theme; this owns the
// interactive toggle, persistence, and OS-change syncing while in "system" mode.

import { signal, effect, on, onCleanup } from "domjuggler";

const STORAGE_KEY = "theme";
const ORDER = ["light", "dark", "system"];

function readPref() {
  try {
    const t = localStorage.getItem(STORAGE_KEY);
    return t === "light" || t === "dark" ? t : "system";
  } catch {
    return "system";
  }
}

export function initTheme() {
  const btn = document.querySelector("[data-js-theme-toggle]");
  const mq = matchMedia("(prefers-color-scheme: dark)");

  const [pref, setPref] = signal(readPref());
  const [sysDark, setSysDark] = signal(mq.matches);

  // Apply the resolved theme, persist the preference, reflect the active icon.
  effect(() => {
    const p = pref();
    const resolved = p === "system" ? (sysDark() ? "dark" : "light") : p;
    document.documentElement.setAttribute("data-theme", resolved);

    try {
      if (p === "system") localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, p);
    } catch {
      /* private mode - ignore */
    }

    if (btn) {
      for (const ic of btn.querySelectorAll("[data-theme-icon]")) {
        ic.style.display = ic.getAttribute("data-theme-icon") === p ? "block" : "none";
      }
      btn.setAttribute("aria-label", `Theme: ${p}. Activate to change.`);
      btn.setAttribute("title", `Theme: ${p}`);
    }
  });

  // Keep up with the OS while following the system preference.
  const onChange = (e) => setSysDark(e.matches);
  mq.addEventListener("change", onChange);
  onCleanup(() => mq.removeEventListener("change", onChange));

  if (btn) {
    on(btn, "click", () => {
      setPref((p) => ORDER[(ORDER.indexOf(p) + 1) % ORDER.length]);
    });
  }
}
