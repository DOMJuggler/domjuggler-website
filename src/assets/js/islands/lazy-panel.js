// Island module: lazy panel.
//
// data-client="idle" uses requestIdleCallback when available, or a short
// timer fallback where it is missing (Safari, at the time of writing). It
// stamps the activation time to show when init() ran.
import { enhance } from "domjuggler";

export function init(el) {
  return enhance(el, (scope) => {
    const target = scope.querySelector("[data-js-when]");

    if (!target) {
      throw new Error(
        "The lazy-panel island needs its [data-js-when] readout.",
      );
    }

    const time = new Date().toLocaleTimeString();
    target.textContent = `Hydrated at ${time} using the idle strategy.`;
    el.setAttribute("data-hydrated", "");
  });
}
