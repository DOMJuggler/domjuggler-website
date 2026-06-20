// Island: a reactive counter that enhances server-rendered markup.
import { enhance, signal, text, on } from "domjuggler";

export function init(el, props = {}) {
  return enhance(el, (scope) => {
    const start = Number.isFinite(+props.start) ? +props.start : 0;
    const [count, setCount] = signal(start);

    const output = scope.querySelector("[data-js-count]");
    const inc = scope.querySelector("[data-js-inc]");
    const dec = scope.querySelector("[data-js-dec]");
    const reset = scope.querySelector("[data-js-reset]");

    if (output) text(output, () => String(count()));
    if (inc) on(inc, "click", () => setCount((n) => n + 1));
    if (dec) on(dec, "click", () => setCount((n) => n - 1));
    if (reset) on(reset, "click", () => setCount(start));

    el.setAttribute("data-hydrated", "");
  });
}
