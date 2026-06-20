// Island: async loading with a reactive status. Simulated latency keeps the
// demo self-contained (no network dependency).
import { enhance, signal, effect, text, on, onCleanup } from "domjuggler";

const FACTS = [
  "domjuggler enhances HTML instead of replacing it.",
  "Signals are pull-based - readers subscribe on access.",
  "each() keeps a row's DOM across reorders via its key.",
  "Effects, listeners, and observers are torn down with their scope.",
  "The whole standalone build is a single ES module.",
  "Islands can hydrate on visible, idle, or media queries.",
];

function wait(ms, signal) {
  return new Promise((resolve) => {
    if (signal.aborted) {
      resolve();
      return;
    }

    const id = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(id);
        resolve();
      },
      { once: true },
    );
  });
}

export function init(el) {
  return enhance(el, (scope) => {
    const button = scope.querySelector("[data-js-load]");
    const statusEl = scope.querySelector("[data-js-status]");
    const output = scope.querySelector("[data-js-output]");

    const [state, setState] = signal("idle"); // idle | loading | done
    let pendingRequest = null;

    onCleanup(() => {
      pendingRequest?.abort();
    });

    if (statusEl) {
      text(statusEl, () => state());
      effect(() => statusEl.classList.toggle("is-loading", state() === "loading"));
    }

    if (button) {
      on(button, "click", async () => {
        if (state() === "loading") return;

        const controller = new AbortController();
        pendingRequest = controller;

        setState("loading");
        if (output) output.textContent = "Loading…";

        try {
          await wait(600 + Math.random() * 600, controller.signal);
          if (controller.signal.aborted) return;

          if (output) output.textContent = FACTS[Math.floor(Math.random() * FACTS.length)];
          setState("done");
        } finally {
          if (pendingRequest === controller) {
            pendingRequest = null;
          }
        }
      });
    }

    el.setAttribute("data-hydrated", "");
  });
}
