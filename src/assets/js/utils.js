// Small DOM helpers shared by the site chrome.
// SVG icons are built with createElementNS (no innerHTML) so the code that
// powers these docs stays a clean example in its own right.

const NS = "http://www.w3.org/2000/svg";

function setAttrs(el, attrs) {
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
}

// makeIcon([["path", { d: "…" }], ["circle", { cx: 12, cy: 12, r: 8 }]])
export function makeIcon(shapes) {
  const svg = document.createElementNS(NS, "svg");
  setAttrs(svg, {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "2",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  });
  for (const [tag, attrs] of shapes) {
    const node = document.createElementNS(NS, tag);
    setAttrs(node, attrs);
    svg.appendChild(node);
  }
  return svg;
}

export const icons = {
  doc: [
    ["path", { d: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" }],
    ["path", { d: "M14 2v6h6" }],
  ],
  arrowRight: [["path", { d: "M5 12h14" }], ["path", { d: "M13 6l6 6-6 6" }]],
  copy: [
    ["rect", { x: 9, y: 9, width: 13, height: 13, rx: 2 }],
    ["path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" }],
  ],
  check: [["path", { d: "M20 6 9 17l-5-5" }]],
  close: [["path", { d: "M18 6 6 18" }], ["path", { d: "M6 6l12 12" }]],
};

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function visibleFocusable(container) {
  return [...container.querySelectorAll(FOCUSABLE)].filter(
    (el) => el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement,
  );
}

// Returns a cleanup that removes the trap.
export function trapFocus(container) {
  function onKey(e) {
    if (e.key !== "Tab") return;
    const items = visibleFocusable(container);
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
  container.addEventListener("keydown", onKey);
  return () => container.removeEventListener("keydown", onKey);
}

// Reference-counted scroll lock that compensates for the scrollbar width.
let lockCount = 0;
export function lockScroll() {
  if (lockCount++ > 0) return;
  const sw = window.innerWidth - document.documentElement.clientWidth;
  document.documentElement.style.overflow = "hidden";
  if (sw > 0) document.documentElement.style.paddingRight = `${sw}px`;
}
export function unlockScroll() {
  if (lockCount === 0) return;
  if (--lockCount > 0) return;
  document.documentElement.style.overflow = "";
  document.documentElement.style.paddingRight = "";
}
