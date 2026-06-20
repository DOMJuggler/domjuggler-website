// Small live examples used on /examples before the island demos.
import { enhance, mount, signal, text, on, onCleanup } from "domjuggler";

function initEnhanceCounter() {
  const root = document.querySelector("[data-example-enhance-counter]");
  if (!root) return;

  const cleanup = enhance(root, (scope) => {
    const output = scope.querySelector("[data-example-count]");
    const increment = scope.querySelector("[data-example-inc]");
    const reset = scope.querySelector("[data-example-reset]");
    const [count, setCount] = signal(0);

    if (output) text(output, () => String(count()));
    if (increment) on(increment, "click", () => setCount((value) => value + 1));
    if (reset) on(reset, "click", () => setCount(0));
  });

  onCleanup(cleanup);
}

function initMountCounter() {
  const host = document.querySelector("[data-example-mount-app]");
  if (!host) return;

  const cleanup = mount(host, (root) => {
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
    on(increment, "click", () => setCount((value) => value + 1));
    on(reset, "click", () => setCount(0));

    row.append(increment, reset);
    root.append(output, row);
  });

  onCleanup(cleanup);
}

function initClock() {
  const root = document.querySelector("[data-example-clock]");
  if (!root) return;

  const cleanup = enhance(root, (scope) => {
    const output = scope.querySelector("[data-example-time]");
    const [now, setNow] = signal(new Date());

    if (output) {
      text(output, () => now().toLocaleTimeString());
    }

    const intervalId = setInterval(() => {
      setNow(new Date());
    }, 1000);

    onCleanup(() => {
      clearInterval(intervalId);
    });
  });

  onCleanup(cleanup);
}

export function initBasicExamples() {
  initEnhanceCounter();
  initMountCounter();
  initClock();
}
