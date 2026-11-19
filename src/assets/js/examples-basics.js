// Live examples used on /examples, before the island demos. Each function wires
// one small widget the same way you would from your own page module.
import { enhance, mount, root, signal, text, on, onCleanup } from "domjuggler";

// 1) enhance(): bind behaviour to HTML that already exists.
function initEnhanceCounter() {
  const el = document.querySelector("[data-example-enhance-counter]");
  if (!el) return;

  // enhance() owns every binding and listener created inside it. Because this
  // scope is nested under the page root, enclosing disposal owns it too.
  enhance(el, (scope) => {
    const output = scope.querySelector("[data-example-count]");
    const increment = scope.querySelector("[data-example-inc]");
    const reset = scope.querySelector("[data-example-reset]");

    if (!output || !increment || !reset) {
      throw new Error(
        "[data-example-enhance-counter] needs its count and both buttons.",
      );
    }

    // Start from the rendered count; read it before text() rewrites it.
    const start = Number(output.textContent);
    const [count, setCount] = signal(start);

    text(output, () => String(count()));
    on(increment, "click", () => setCount((n) => n + 1));
    on(reset, "click", () => setCount(start));
  });
}

// 2) mount(): JavaScript owns and builds the container's contents.
function initMountCounter() {
  const host = document.querySelector("[data-example-mount-app]");
  if (!host) return;

  mount(host, (scope) => {
    const [count, setCount] = signal(0);
    const output = document.createElement("output");
    const row = document.createElement("div");
    const increment = document.createElement("button");
    const reset = document.createElement("button");

    output.className = "widget-count";
    row.className = "widget-row";
    increment.type = "button";
    increment.className = "button button--primary button--sm";
    increment.textContent = "+ Increment";
    reset.type = "button";
    reset.className = "button button--secondary button--sm";
    reset.textContent = "Reset";

    text(output, () => String(count()));
    on(increment, "click", () => setCount((n) => n + 1));
    on(reset, "click", () => setCount(0));

    row.append(increment, reset);
    scope.append(output, row);
  });
}

// 3) root(): a lifecycle boundary for reactive work that ISN'T inside
//    enhance()/mount() - here a ticking signal, a binding, and a timer.
function initClock() {
  const output = document.querySelector("[data-example-time]");
  if (!output) return;

  // This root() is intentionally page-lived: nothing disposes it, so the clock
  // ticks until the page unloads (not a leak - it is the whole demo). onCleanup()
  // is wired anyway to show the pattern; it would clear the timer if a parent
  // ever disposed this root.
  root(() => {
    const [now, setNow] = signal(new Date());
    text(output, () => now().toLocaleTimeString()); // owned by root()

    const id = setInterval(() => setNow(new Date()), 1000);
    onCleanup(() => clearInterval(id)); // runs if this root() is ever disposed
  });
}

export function initBasicExamples() {
  // A widget that fails to start is reported and skipped. Letting its error
  // escape would make the page root() in main.js dispose everything it set up -
  // theme toggle, sidebar, search - and skip the island scan.
  for (const init of [initEnhanceCounter, initMountCounter, initClock]) {
    try {
      init();
    } catch (error) {
      console.error(`[example:${init.name}]`, error);
    }
  }
}
