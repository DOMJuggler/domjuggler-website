// "On this page" table of contents: heading anchors + IntersectionObserver
// scroll-spy. Ported from the template's harold-docs.js and upgraded to an
// observer-driven active heading on a domjuggler signal.

import { signal, effect, on, onCleanup } from "domjuggler";

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function anchorIcon() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  for (const d of [
    "M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7",
    "M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7",
  ]) {
    const p = document.createElementNS(ns, "path");
    p.setAttribute("d", d);
    svg.appendChild(p);
  }
  return svg;
}

export function initToc() {
  const article = document.querySelector("[data-js-doc-content]");
  if (!article) return;

  const headings = [...article.querySelectorAll("h2, h3")];
  const used = new Set();

  // Assign stable ids + clickable heading anchors.
  for (const h of headings) {
    let base = h.id || slugify(h.textContent || "");
    if (!base) base = "section";
    let id = base;
    let i = 1;
    while (used.has(id)) id = `${base}-${i++}`;
    used.add(id);
    h.id = id;

    const anchor = document.createElement("a");
    anchor.className = "heading-anchor";
    anchor.href = `#${id}`;
    anchor.setAttribute("aria-label", `Permalink: ${h.textContent.trim()}`);
    anchor.appendChild(anchorIcon());
    h.prepend(anchor);
  }

  const tocNav = document.querySelector("[data-js-toc]");
  if (!tocNav || headings.length < 2) {
    // Nothing worth a TOC - hide the empty rail.
    document.querySelector(".toc")?.setAttribute("hidden", "");
    return;
  }

  // Build the list.
  const ul = document.createElement("ul");
  ul.className = "toc__list";
  for (const h of headings) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.className = "toc__link" + (h.tagName === "H3" ? " toc__link--h3" : "");
    a.href = `#${h.id}`;
    a.textContent = h.textContent.trim();
    li.appendChild(a);
    ul.appendChild(li);
  }
  tocNav.replaceChildren(ul);

  const links = [...ul.querySelectorAll(".toc__link")];
  const [activeId, setActiveId] = signal(headings[0].id);

  // Reflect the active heading onto the TOC.
  effect(() => {
    const id = activeId();
    for (const a of links) {
      if (a.getAttribute("href") === `#${id}`) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    }
  });

  // Scroll-spy: the topmost heading within the upper band is "current".
  const order = new Map(headings.map((h, i) => [h.id, i]));
  const visible = new Set();
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target.id);
        else visible.delete(e.target.id);
      }
      if (visible.size > 0) {
        let best = null;
        let bestIdx = Infinity;
        for (const id of visible) {
          const idx = order.get(id) ?? Infinity;
          if (idx < bestIdx) {
            bestIdx = idx;
            best = id;
          }
        }
        if (best) setActiveId(best);
      }
    },
    { rootMargin: "-60px 0px -70% 0px", threshold: 0 },
  );
  for (const h of headings) io.observe(h);
  onCleanup(() => io.disconnect());

  // Clicking sets the active row immediately (CSS scroll-margin handles offset).
  on(ul, "click", (e) => {
    const a = e.target.closest(".toc__link");
    if (a) setActiveId(a.getAttribute("href").slice(1));
  });
}
