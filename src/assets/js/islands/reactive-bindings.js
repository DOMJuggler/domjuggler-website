// Island module: reactive bindings.
//
// One signal (name) drives two text bindings. Each text() accessor re-runs only
// when name() actually changes - that is the "fine-grained" part.

import { enhance, signal, text, on } from "domjuggler";

export function init(el) {
  return enhance(el, (scope) => {
    const input = scope.querySelector("[data-js-name]");
    const greeting = scope.querySelector("[data-js-greeting]");
    const len = scope.querySelector("[data-js-len]");

    const [name, setName] = signal(input?.value ?? "");

    if (input) on(input, "input", (e) => setName(e.target.value));
    if (greeting) text(greeting, () => name().trim() || "stranger");
    if (len) text(len, () => String(name().length));

    el.setAttribute("data-hydrated", "");
  });
}
