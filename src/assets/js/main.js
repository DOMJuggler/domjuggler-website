// Entry point. One domjuggler instance per page: every module imports from the
// bare "domjuggler" specifier, resolved by the <head> import map to the single
// vendored standalone build. All page chrome is enhancement-first; live demos
// are islands hydrated on demand.

import { root, onCleanup, createIslandRuntime } from "domjuggler";
import { initTheme } from "./theme.js";
import { initSidebar } from "./sidebar.js";
import { initToc } from "./toc.js";
import { initCodeCopy } from "./code-copy.js";
import { initTabs } from "./tabs.js";
import { initPalette } from "./command-palette.js";
import { initBasicExamples } from "./examples-basics.js";

// Make wide Markdown tables scrollable (Markdown can't add the wrapper itself).
function wrapTables() {
  for (const table of document.querySelectorAll(".prose table")) {
    if (table.parentElement?.classList.contains("table-wrap")) continue;
    const wrap = document.createElement("div");
    wrap.className = "table-wrap";
    table.replaceWith(wrap);
    wrap.appendChild(table);
  }
}

// Island modules resolved through an explicit allowlist - never an interpolated
// import path (see domjuggler SECURITY.md).
const ISLANDS = new Map([
  ["counter", () => import("./islands/counter.js")],
  ["reactive-bindings", () => import("./islands/reactive-bindings.js")],
  ["dynamic-list", () => import("./islands/dynamic-list.js")],
  ["async-data", () => import("./islands/async-data.js")],
  ["lazy-panel", () => import("./islands/lazy-panel.js")],
]);

root(() => {
  initTheme();
  initSidebar();
  initToc();
  wrapTables();
  initCodeCopy();
  initTabs();
  initPalette();
  initBasicExamples();

  const runtime = createIslandRuntime({
    resolve: (name) => {
      const load = ISLANDS.get(name);
      if (!load) throw new Error(`Unknown island: ${name}`);
      return load();
    },
    // Scan-owned failures arrive here; caller-owned hydrate() rejects.
    onError: (err, el, name) => {
      console.error(`[island:${name ?? "?"}]`, err);
    },
  });
  const cleanupIslands = runtime.scan(document);
  onCleanup(cleanupIslands);
});
