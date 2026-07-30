// Island module: a keyed list with each().
//
// each(parent, list, key, render) reconciles the list by KEY (here item.id, not
// the array index), so each row keeps its own DOM across add / remove / reorder.
// Keys must be unique; a duplicate throws before reconciliation changes the
// committed DOM.
// Everything created inside a row's render - including its "Remove" listener -
// is owned by that row's scope and torn down when the row leaves the list.

import { enhance, signal, each, when, on } from "domjuggler";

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
      on(form, "submit", (event) => {
        event.preventDefault();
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
      // render(item) runs once per key; per-item updates come from signals it closes over.
      each(list, items, (item) => item.id, (item) => {
        const li = document.createElement("li");
        li.className = "widget-list__item";

        const label = document.createElement("span");
        label.textContent = item.label;

        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Remove";
        on(remove, "click", () => {
          setItems((arr) => arr.filter((x) => x.id !== item.id));
        });

        li.append(label, remove);
        return li;
      });

      // when(parent, condition, render): shows a message only while the list is empty.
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
