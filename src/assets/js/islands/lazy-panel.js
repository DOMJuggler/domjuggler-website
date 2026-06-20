// Island module: lazy panel.
//
// data-client="idle" tells the runtime to activate this island after first
// paint, when the browser is idle (requestIdleCallback, with a timeout
// fallback). It stamps the activation time to prove WHEN init() ran.
import { enhance } from "domjuggler";

export function init(el) {
  return enhance(el, (scope) => {
    const target = scope.querySelector("[data-js-when]");
    if (target) {
      const time = new Date().toLocaleTimeString();
      target.textContent = `Hydrated at ${time}, after the browser went idle.`;
    }
    el.setAttribute("data-hydrated", "");
  });
}
