// Island module: counter.
//
// The island runtime calls init(element, props) when this island ACTIVATES.
// Activation timing comes from the markup's data-client (here "visible" - when
// the element scrolls into view). props is parsed from data-props JSON, which
// can be ANY JSON value - validate it before reading fields.
//
// Returning the cleanup from enhance() hands ownership to the runtime, which
// calls it on runtime.destroy(). init() may also return null/undefined when no
// cleanup is needed; any other return value is a hydration failure.

import { enhance, signal, text, on } from "domjuggler";

function readStart(props) {
  if (!props || typeof props !== "object") return 0;
  const start = props.start;
  return typeof start === "number" && Number.isFinite(start) ? start : 0;
}

export function init(el, props) {
  // enhance() binds behaviour to the existing markup and OWNS every binding and
  // listener created inside it - they are torn down automatically on cleanup.
  return enhance(el, (scope) => {
    const start = readStart(props); // from data-props
    const [count, setCount] = signal(start);

    const output = scope.querySelector("[data-js-count]");
    const inc = scope.querySelector("[data-js-inc]");
    const dec = scope.querySelector("[data-js-dec]");
    const reset = scope.querySelector("[data-js-reset]");

    if (output) text(output, () => String(count())); // re-runs when count() changes
    if (inc) on(inc, "click", () => setCount((n) => n + 1));
    if (dec) on(dec, "click", () => setCount((n) => n - 1));
    if (reset) on(reset, "click", () => setCount(start));

    el.setAttribute("data-hydrated", ""); // lets CSS hide the "waiting…" hint
  });
}
