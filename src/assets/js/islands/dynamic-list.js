// Island module: a keyed list with each().
//
// each(parent, list, key, render) reconciles the list by KEY (here item.id, not
// the array index), so each row keeps its own DOM across add / remove / reorder.
// Keys must be unique; a duplicate throws before reconciliation changes the
// committed DOM, and on a later update it stops the list for good.
// Everything created inside a row's render - including its "Remove" listener -
// is owned by that row's scope and torn down when the row leaves the list.

import { enhance, signal, each, when, on, text } from "domjuggler";

export function init(el) {
  return enhance(el, () => {
    const form = el.querySelector("[data-js-form]");
    const input = el.querySelector("[data-js-input]");
    const list = el.querySelector("[data-js-list]");

    if (!form || !input || !list) {
      throw new Error(
        "The dynamic-list island needs its form, input, and list.",
      );
    }

    let nextId = 3;
    const [items, setItems] = signal([
      { id: 1, label: "Enhance the DOM" },
      { id: 2, label: "Ship less JavaScript" },
    ]);

    on(form, "submit", (event) => {
      event.preventDefault();
      const value = input.value.trim();
      if (!value) return;
      setItems((arr) => [...arr, { id: nextId++, label: value }]);
      input.value = "";
      input.focus();
    });

    // The <ul> arrives empty: each() renders every row and owns it.
    // render runs once per key; item() supplies the current row value.
    each(list, items, (item) => item.id, (item) => {
      const li = document.createElement("li");
      li.className = "widget-list__item";

      const label = document.createElement("span");
      text(label, () => item().label);

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "button button--secondary button--sm";
      remove.textContent = "Remove";
      on(remove, "click", () => {
        setItems((arr) => arr.filter((x) => x.id !== item().id));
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

    el.setAttribute("data-hydrated", "");
  });
}
