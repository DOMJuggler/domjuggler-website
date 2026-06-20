// Island: a keyed list with each(). Rows survive reorders; identity is the id,
// never the render index.
import { enhance, signal, each, when, on } from "domjuggler";
import { makeIcon, icons } from "../utils.js";

export function init(el) {
  return enhance(el, (scope) => {
    const form = scope.querySelector("[data-js-form]");
    const input = scope.querySelector("[data-js-input]");
    const list = scope.querySelector("[data-js-list]");

    let nextId = 3;
    const [items, setItems] = signal([
      { id: 1, label: "Enhance the DOM" },
      { id: 2, label: "Ship less JavaScript" },
    ]);

    if (form) {
      on(form, "submit", (e) => {
        e.preventDefault();
        const value = (input?.value || "").trim();
        if (!value) return;
        setItems((arr) => [...arr, { id: nextId++, label: value }]);
        if (input) {
          input.value = "";
          input.focus();
        }
      });
    }

    if (list) {
      each(list, items, (item) => item.id, (item) => {
        const li = document.createElement("li");
        li.className = "widget-list__item";

        const span = document.createElement("span");
        span.textContent = item.label;

        const remove = document.createElement("button");
        remove.type = "button";
        remove.setAttribute("aria-label", `Remove ${item.label}`);
        remove.appendChild(makeIcon(icons.close));
        on(remove, "click", () => setItems((arr) => arr.filter((x) => x.id !== item.id)));

        li.append(span, remove);
        return li;
      });

      when(list, () => items().length === 0, () => {
        const li = document.createElement("li");
        li.className = "widget-empty";
        li.textContent = "Nothing here - add an item above.";
        return li;
      });
    }

    el.setAttribute("data-hydrated", "");
  });
}
