// ⌘K command palette, built on domjuggler: signals + memo + each + when.
// Enhancement-first - the dialog shell is server-rendered; JS owns visibility,
// the result rows, and the full keyboard model.

import { signal, memo, effect, each, when, on, text, untrack } from "domjuggler";
import { loadIndex, searchReady, searchFailed, query, allDocs, urlFor } from "./search.js";
import { trapFocus, lockScroll, unlockScroll, makeIcon, icons } from "./utils.js";

const optId = (id) => `palette-opt-${id.replace(/[^\w-]/g, "-")}`;

export function initPalette() {
  const root = document.querySelector("[data-js-palette]");
  if (!root) return;

  const input = root.querySelector("[data-js-palette-input]");
  const resultsEl = root.querySelector("[data-js-palette-results]");
  const countEl = root.querySelector("[data-js-palette-count]");
  const backdrop = root.querySelector("[data-js-palette-backdrop]");
  const closeBtn = root.querySelector("[data-js-palette-close]");
  const trigger = document.querySelector("[data-js-search-trigger]");

  const [open, setOpen] = signal(false);
  const [q, setQ] = signal("");
  const [activeId, setActiveId] = signal("");
  const [pointerMoved, setPointerMoved] = signal(false);

  let releaseTrap = null;
  let lastFocused = null;

  // results = memo over query + readiness. Empty while the index loads.
  const results = memo(() => {
    if (!searchReady()) return [];
    const term = q().trim();
    return term ? query(term) : allDocs();
  });

  // Whenever the results change, highlight the first row. Keyboard navigation
  // changes activeId (not results), so it isn't disturbed by this effect.
  // The highlight is keyed by id (row key), never by render index.
  effect(() => {
    const list = results();
    setActiveId(list.length ? list[0].id : "");
  });

  // Visibility.
  effect(() => {
    if (open()) root.removeAttribute("hidden");
    else root.setAttribute("hidden", "");
  });

  // aria-activedescendant on the combobox input.
  effect(() => {
    const id = activeId();
    if (id) input.setAttribute("aria-activedescendant", optId(id));
    else input.removeAttribute("aria-activedescendant");
  });

  // Live result count for screen readers.
  effect(() => {
    if (!open()) return;
    if (searchFailed()) {
      countEl.textContent = "Search index failed to load.";
      return;
    }
    if (!searchReady()) {
      countEl.textContent = "Loading…";
      return;
    }
    const n = results().length;
    countEl.textContent = `${n} result${n === 1 ? "" : "s"}`;
  });

  // Rows - keyed by fileName (the unique Lunr ref).
  each(resultsEl, results, (r) => r.id, (r, _index, id) => {
    const a = document.createElement("a");
    a.className = "palette__item";
    a.id = optId(id);
    a.href = urlFor(id);
    a.setAttribute("role", "option");

    const icon = document.createElement("span");
    icon.className = "palette__item__icon";
    icon.appendChild(makeIcon(icons.doc));

    const textWrap = document.createElement("span");
    textWrap.className = "palette__item__text";
    const title = document.createElement("span");
    title.className = "palette__item__title";
    text(title, () => r().title);
    const sub = document.createElement("span");
    sub.className = "palette__item__excerpt";
    text(sub, () => r().section ? `${r().section} · ${r().excerpt}` : r().excerpt);
    textWrap.append(title, sub);

    const enter = document.createElement("span");
    enter.className = "palette__item__enter";
    enter.appendChild(makeIcon(icons.arrowRight));

    a.append(icon, textWrap, enter);

    // Highlight by comparing activeId to THIS row's key (not the render index).
    effect(() => {
      const isActive = activeId() === id;
      a.classList.toggle("is-active", isActive);
      a.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    // Pointer selection - only honour real movement, not scroll-induced enters.
    const hover = () => {
      if (pointerMoved()) setActiveId(id);
    };
    on(a, "mousemove", hover);
    on(a, "mouseenter", hover);
    on(a, "click", () => closePalette());

    return a;
  });

  // Loading / error / empty status (shown only when there are no rows).
  when(resultsEl, () => results().length === 0, () => {
    const div = document.createElement("div");
    div.className = "palette__status";
    text(div, () =>
      searchFailed()
        ? "Couldn’t load the search index. Close and reopen to try again."
        : !searchReady()
          ? "Loading the index…"
          : `No results for “${q().trim()}”.`,
    );
    return div;
  });

  // ---- open / close ----
  function openPalette() {
    if (open()) return;
    lastFocused = document.activeElement;
    setOpen(true);
    lockScroll();
    loadIndex();
    releaseTrap = trapFocus(root);
    input.value = untrack(q);
    requestAnimationFrame(() => {
      input.focus();
      input.select();
    });
  }
  function closePalette() {
    if (!open()) return;
    setOpen(false);
    unlockScroll();
    releaseTrap?.();
    releaseTrap = null;
    lastFocused?.focus?.();
  }

  function move(delta) {
    setPointerMoved(false);
    const list = results();
    if (list.length === 0) return;
    const i = list.findIndex((r) => r.id === activeId());
    const next = list[(i + delta + list.length) % list.length];
    setActiveId(next.id);
    document.getElementById(optId(next.id))?.scrollIntoView({ block: "nearest" });
  }
  function jump(toEnd) {
    setPointerMoved(false);
    const list = results();
    if (list.length === 0) return;
    const target = list[toEnd ? list.length - 1 : 0];
    setActiveId(target.id);
    document.getElementById(optId(target.id))?.scrollIntoView({ block: "nearest" });
  }
  function activate() {
    const r = results().find((x) => x.id === activeId());
    if (r) {
      closePalette();
      location.href = urlFor(r.id);
    }
  }

  // ---- wiring ----
  if (trigger) on(trigger, "click", openPalette);
  if (closeBtn) on(closeBtn, "click", closePalette);
  if (backdrop) on(backdrop, "click", closePalette);

  on(document, "keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      open() ? closePalette() : openPalette();
    } else if (e.key === "Escape" && open()) {
      e.preventDefault();
      if (untrack(q)) {
        setQ("");
        input.value = "";
      } else {
        closePalette();
      }
    }
  });

  on(input, "input", () => setQ(input.value));
  on(input, "keydown", (e) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        move(1);
        break;
      case "ArrowUp":
        e.preventDefault();
        move(-1);
        break;
      case "Home":
        e.preventDefault();
        jump(false);
        break;
      case "End":
        e.preventDefault();
        jump(true);
        break;
      case "Enter":
        e.preventDefault();
        activate();
        break;
    }
  });

  on(document, "pointermove", () => {
    if (!pointerMoved()) setPointerMoved(true);
  });
}
