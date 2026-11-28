// Left documentation sidebar / mobile site menu: drawer state, groups, active link.

import { signal, effect, on, onCleanup } from "domjuggler";
import { trapFocus, lockScroll, unlockScroll } from "./utils.js";

export function initSidebar() {
  const docsSidebar = document.querySelector("[data-js-sidebar]");
  const mainMenu = document.querySelector("[data-js-main-menu]");
  const menuToggle = document.querySelector("[data-js-menu-toggle]");

  if (docsSidebar) {
    initDrawer({
      drawer: docsSidebar,
      backdrop: document.querySelector("[data-js-sidebar-backdrop]"),
      toggle: menuToggle,
      closeBtn: docsSidebar.querySelector("[data-js-sidebar-close]"),
      linkSelector: "a.nav-link",
      hideWhenClosed: false,
      manageInert: "mobile",
    });
    initNavGroups(docsSidebar);
    markActiveLinks(docsSidebar, "a.nav-link");
    return;
  }

  if (mainMenu) {
    initDrawer({
      drawer: mainMenu,
      backdrop: document.querySelector("[data-js-main-menu-backdrop]"),
      toggle: menuToggle,
      closeBtn: mainMenu.querySelector("[data-js-main-menu-close]"),
      linkSelector: "a",
      hideWhenClosed: false,
      manageInert: true,
    });
    markActiveLinks(mainMenu, "a");
    return;
  }

  menuToggle?.setAttribute("hidden", "");
}

function initDrawer({ drawer, backdrop, toggle, closeBtn, linkSelector, hideWhenClosed, manageInert }) {
  const [open, setOpen] = signal(false);
  const desktop = matchMedia("(min-width: 1024px)");
  const [isDesktop, setIsDesktop] = signal(desktop.matches);
  let releaseTrap = null;

  if (toggle && drawer.id) toggle.setAttribute("aria-controls", drawer.id);

  effect(() => {
    const isOpen = open();
    drawer.classList.toggle("is-open", isOpen);
    if (manageInert) {
      const hidden = manageInert === "mobile" ? !isOpen && !isDesktop() : !isOpen;
      drawer.inert = hidden;
      drawer.setAttribute("aria-hidden", hidden ? "true" : "false");
    }
    if (hideWhenClosed) {
      if (isOpen) drawer.removeAttribute("hidden");
      else drawer.setAttribute("hidden", "");
    }

    if (backdrop) {
      backdrop.classList.toggle("is-open", isOpen);
      if (isOpen) backdrop.removeAttribute("hidden");
      else backdrop.setAttribute("hidden", "");
    }
    if (toggle) toggle.setAttribute("aria-expanded", String(isOpen));
  });

  function focusFirst() {
    (closeBtn || drawer.querySelector(linkSelector))?.focus();
  }

  function openDrawer() {
    if (open()) return;
    setOpen(true);
    lockScroll();
    releaseTrap = trapFocus(drawer);
    requestAnimationFrame(focusFirst);
  }

  function closeDrawer({ restore = true } = {}) {
    if (!open()) return;
    setOpen(false);
    unlockScroll();
    releaseTrap?.();
    releaseTrap = null;
    if (restore) toggle?.focus();
  }

  if (toggle) on(toggle, "click", openDrawer);
  if (closeBtn) on(closeBtn, "click", () => closeDrawer());
  if (backdrop) on(backdrop, "click", () => closeDrawer());

  on(document, "keydown", (e) => {
    if (e.key === "Escape" && open()) closeDrawer();
  });

  on(drawer, "click", (e) => {
    if (e.target.closest?.(linkSelector)) closeDrawer({ restore: false });
  });

  const onDesktop = (e) => {
    setIsDesktop(e.matches);
    if (e.matches) closeDrawer({ restore: false });
  };
  desktop.addEventListener("change", onDesktop);
  onCleanup(() => desktop.removeEventListener("change", onDesktop));
}

function initNavGroups(sidebar) {
  for (const toggle of sidebar.querySelectorAll("[data-js-nav-toggle]")) {
    on(toggle, "click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
    });
  }
}

function cleanPath(value) {
  const url = new URL(value, location.origin);
  let path = url.pathname.replace(/\/+$/, "") || "/";
  path = path.replace(/\/index\.html$/, "") || "/";
  path = path.replace(/\.html$/, "");
  return path === "/docs/index" ? "/docs" : path;
}

function markActiveLinks(container, selector) {
  const here = cleanPath(location.pathname);
  let active = null;

  for (const a of container.querySelectorAll(selector)) {
    if (a.origin && a.origin !== location.origin) continue;
    if (cleanPath(a.href || a.getAttribute("href") || "") === here) {
      active = a;
      break;
    }
  }
  if (!active) return;

  active.setAttribute("aria-current", "page");
  active.classList.add("is-active");

  const toggle = active.closest(".nav-group")?.querySelector("[data-js-nav-toggle]");
  toggle?.setAttribute("aria-expanded", "true");

  const inner = container.querySelector(".sidebar__inner");
  if (inner) {
    requestAnimationFrame(() => {
      const r = active.getBoundingClientRect();
      const ir = inner.getBoundingClientRect();
      const delta = r.top - ir.top - (inner.clientHeight - r.height) / 2;
      inner.scrollTop += delta;
    });
  }
}
