// Island module: lazy panel.
//
// data-client="idle" uses requestIdleCallback when available, or a short
// timer fallback. It stamps the activation time to show when init() ran.
import { enhance } from "domjuggler";

export function init(el) {
  return enhance(el, (scope) => {
    const target = scope.querySelector("[data-js-when]");
    if (target) {
      const time = new Date().toLocaleTimeString();
      target.textContent = `Hydrated at ${time} using the idle strategy.`;
    }
    el.setAttribute("data-hydrated", "");
  });
}
