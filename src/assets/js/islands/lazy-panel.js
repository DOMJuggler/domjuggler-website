// Island: hydrates lazily (data-client="idle"). Proves the activation strategy
// by stamping the moment it came alive.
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
