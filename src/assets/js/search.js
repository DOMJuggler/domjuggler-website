// Search adapter over Harold's generated jsonData/posts.json.
// Builds the Lunr index lazily (first palette open), exposes a `searchReady`
// signal, a fuzzy `query()`, and the full doc list for the empty state.

import { signal } from "domjuggler";

const SECTION_ORDER = ["Getting started", "Concepts", "Guides", "Reference"];

const [ready, setReady] = signal(false);
const [failed, setFailed] = signal(false);
let indexPromise = null;
let idx = null;
let docs = [];
const byId = new Map();

export function searchReady() {
  return ready();
}

export function searchFailed() {
  return failed();
}

function stripHtml(html) {
  // DOMParser never executes scripts - safe way to extract text from our own HTML.
  return new DOMParser().parseFromString(html, "text/html").body.textContent || "";
}

// posts.json fileName ("core.html", "index.html") -> root-absolute clean doc URL.
export function urlFor(fileName) {
  const slug = fileName.replace(/\.html$/, "");
  return slug === "index" ? "/docs" : `/docs/${slug}`;
}

export function loadIndex() {
  if (indexPromise) return indexPromise;
  setFailed(false);
  indexPromise = fetch("/jsonData/posts.json")
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json();
    })
    .then((posts) => {
      docs = posts.map((p) => ({
        id: p.fileName,
        title: p.title || "",
        section: (p.tags && p.tags[0]) || "",
        excerpt: p.excerpt || "",
        tags: (p.tags || []).join(" "),
        body: stripHtml(p.body || ""),
        url: urlFor(p.fileName),
      }));
      docs.sort((a, b) => {
        const sa = SECTION_ORDER.indexOf(a.section);
        const sb = SECTION_ORDER.indexOf(b.section);
        return sa === sb ? a.title.localeCompare(b.title) : sa - sb;
      });
      for (const d of docs) byId.set(d.id, d);

      const lunr = globalThis.lunr;
      if (!lunr) throw new Error("lunr is not available");
      idx = lunr(function () {
        this.ref("id");
        this.field("title", { boost: 10 });
        this.field("tags", { boost: 5 });
        this.field("excerpt", { boost: 3 });
        this.field("body");
        for (const d of docs) this.add(d);
      });
      setReady(true);
    })
    .catch((err) => {
      console.error("[search] failed to build index", err);
      indexPromise = null;
      setFailed(true);
    });
  return indexPromise;
}

// Empty-state: every doc, in nav-section order.
export function allDocs() {
  return docs;
}

// Fuzzy: exact + prefix + edit-distance-1 per term, title-boosted.
export function query(q) {
  if (!idx) return [];
  // Split on anything but word characters: "data-island", "enhance()", and
  // "<template>" then match the indexed words, and no Lunr syntax gets through.
  const terms = q.trim().split(/[^\w]+/).filter(Boolean);
  if (terms.length === 0) return [];

  const lunrQuery = terms.map((t) => `${t} ${t}* ${t}~1`).join(" ");
  let hits = [];
  try {
    hits = idx.search(lunrQuery);
  } catch {
    try {
      hits = idx.search(q);
    } catch {
      hits = [];
    }
  }
  return hits.map((h) => byId.get(h.ref)).filter(Boolean);
}
