// Island module: async loading with a reactive status.
//
// A signal models the request state ("idle" | "loading" | "done"). Latency is
// simulated so the demo needs no network. Lifecycle lesson: the in-flight
// request is a resource domjuggler did not create, so it is cancelled in
// onCleanup() - which runs if the island is torn down mid-request.
import { enhance, signal, effect, text, on, onCleanup } from "domjuggler";

const FACTS = [
  "enhance() keeps existing HTML in place.",
  "Signal reads track dependencies; writes notify their subscribers.",
  "each() keeps a row's DOM across reorders via its key.",
];

// A cancelable delay, standing in for fetch(url, { signal }).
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

    // Cancel any in-flight request when this island is disposed.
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
