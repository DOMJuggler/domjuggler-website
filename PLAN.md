# domjuggler.com — Documentation Website Plan

> **Status:** IMPLEMENTED (2026-06-20). The site is scaffolded from
> `harold-template-docs` and fully built per this plan: monochrome design system
> (light + dark), two-colour jester logo, all docs migrated, landing + examples +
> 404 pages, and every interactive surface (theme, sidebar drawer, scroll-spy
> TOC, ⌘K command palette, copy buttons, tabs, live-demo islands) running on
> domjuggler. Verified in Chromium (no console errors; islands hydrate; palette,
> theme, drawer all work). Remaining: real deploy to Netlify + domjuggler.com DNS.
> This document is kept as the design rationale / reference.

---

## 0. TL;DR

A **static documentation site** built with three tools, each doing the one job
it is best at:

| Tool | Role | Why |
|---|---|---|
| **Harold** (`haroldjs.com`) | Static site generator — Markdown + Handlebars + SCSS → static HTML | Has a Docs template with generated nav + Lunr search; no bundler, no client router |
| **domjuggler** | **All custom UI behaviour** — enhancement + islands, loaded as a static file | Dogfooding; no UI framework; one self-contained file drops into Harold's output |
| **UI Potion** (`uipotion.com`) | Design/behaviour specs implemented into Harold's SCSS + domjuggler JS | Gives us the exact docs layout, sidebar, command palette, theme patterns as AA-grade specs |

Design: **super minimalist, monochrome** (Vercel / React Email aesthetic,
hairline borders, no accent hue), **light + dark** via the Dark/Light potion.
Jester logo as an optimized PNG (inverts in dark mode).

The headline: **"the domjuggler docs are built with domjuggler."** All custom UI
behaviour runs on domjuggler (no UI framework, no bundler) — both the proof and
the live demo.

---

## 1. Goals & Principles

1. **Dogfood domjuggler for all custom UI behaviour.** Every interactive surface
   (theme toggle, sidebar drawer, scroll-spy TOC, command palette, copy
   buttons, tabs, live demos) is built on `signal`/`effect`/`memo`/`when`/`each`
   + `enhance`/`mount` + the islands runtime — no other UI framework. (Three
   small third-party pieces remain by design: Lunr for the search index,
   highlight.js for code, and the ~5-line pre-paint theme script.)
2. **Static-first, enhancement-first.** Harold renders all HTML. domjuggler
   **enhances** server-rendered markup; it never builds page chrome from scratch
   (`mount()` is reserved for genuinely client-owned widgets). This preserves
   SEO and removes any hydration-mismatch failure mode.
3. **No bundler.** domjuggler ships as a single static file — its standalone
   build **copied once into this repo** as a committed vendor file; all custom
   behaviour ships as plain ES-module static files that import it. This matches
   Harold's "copy assets as-is" model.
4. **No client router.** Page-to-page navigation is plain static page loads.
   (domjuggler ships no router by design; for docs this is simpler and better
   for SEO.)
5. **Minimalist, beautiful, accessible (WCAG AA).** Two colors, generous
   whitespace, one strong typeface, restrained motion, full keyboard support in
   both themes.
6. **Specs come from UI Potion; implementation matches the project's own
   styling system (SCSS) and JS runtime (domjuggler).** Potions are guides, not
   code — we re-read them at implementation time and translate.

---

## 2. Architecture Overview

```
┌──────────────────────────────────────────────────────────────┐
│  BUILD TIME (Node, no bundler)                                 │
│                                                                │
│  Markdown docs ─┐                                              │
│  Handlebars     ├─► Harold ──► build/  (static HTML + CSS +    │
│  SCSS           │              jsonData/posts.json for search) │
│  static assets ─┘                                              │
│                                                                │
│  src/assets/js/domjuggler.js  (committed third-party copy)   │
└──────────────────────────────────────────────────────────────┘
                              │ deploy build/ to static host
                              ▼
┌──────────────────────────────────────────────────────────────┐
│  RUNTIME (browser, per page)                                   │
│                                                                │
│  HTML (server-rendered by Harold)                              │
│    + inline <head> theme script (pre-paint, no FOUC)           │
│    + <script type="module"> entry  ──► imports domjuggler.js   │
│         ├─ enhance() the header, sidebar, TOC, code blocks      │
│         ├─ when()/each() for command-palette + drawer           │
│         └─ islands runtime hydrates live demos (visible/idle)   │
└──────────────────────────────────────────────────────────────┘
```

**One domjuggler instance per page** (module-singleton reactive graph — see
domjuggler `docs/architecture.md`). We load exactly one copy: the vendored
standalone file, referenced via an import map that points `domjuggler` **and its
subpaths** at that one file (§9.1) — so every module shares the same instance.

---

## 3. Tech Stack & Hard Constraints

- **Generator:** Harold (`harold-scripts`), config in `.haroldrc` / `.haroldrc.yml`.
- **Templating:** Handlebars (layouts, pages, partials, helpers
  `relativePath` / `formatDate` / `postsList` / `responsiveImg` / `hostDirName`).
- **Styles:** SCSS compiled by Harold (Dart Sass + PostCSS autoprefixer +
  minify). Main files no underscore; partials `_prefixed`.
- **Custom UI JS:** domjuggler **only**, authored as static ES modules in
  `src/assets/js/`, copied verbatim to `build/assets/js/`. The only
  non-domjuggler scripts are the two vendored libs (`lunr.js`, `highlight.js`).
- **domjuggler:** a **committed vendor file** — the standalone build copied
  once into `src/assets/js/domjuggler.js` and committed to this repo, like any
  vendored script (e.g. `lunr.js`). No npm dependency, no `node_modules`,
  no build step; update by re-copying on a new release (§14).
- **Search:** Lunr over Harold's generated `jsonData/posts.json`.
- **Syntax highlighting:** self-hosted **highlight.js** (the template's tool,
  de-CDN'd) with light+dark themes; build-time Shiki only if a Harold hook
  exists (§10.6). A highlighter, not a framework.
- **Node:** Harold's required version (verify against Harold's `package.json`).

**Hard rules inherited from Harold (do not violate):**
- Never edit `build/` (auto-generated).
- Every Markdown file needs front matter: `layout`, `title`, `publicationDate`
  (this is a real constraint for docs — see §6.2).
- Always link with `{{relativePath '...'}}` **in Handlebars templates**; never
  hardcode absolute paths. (Markdown bodies can't use the helper — use clean
  site-relative links there, §4.2.)
- Partials: kebab-case, **no** underscore prefix.
- SCSS partials: underscore prefix, never compiled directly.

**Hard rules inherited from domjuggler:**
- Enhancement-first: `enhance()` over existing HTML; `mount()` only for
  client-owned containers.
- One instance per page; do not mix the standalone build with a CDN copy.
- `each()`'s `render(item, index, key)` **`index` is a creation-time snapshot**
  and does not track reorders — for the command palette's highlighted row, track
  a separate `activeIndex`/`activeId` signal keyed by command id, never the
  render `index`. (This is pinned by tests in the library.)
- `attr()`/`prop()` are generic write sinks — never bind untrusted values to
  sink-like names (not a concern for our own content, but keep islands' module
  `resolve` on an explicit allowlist).
- **ARIA states bind as strings.** `attr()` *removes* an attribute on boolean
  `false`, so `aria-expanded`/`aria-hidden`/`aria-selected` must bind
  `'true'|'false'` (e.g. `() => String(open())`), never a raw boolean — otherwise
  the state silently vanishes. (Per domjuggler's `dom.md`.)

---

## 4. Information Architecture

### 4.1 Sitemap

```
/                       Landing page (.hbs)     — hero, value prop, live demo, quick start
/docs                   Docs home / overview    — from src/docs/index.md
/docs/getting-started
/docs/browser-without-bundler
/docs/dom
/docs/core
/docs/lifecycle-and-cleanup
/docs/islands
/docs/recipes
/docs/api               API reference
/docs/architecture
/docs/technical-tutorial
/docs/technical-deep-dive
/examples               Examples gallery        — live, islands-hydrated demos
/404                    Not found
```

**URL strategy — clean URLs, no trailing slash (uiPotion-style).** Harold may
emit `.html` files and `.html` links (`build/docs/core.html`). The **canonical
form is extensionless, no trailing slash** — `/docs/core` (matching uiPotion).
We canonicalize with a **`src/statics/_redirects`** file (Netlify) that 301s
`.html` (and slash variants) to the clean path; **canonical tags and the sitemap
are authored directly in the clean form**, while Harold-generated nav /
`postsList` links may stay `.html` (the redirect fixes them). Example
`_redirects`:

```
/docs/core.html      /docs/core              301!
/docs/index.html     /docs                   301!
/index.html          /                       301!
/*                   /404.html               404
```

For v1 the docs page count is tiny, so `_redirects` is **hand-maintained**; add
`scripts/generate-redirects.mjs` if the page set grows. The Phase 1 spike
verifies the chosen shape end-to-end (§16).

### 4.2 Content source mapping

The hard content already exists and is accurate — it is the domjuggler repo's
`docs/*.md`. The migration is mechanical:

| Source (domjuggler repo) | Destination (this site) |
|---|---|
| `docs/README.md` | `/docs/` — as `src/docs/index.md` (see note) |
| `docs/getting-started.md` | `/docs/getting-started/` |
| `docs/browser-without-bundler.md` | `/docs/browser-without-bundler/` |
| `docs/dom.md` | `/docs/dom/` |
| `docs/core.md` | `/docs/core/` |
| `docs/lifecycle-and-cleanup.md` | `/docs/lifecycle-and-cleanup/` |
| `docs/islands.md` | `/docs/islands/` |
| `docs/recipes.md` | `/docs/recipes/` |
| `docs/api.md` | `/docs/api/` |
| `docs/architecture.md` | `/docs/architecture/` |
| `docs/technical-tutorial.md` | `/docs/technical-tutorial/` |
| `docs/technical-deep-dive.md` | `/docs/technical-deep-dive/` |

Migration adds Harold front matter (`layout: 'docs'`, `title`,
`publicationDate`, the section `tags`) and rewrites intra-doc links to
**site-relative clean URLs** (e.g. `/docs/core/`). The **overview**
(`docs/README.md`) becomes **`src/docs/index.md`** so Harold emits
`docs/index.html`, served at `/docs/`; the build spike must confirm Harold maps
`index.md` that way — otherwise it lands at `/docs/overview` and `/docs/` becomes
a small `pages/docs.hbs` landing. Note: `relativePath` is a **Handlebars** helper
for `.hbs` templates — it does **not** run inside Markdown bodies, so `.md` links
are plain `[text](/docs/...)`; **verify with the build spike** (§16) before bulk
migration. **Decided:** the two repos are separate, so
we **duplicate the docs into this repo** — copy each `docs/*.md` body in, add
front matter once, and **re-copy bodies on bigger library doc changes** (manual;
the library already follows a "sync docs after changes" discipline). No
build-time coupling. An optional `scripts/sync-docs.mjs` could automate the body
copy later, but manual is fine to start.

### 4.3 Sidebar navigation tree (the docs nav)

Grouped, ordered, multi-level — per the Documentation potion:

```
GETTING STARTED
  Overview                   /docs
  Getting started            /docs/getting-started
  Browser without a bundler  /docs/browser-without-bundler
CONCEPTS
  Core reactivity            /docs/core
  DOM guide                  /docs/dom
  Lifecycle & cleanup        /docs/lifecycle-and-cleanup
  Islands                    /docs/islands
GUIDES
  Recipes                    /docs/recipes
  Examples                   /examples
REFERENCE
  API reference              /docs/api
  Architecture               /docs/architecture
INTERNALS
  Technical tutorial         /docs/technical-tutorial
  Technical deep dive        /docs/technical-deep-dive
```

**How the nav is produced** (resolved — this is what the template does):
`partials/docs-sidebar-left.hbs` hand-authors the **section headers** and, under
each, calls `{{postsList byTagName='<section>' noTags noExcerpt noDate
noReadMoreButton}}`. So **a doc's section = its front-matter `tags`**, and the
per-section list is generated by Harold's `postsList`. Two consequences to
design around:

- **Section = tag.** Give each doc a single section tag (e.g. `tags: ['Concepts']`).
- **Order within a section = `publicationDate`, newest first** (there is no
  `order` field; `postsList` sorts by date). To order docs inside a section,
  assign `publicationDate` so the desired top-to-bottom order is
  newest-to-oldest (§6.2). If that hand-tuning is too fiddly for a section,
  replace that section's `postsList` with an explicit hand-written `<a>` list in
  `docs-sidebar-left.hbs` — still Harold-native.
- **`postsList` `.html` links are fine.** It (and prev/next) emit `<page>.html`
  hrefs; `_redirects` (§4.1) 301s them to the clean form, so we don't post-process
  Harold's generated nav links. (This removes the earlier "strip `.html`
  everywhere" contradiction.)

---

## 5. Harold Project Structure

### 5.0 Start from the official docs template (`harold-template-docs`)

**Don't hand-build the Harold project — scaffold the official docs template and
adapt it.** It already ships the exact docs shell we want; we strip its demo
content and replace its client JS with domjuggler. Verified against
`harold-js/harold-template-docs`:

```bash
# create-harold-app wants a fresh dir, but domjuggler_website/ already exists
# (this PLAN.md + the vendored domjuggler.js). So scaffold to a temp dir and
# move its files into the existing repo:
npm init harold-app@latest dj-scaffold -t docs   # then copy ALL contents incl. dotfiles: cp -a dj-scaffold/. domjuggler_website/
```

**What the template gives us:**

- **Config is `.haroldrc`** (not `.haroldrc.json`):
  `{ mdFilesDirName: 'docs', mdFilesLayoutsDirName: 'docs-layouts' }` — docs
  Markdown lives in **`docs/`**, layouts in **`docs-layouts/`**, layout name
  `'docs'`. (Resolves §17.4 — no `posts/` rename.)
- **Layout** `docs-layouts/docs.hbs`: header + left sidebar + `.docs-content`
  (`<h1>{{title}}</h1>{{{content}}}`) + right "Contents" sidebar (**JS-injected**)
  + footer.
- **Sidebar nav** `partials/docs-sidebar-left.hbs`: **hand-authored section
  headers** + `{{postsList byTagName='<section>' noTags noExcerpt noDate
  noReadMoreButton}}` per section (§4.3).
- **Search:** `lunr.js` + `assets/js/harold.js` (builds a Lunr index from
  `jsonData/posts.json`, exposes `harold.search()`) + `harold-search.js`
  (overlay UI) + `partials/search-overlay.hbs` (§12).
- **TOC + scroll-spy + heading anchors + active-link + mobile sidebar toggle:**
  all in `assets/js/harold-docs.js` (§10.3).
- **Highlighting:** client-side **highlight.js 10.7.2 via unpkg CDN**,
  `stackoverflow-light` only (§10.6).
- **Fonts:** Poppins via Google Fonts. **Icons:** css.gg classes (`gg-search`,
  `gg-menu`, `gg-link`, …).
- **Theming:** compile-time **SCSS `$variables`** (`styles/_variables.scss`),
  light only — **no dark mode** (we add it).
- **No `package.json` in the template repo** — `create-harold-app` generates it
  with `harold-scripts` wiring.

**What we change (the domjuggler-ification):**

| Template file | Our replacement |
|---|---|
| `harold-docs.js` (TOC, scroll-spy, anchors, sidebar toggle, active link) | `toc.js` + `sidebar.js` (domjuggler; scroll→IntersectionObserver) |
| `harold-search.js` (search overlay UI) | `command-palette.js` (domjuggler `when`/`each`) — search data from our own `search.js` (§12) |
| `harold-main-menu.js`, `harold-scroll-top.js` | folded into domjuggler `main.js` + header/go-top enhancers |
| `harold.js` (async `harold.search()` global) | **replaced** by our `search.js` adapter — readiness signal + grouped results (§12) |
| `lunr.js` | **keep** (self-hosted; the search index engine) |
| Poppins / Google Fonts | system-stack or self-hosted (minimalism) |
| `_variables.scss` (SCSS vars, light only) | CSS custom properties + `[data-theme]` for dark/light (§7–8) |
| highlight.js CDN, light only | self-hosted hljs + light **and** dark themes that flip with `data-theme` (§10.6) |
| demo `docs/*.md`, demo home/about | migrated docs + landing (§4, §6) |

The tree below is that scaffold, adapted (paths shown with a `src/` prefix per
the cursor-kit — see the caveat under it):

```
domjuggler_website/
├── .haroldrc                     # Harold config (mdFilesDirName: 'docs', …)
├── package.json                  # harold-scripts (Harold tooling only)
├── PLAN.md                       # this document
├── README.md                     # contributor notes (later)
├── src/
│   ├── docs/                     # docs Markdown (one .md per page)  [mdFilesDirName: 'docs']
│   │   ├── index.md             # overview → /docs/  (spike-confirm index.md mapping)
│   │   ├── getting-started.md
│   │   ├── core.md
│   │   ├── dom.md
│   │   ├── ... (one per §4.2 row)
│   ├── docs-layouts/             # layouts that wrap Markdown  [mdFilesLayoutsDirName]
│   │   └── docs.hbs              # the docs layout (front matter layout: 'docs')
│   ├── pages/                    # Handlebars pages (no Markdown body)
│   │   ├── index.hbs             # landing page
│   │   ├── examples.hbs          # examples gallery
│   │   └── 404.hbs
│   ├── partials/                 # kebab-case, NO underscore
│   │   ├── head.hbs              # <head>, meta, theme inline script, import map
│   │   ├── header.hbs            # sticky top bar (logo, search trigger, theme, GitHub)
│   │   ├── footer.hbs            # footer + script entry tag
│   │   ├── docs-sidebar-left.hbs # nav: section headers + postsList byTagName
│   │   ├── search-overlay.hbs    # search/command-palette dialog markup
│   │   ├── main-menu-overlay.hbs # mobile menu (from template)
│   │   ├── toc.hbs               # "On this page" container (filled by JS)
│   │   ├── command-palette.hbs   # palette dialog markup (enhanced by JS)
│   │   ├── breadcrumbs.hbs
│   │   ├── prev-next.hbs
│   │   ├── callout.hbs           # info/warning/tip/danger
│   │   └── code-block.hbs        # <pre> + copy button shell (if not via md)
│   ├── styles/                   # SCSS
│   │   ├── main.scss             # entry (no underscore)
│   │   ├── _tokens.scss          # design tokens (light + dark custom props)
│   │   ├── _reset.scss
│   │   ├── _typography.scss
│   │   ├── _layout.scss          # doc grid: 260px / 1fr / 220px
│   │   ├── _header.scss
│   │   ├── _sidebar.scss
│   │   ├── _toc.scss
│   │   ├── _command-palette.scss
│   │   ├── _code.scss            # code blocks + copy button + highlight theme
│   │   ├── _callouts.scss
│   │   ├── _tabs.scss
│   │   ├── _landing.scss
│   │   └── _utilities.scss       # .sr-only, focus-visible ring, etc.
│   ├── assets/
│   │   ├── js/                   # client JS: our ES modules + 3 vendored libs
│   │   │   ├── domjuggler.js     # vendored standalone build (committed, third-party)
│   │   │   ├── lunr.js           # vendored Lunr (classic global `lunr`)
│   │   │   ├── highlight.js      # vendored highlight.js (classic global `hljs`)
│   │   │   ├── main.js           # entry: wires every enhancer + island runtime
│   │   │   ├── theme.js          # dark/light toggle (post-paint)
│   │   │   ├── sidebar.js        # mobile drawer + collapsible groups
│   │   │   ├── toc.js            # scroll-spy "on this page"
│   │   │   ├── command-palette.js# ⌘K palette (domjuggler when/each)
│   │   │   ├── search.js         # Lunr index + searchReady signal (§12)
│   │   │   ├── code-copy.js      # copy-to-clipboard on <pre>
│   │   │   ├── tabs.js           # tabbed code/examples
│   │   │   └── islands/          # live-demo island modules
│   │   │       ├── counter.js
│   │   │       ├── reactive-bindings.js
│   │   │       └── ... (adapted from library examples/)
│   │   └── img/
│   │       ├── logo.png          # jester mark (optimized; inverts in dark)
│   │       └── favicon-*.png     # 16/32/180 + site.webmanifest
│   ├── statics/                  # copied to build/ root
│   │   ├── _redirects            # Netlify URL canonicalization (§4.1)
│   │   ├── robots.txt
│   │   └── sitemap.xml (or generated)
│   └── jsonData/
│       └── posts.json            # AUTO-generated by Harold (search index)
└── build/                        # AUTO-generated, never edited, gitignored
```

> **Layout note:** we use the **`src/` layout** — what uiPotion (same author,
> same Harold stack, in production) uses, with config **`.haroldrc.yml`** (YAML)
> and `harold-scripts ^1.4.x`. The older `harold-template-docs` repo is laid out
> root-level (no `src/`); when adapting it, place files under `src/` to match the
> current convention, and confirm the exact layout the scaffold emits. Config may
> be `.haroldrc` (JSON5) or `.haroldrc.yml` (YAML) — same keys. The template also
> ships `lunr.js` (kept) and `harold.js` + the other `harold-*.js` behaviour
> files (replaced — §5.0/§12).

### 5.1 `.haroldrc` (the template's config)

The template ships a minimal **`.haroldrc`** (JSON5-style, unquoted keys):

```
{
  mdFilesDirName: 'docs',
  mdFilesLayoutsDirName: 'docs-layouts'
}
```

Other keys (`outputDirName`, `hostDirName`, `minifyCss`, `minifyHtml`) keep
their defaults; add them only to override. `hostDirName` matters only for
sub-path hosting.

### 5.2 Build pipeline (Harold order, unchanged)

1. prepare dirs → 2. copy `src/assets` → `build/assets` (this is how
domjuggler.js + custom JS ship) → 3. register helpers → 4. register partials →
5. render Markdown+layout → HTML → 6. SCSS → CSS → 7. render pages → 8. copy
`jsonData/posts.json` → 9. copy statics.

### 5.3 Commands

```bash
# one-time scaffold (generates package.json + harold-scripts). create-harold-app
# needs a fresh dir, so scaffold to a temp dir, then copy ALL contents — INCLUDING
# dotfiles (.haroldrc, .gitignore) — into the existing domjuggler_website/ repo,
# e.g. `cp -a dj-scaffold/. domjuggler_website/`:
npm init harold-app@latest dj-scaffold -t docs

harold-scripts build     # full static build into build/
harold-scripts start     # build + dev server (localhost:3000) + watch
```

`domjuggler.js` is vendored in `assets/js/` (committed), so there is no install
or build step for it — Harold just copies it into `build/assets/js/`.

---

## 6. Content Model

### 6.1 A docs page (Markdown + front matter)

```markdown
---
layout: 'docs'                  # the template's docs layout
title: 'Core reactivity'
publicationDate: '2026-06-12'   # REQUIRED — also the sidebar sort key (§6.2)
tags:
  - Concepts                    # = the sidebar section this doc appears under
excerpt: 'signal, memo, effect, batch, root, onCleanup, untrack.'
ogTitle: 'domjuggler — Core reactivity'
ogDescription: 'Fine-grained reactive primitives.'
ogUrl: 'https://domjuggler.com/docs/core'
---

Body markdown (migrated verbatim from the library's docs/core.md) …
```

The template's `head.hbs` reads `og*` / `twitter*` front-matter for social
cards, so set them per page (or default them in `head.hbs`).

### 6.2 The `publicationDate` constraint (it's also the sidebar sort key)

Harold **requires** `publicationDate` on every Markdown file, and the template's
`postsList`-based sidebar **sorts each section by it, newest first**. So the date
does double duty: the field Harold demands *and* the control for **sidebar order
within a section**. Practically: give each doc a date so the order you want
top-to-bottom is newest-to-oldest within its section (e.g. in *Concepts*, date
"Core" later than "DOM" if Core should sit above). Surface it as a discreet
"Last updated" line via `{{formatDate date=publicationDate format='mmmm d,
yyyy'}}`. If hand-tuning dates feels too hacky for a section, swap that section's
`postsList` for an explicit `<a>` list (§4.3).

### 6.3 The `docs.hbs` layout (shape)

```handlebars
{{> head title=title description=excerpt}}
<div class="doc-shell">
  {{> header}}
  <div class="doc-grid">
    {{> docs-sidebar-left}}
    <main id="main-content" class="doc-main">
      {{> breadcrumbs}}
      <article class="prose">
        <h1>{{title}}</h1>
        {{{content}}}
      </article>
      {{> prev-next}}
    </main>
    {{> toc}}
  </div>
  {{> footer}}
  {{> command-palette}}
</div>
```

### 6.4 Search index

Harold auto-generates `jsonData/posts.json` (`fileName`, `title`, `body`, `excerpt`, `tags`).
That **is** the Lunr corpus. The command palette and any inline search read it.
No extra indexing step.

---

## 7. Design System — Minimalist Monochrome

Grounded in the **Documentation** potion (type scale, spacing, breakpoints) and
the **Dark/Light Mode** potion (token model). Brand: the black jester mask →
**ink-on-paper**, playful only in the mark, restrained everywhere else.

### 7.1 Color — monochrome, Vercel / React Email aesthetic (no accent hue)

**Decided:** monochrome black-and-white with **hairline borders and subtle
alpha hovers** — the Vercel / React Email look (also how uiPotion's own styles
read: `#000` bg, `#1a1a1a` hairline borders, `rgba(255,255,255,.08)` hovers).
**No pink, no colored accent.** Tokens are CSS custom properties on `:root`
(light) + `[data-theme="dark"]`.

**Light**
| Token | Value | Use |
|---|---|---|
| `--color-bg` | `#FFFFFF` | page background |
| `--color-surface` | `#FAFAFA` | sidebar, code, cards |
| `--color-text` | `#171717` | body text |
| `--color-text-strong` | `#000000` | headings |
| `--color-text-muted` | `#666666` | secondary, nav labels |
| `--color-border` | `#EAEAEA` | hairline dividers |
| `--color-hover` | `rgba(0,0,0,0.05)` | hover surfaces |
| `--color-accent` | `var(--color-text-strong)` | links/active = ink |

**Dark**
| Token | Value |
|---|---|
| `--color-bg` | `#000000` |
| `--color-surface` | `#0A0A0A` |
| `--color-text` | `#EDEDED` |
| `--color-text-strong` | `#FFFFFF` |
| `--color-text-muted` | `#888888` |
| `--color-border` | `#1A1A1A` |
| `--color-hover` | `rgba(255,255,255,0.08)` |
| `--color-accent` | `var(--color-text-strong)` |

Links/active read through **weight, a 1px underline, and a hairline/tint** —
never hue. `--color-accent` stays a single switch if you ever want one restrained
accent later. All pairs target **WCAG AA (4.5:1)** in both themes (contrast
audit is a build checklist item).

### 7.2 Typography

**Decided: a nice modern system stack** (no web-font request — fastest, most
minimal):

```
--font-sans: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
             Helvetica, Arial, sans-serif;
--font-mono: ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas,
             'Liberation Mono', monospace;
```

Scale (per the documentation potion): body 16px / line-height 1.6–1.8 / measure
65–75ch; H1 30–36px bold · H2 22–26px semibold · H3 18–20px semibold (auto
anchor links); sidebar 14px · uppercase 12–13px section headers · TOC 13–14px ·
code 13–14px mono.

**Optional upgrade to match Vercel/uiPotion exactly:** self-host **Inter** (or
Geist) as `--font-sans` — a one-line swap. uiPotion loads Inter from Google
Fonts; we'd **self-host** it instead (keeps the no-CDN, offline-friendly stance).
System stack is the default unless you want that pixel-match.

### 7.3 Spacing, layout, motion

- Doc grid (desktop ≥1280px): `grid-template-columns: 260px minmax(0,1fr) 220px`.
- Header 60px sticky; content max ~768px centered; sidebar/TOC independent scroll.
- Motion: drawer 300ms `cubic-bezier(0.4,0,0.2,1)`, backdrop 200ms, chevron/expand
  180ms, scroll-spy highlight 150ms. **All gated behind
  `prefers-reduced-motion`** (instant theme switch, no color animation).

### 7.4 Logo & favicon

**Decided: use the PNG for now** (no SVG yet; the source image is large/hi-res).

- **Optimize the big PNG into web sizes:** a small header logo (~32–40px tall,
  @2x) + a favicon set (16/32/180 + `site.webmanifest`, as uiPotion does) — don't
  ship the full-size image on every page.
- **Dark mode:** the mark is black, so under `[data-theme="dark"]` apply
  `filter: invert(1)` — which needs a **transparent-background** PNG (a
  white-background image would invert to a black box). Action item: confirm /
  produce a transparent-bg crop, or a second white PNG.
- **Later:** trace it into a `currentColor` SVG (auto-themes, sharper, tiny) —
  deferred, not needed for v1.

---

## 8. Theming (Dark / Light) — per the Dark/Light potion

- **Storage:** `localStorage` key `"theme"` ∈ `{light, dark, system}`.
- **Resolution:** user override → `prefers-color-scheme` → light fallback.
- **Applied as:** `data-theme="light|dark"` on `<html>`; SCSS targets
  `[data-theme="dark"]` to flip the §7.1 tokens.
- **`<meta name="color-scheme" content="dark light">`** in `head.hbs` (native
  controls/scrollbars follow).
- **FOUC prevention (critical):** a tiny **blocking inline script in `<head>`**,
  *before* any CSS/paint, sets `data-theme` from storage/system. This is the one
  piece of JS that **cannot** be a domjuggler module (it must run pre-paint,
  pre-module). It is ~5 lines and does nothing but set the attribute:

  ```html
  <script>
    (function () {
      try {
        var t = localStorage.getItem('theme');
        var d = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', t === 'light' || t === 'dark' ? t : d);
      } catch (e) {
        document.documentElement.setAttribute('data-theme', 'light');
      }
    })();
  </script>
  ```

- **Toggle (post-paint) is domjuggler** (`theme.js`, §9): a `signal('theme')`,
  an `effect` that writes `data-theme` + persists to `localStorage`, and an
  `on()` click on the header button cycling light → dark → system. The effect
  also listens to `matchMedia('(prefers-color-scheme: dark)')` changes while in
  `system` mode (registered with `onCleanup`).

---

## 9. domjuggler JS Architecture (the core of the build)

### 9.1 Loading model

`head.hbs` declares an **import map** that maps **every** public domjuggler
specifier — bare `"domjuggler"` plus the subpaths `domjuggler/core`,
`domjuggler/dom`, `domjuggler/islands` — to the **single** committed vendor file
`src/assets/js/domjuggler.js`. The standalone build exports the full surface, so
all four resolve to one file → one instance. This is required because the adapted
library examples import subpaths (e.g. `import { signal } from 'domjuggler/core'`),
and matches domjuggler's own no-bundler guide.

```html
<script type="importmap">
{
  "imports": {
    "domjuggler": "{{relativePath 'assets/js/domjuggler.js'}}",
    "domjuggler/core": "{{relativePath 'assets/js/domjuggler.js'}}",
    "domjuggler/dom": "{{relativePath 'assets/js/domjuggler.js'}}",
    "domjuggler/islands": "{{relativePath 'assets/js/domjuggler.js'}}"
  }
}
</script>
```

`footer.hbs` loads the two **classic** third-party libs first (they expose
globals, as the template does), then the one ES-module entry:

```html
<!-- classic globals: lunr.js → `lunr`, highlight.js → `hljs` (in the footer, so non-blocking enough) -->
<script src="{{relativePath 'assets/js/lunr.js'}}" defer></script>
<script src="{{relativePath 'assets/js/highlight.js'}}"></script>
<script>hljs.highlightAll();</script>
<!-- ES-module entry (resolves bare specifiers via the import map above) -->
<script type="module" src="{{relativePath 'assets/js/main.js'}}"></script>
```

- **`search.js`** consumes the global `lunr` and builds its index **lazily**
  (first palette open). It **guards for readiness**: if `globalThis.lunr` isn't
  defined yet it waits (retry on a microtask / `window.load`) before building —
  so `defer` on `lunr.js` is safe. (Or simply drop `defer` from `lunr.js`.)
- **Highlighting** runs once via `hljs.highlightAll()` right after the hljs
  script (the template's pattern; or call it from `main.js` if you defer hljs).
- **`main.js`** imports the domjuggler behaviours and wires them against the
  server-rendered DOM — **one instance per page**, every module
  `import { signal, enhance, when, each, … } from "domjuggler"`.

(Import maps are evergreen-only; an inline fallback note is in §18.)

### 9.2 Enhance vs. islands — the boundary

| Behaviour | Mechanism | Rationale |
|---|---|---|
| Header (theme, search trigger, GitHub) | `enhance(header)` | always present, cheap |
| Sidebar drawer + collapsible groups | `enhance(sidebar)` | always present |
| Scroll-spy TOC | `enhance(main)` + `IntersectionObserver` | needs the rendered article |
| Command palette | `enhance(paletteRoot)` + `when`/`each` | global, keyboard-driven |
| Code copy buttons | `enhance` per `<pre>` (or one delegated listener) | many, cheap |
| Tabs | `enhance` per `.tabs` | local |
| **Live demos** | **islands** (`data-island`, hydrate `visible`/`idle`) | self-contained, lazy, the dogfood showcase |

`mount()` is used **only** inside demo islands that own their container; never
for page chrome.

### 9.3 Ownership & cleanup discipline

Each behaviour runs inside an `enhance()`/island scope so its effects,
listeners, observers, and timers are torn down by the owner tree. Every
non-domjuggler resource (IntersectionObserver, matchMedia listener, focus-trap
keydown handler, body-scroll-lock, setTimeout) is registered with `onCleanup`.
This makes SPA-style page transitions safe later if ever wanted, and keeps the
demos leak-free (the library's own leak tests model exactly this).

### 9.4 Per-file responsibilities (all in `src/assets/js/`)

- **`main.js`** — entry. Finds chrome (`enhance` header/sidebar/toc/palette),
  attaches code-copy + tabs, and creates the **island runtime**
  (`createIslandRuntime({ resolve })`). `resolve` is an **explicit allowlist
  object map** (not an interpolated import path — per domjuggler's SECURITY.md),
  e.g. `{ counter: () => import('./islands/counter.js'), 'lazy-panel': () =>
  import('./islands/lazy-panel.js') }`; unknown names throw. Then `runtime.start()`.
- **`theme.js`** — §8 toggle (signal + effect + matchMedia, post-paint).
- **`sidebar.js`** — §10.1 (drawer open/close signal, collapsible-group
  `expanded` set, focus trap, scroll lock, Escape/backdrop/resize close).
- **`toc.js`** — §10.3 (active-heading signal driven by IntersectionObserver;
  `effect` toggles `aria-current` + active class on TOC links; smooth-scroll).
- **`search.js`** — loads `jsonData/posts.json`, builds the Lunr index once,
  exposes a `searchReady` signal + a grouped `query(q)` (the §12 adapter).
- **`command-palette.js`** — §10.4 (the most complex; `search.js` + `searchReady`
  → `memo` → `when` open + `each` results; full keyboard model; the `each`-index
  rule).
- **`code-copy.js`** — §10.5 (clipboard write + transient "Copied!" signal).
- **`tabs.js`** — §10.7 (active-tab signal + `aria-selected`/panel visibility).
- **`islands/*.js`** — live demos adapted from the library's `examples/`.

### 9.5 Potion state-models → domjuggler primitives (translation key)

The potions specify state shapes (e.g. command palette's `{ open, query,
filteredCommands, activeCommandId, pointerMoved, … }`). Translation rule:

- each potion state field → a `signal`
- derived/filtered data (e.g. fuzzy results) → a `memo`
- DOM reflection (classes, `aria-*`, visibility) → an `effect` / binding
  (`classList`, `attr`, `text`) or a `when`/`each` region
- side effects (observers, listeners, locks) → created in the scope, released
  via `onCleanup`

This is a clean, mechanical mapping — no framework features are missing.

---

## 10. Component / Behaviour Specs (potion-driven)

Each maps a UI Potion spec onto SCSS + domjuggler. Re-read the linked potion at
implementation time (§19).

### 10.1 Sidebar + mobile drawer — *Sidebar Navigation* potion
- Desktop ≥1024px: fixed 260px column, independent scroll, active link
  `aria-current="page"` + left-border tint, auto-expand the group of the active
  page, auto-scroll active link into view on load.
- Collapsible groups: disclosure buttons with `aria-expanded`/`aria-controls`;
  multiple open allowed; `expandedGroupIds` as a `signal<Set>`; 180ms chevron.
- Mobile <1024px: off-canvas drawer `role="dialog" aria-modal="true"`, backdrop,
  **focus trap**, **body scroll lock**, close on Escape / backdrop / nav-click /
  resize-to-desktop; **focus restored** to the hamburger.
- domjuggler: `signal mobileOpen`, `effect` toggles classes + `aria-hidden` on
  background + lock; keydown/focus-trap handler registered with `onCleanup`.

### 10.2 Header / top bar — *Navigation Bar* potion
- Sticky 60px: logo (links home), optional top nav, **search trigger** with a
  `⌘K` badge (`aria-keyshortcuts="Meta+K"`), theme toggle, GitHub link,
  mobile hamburger. All icon-only buttons get `aria-label`.

### 10.3 "On this page" TOC + scroll-spy — *Documentation* potion
- The template already builds this in `harold-docs.js`: it slugifies each
  heading, **wraps it with an anchor**, populates the right `.docs-sidebar-right`
  "Contents" list, and scroll-spies via a `scroll` + `requestAnimationFrame`
  loop. **We port that into a domjuggler `toc.js`** and **upgrade scroll-spy to
  IntersectionObserver** (root margin `-60px 0px -70% 0px`; single active
  heading; `effect` reflects the active id to `aria-current` + class). Keep its
  slugify/anchor scheme so existing `#hash` links resolve.
- Click = smooth scroll with `scroll-margin-top`; URL hash updated without reload.
- Right column ≥1280px; hidden on tablet; inline disclosure on mobile.

### 10.4 Command palette — *Command Palette* potion (★ centerpiece)
- Open on ⌘K/Ctrl+K (global `keydown` on `document`, `preventDefault`), plus the
  header trigger; `role="dialog" aria-modal="true"`, backdrop, centered panel
  (mobile full-screen takeover).
- **State (signals):** `open`, `query`, `activeId`, `pointerMoved`, plus
  **`searchReady`** (the index loads async — §12). **`results` = memo** over
  `query` + `searchReady`. **Open-state contract:** first open shows a brief
  **loading** row until `searchReady` flips true, then results (grouped by
  section in stable render order — §12); an empty query shows recents/suggested.
- **Render:** `when(open)` mounts the dialog; `each(results, r => r.fileName, …)`
  renders rows — the **row key is `fileName`** (the results' unique id, = the
  Lunr ref). **The highlighted row compares `activeId` (which holds that
  `fileName`) to the row key — NOT `each`'s render `index`** (creation-time, would
  mis-highlight after filtering; the exact behaviour the library's new tests pin).
- **Keyboard:** Arrow up/down walk **visual** order (skip disabled), Enter
  navigates (full page load to the doc's **clean** URL — `fileName` with `.html`
  stripped, §12), Escape clears-then-closes; Tab trapped; `aria-activedescendant`
  on the input; `aria-live="polite"` result count.
- **Pointer-moved flag:** set false on arrow keys, true on real `pointermove`,
  so `scrollIntoView` doesn't trigger a spurious `mouseenter` that fights the
  keyboard selection.
- **Focus** moves to input on open, restored to trigger on close (`onCleanup`).
- **Mobile:** full-screen takeover with a **visible close button** in the search
  row — touch devices have no Escape, so the potion requires it.
- Reuses the *Modal Dialog* potion for the focus-trap/backdrop base.

### 10.5 Code blocks: copy button
- `enhance` each `<pre>` (or one delegated `click` on the content region):
  `navigator.clipboard.writeText(code)`, then a transient `copied` signal flips
  the label to "Copied!" for ~1.5s via `setTimeout` + `onCleanup`.
- Button is real markup with `aria-label="Copy code"`.

### 10.6 Syntax highlighting — *(template uses highlight.js; we self-host + theme it)*
- **Template today:** client-side **highlight.js 10.7.2 from unpkg**
  (`hljs.highlightAll()` in the footer), `stackoverflow-light` theme **only** —
  so code is unstyled in dark mode and it's a third-party CDN request. Markdown
  fences already emit `<pre><code class="language-…">`, which hljs targets.
- **We do (recommended):** keep highlight.js (a highlighter, not a framework) but
  **self-host** it (no CDN; bump to v11) and ship **both** a light and a dark
  hljs theme switched by `[data-theme]`. hljs runs once on load — fine as a small
  static script or called from `main.js`.
- **Alternative:** build-time highlighting (Shiki/Prism) for zero client JS —
  only if Harold's Markdown pipeline exposes a highlight hook (unconfirmed), so
  self-hosted hljs is the safe default. (Resolves §17.6.)

### 10.7 Tabs — *Tabs* potion
- For "npm / pnpm / yarn" install blocks and multi-file examples.
- `enhance(.tabs)`: `activeTab` signal, `aria-selected` + `tabindex` roving,
  Left/Right/Home/End keys, panel visibility via `when`/`attr`.

### 10.8 Callouts / admonitions
- info / warning / tip / danger as a `callout.hbs` partial + `_callouts.scss`
  (type-specific tinted bg). Authored in Markdown via a simple convention
  (blockquote class or a partial include). Static, no JS.

### 10.9 Prev / next + breadcrumbs
- Derived from the nav order (§4.3). Static partials. Breadcrumbs = ordered list,
  current item not a link, `aria-current="page"`.

### 10.10 Live demos / examples — islands (**styled, not bare logic**)
- Each demo is `<section data-island="counter" data-client="visible">…</section>`
  with server-rendered fallback markup; the island module hydrates it on
  visibility. Source adapted from the library's `examples/`.
- **Placement:** island markers in **`.hbs`** (or a partial) pass through
  untouched — the safe default. If a demo wrapper lives inside **Markdown**,
  confirm Harold's Markdown sanitizer preserves `data-island` / `data-client` /
  `data-props` / `data-media` (verify in the Phase 1 spike); otherwise author the
  wrappers in `.hbs`.
- **Pick the most representative examples** (start with **counter**,
  **reactive-bindings**, **dynamic-list**; plus **async-data** and a **lazy
  island** to showcase activation strategies).
- **Give each a polished UI.** The library's `examples/` are logic-only and
  unstyled; here every demo gets real design-system styling (buttons, inputs,
  cards, tabs per the relevant UI Potion specs) so it looks like a product, not
  a test harness. Layout: a framed demo card (the running widget) + its source
  in a `tabs` block — the visible proof the docs run on domjuggler.

---

## 11. Accessibility Plan (WCAG AA, both themes)

- **Landmarks:** `header[role=banner]`, sidebar `nav[aria-label="Documentation
  navigation"]` (→ `role=dialog aria-modal` as mobile drawer), `main#main-content`,
  TOC `nav[aria-label="On this page"]`, `footer[role=contentinfo]`. Skip-link to
  `#main-content`.
- **Keyboard:** full operability — palette, drawer, tabs, TOC, collapsible
  groups; visible focus rings (2px, offset) in both themes; logical tab order.
- **ARIA:** `aria-current`, `aria-expanded`/`aria-controls`, `aria-keyshortcuts`,
  `aria-activedescendant`, `aria-live` (palette count + drawer state), labels on
  all icon-only buttons.
- **Contrast:** every token pair ≥ 4.5:1 (≥3:1 large/UI) audited in **both**
  themes — a build checklist gate.
- **Reduced motion:** `prefers-reduced-motion` disables slide/expand/color
  animations; instant theme switch.
- **SSR safety:** observers / storage / scroll listeners only run inside the
  enhance/island scope (i.e. client only) — Harold output is static, domjuggler
  attaches after load, so there is no SSR/JS mismatch by construction.

---

## 12. Search Plan

- **Own adapter, not the global.** Harold's `harold.js` builds the Lunr index
  **asynchronously** (`fetch(posts.json).then(…)`) — `harold.search()` returns
  `undefined` until it's ready (it logs "not ready"), and it's plain token Lunr.
  We replace it with a small **`search.js`** module that: loads
  `jsonData/posts.json`, builds the Lunr index once (`ref: fileName`; fields
  `title`, `body` (HTML stripped), `excerpt`, `tags`), and exposes
  - a **`searchReady` signal** (flips true once the index is built), and
  - a **`query(q)`** returning results **grouped by section** in a stable render
    order (the palette's keyboard nav walks this order).
- **Query behavior (fuzzy, v1):** per term, build a Lunr query that boosts title
  and adds prefix + edit-distance matching — e.g. `title:term^10 term term*
  term~1` (exact, prefix wildcard, edit-distance 1). Empty query → recent docs
  (from `localStorage`) + a short curated "suggested" list. (Synonyms/aliases and
  tuned boosts later; this is the v1 contract, **not** plain token Lunr.)
- **UI:** the domjuggler **command palette** (§10.4) — a `results` memo reads
  `query()` once `searchReady` is true; rows render via `each` keyed by
  `fileName`, built with `replaceChildren`/`text` (no `innerHTML`).
- **Clean URLs:** map `posts.json.fileName` to the canonical path (§4.1) —
  prefix `/docs/` and strip `.html`, with an **`index` special case**:
  `core.html` → `/docs/core`, `index.html` → `/docs`, nested
  `api/reference.html` → `/docs/api/reference`. (Linking the raw `.html` also
  works — `_redirects` 301s it — but we author the clean form.)
- Keep self-hosted **`lunr.js`**; drop `harold.js` + `harold-search.js`.
- **Fallback:** pre-build a trimmed index only if the corpus grows; not for v1.

---

## 13. Performance & SEO

- Static HTML, minified CSS/HTML (Harold defaults), one small JS instance
  (~5 KB gzip domjuggler + small modules; lunr/hljs deferred, non-blocking),
  import-map dedupe, islands lazy via `visible`/`idle`.
- No render-blocking fonts if system-stack/self-host; the only blocking script
  is the ~5-line theme setter (intentional, tiny).
- Per-page `<title>`/meta/description from front matter; **clean** canonical
  URLs (`https://domjuggler.com/docs/core`, no trailing slash; `_redirects`
  canonicalize — §4.1);
  `sitemap.xml` + `robots.txt` in `statics/`; Open Graph/Twitter cards in
  `head.hbs`; JSON-LD `TechArticle` optional.
- Lighthouse target: 100/100/100/100 is realistic for this stack.

---

## 14. Build / Dev / Deploy Workflow

- **Dev:** `harold-scripts start` (watch + rebuild + localhost:3000). No step
  for domjuggler — the file is already in the repo.
- **domjuggler (vendored third-party file):** `domjuggler.js` (the standalone
  build) is **copied once** into `src/assets/js/domjuggler.js` and **committed**
  to this repo, exactly like any vendored third-party script (e.g.
  `lunr.js`). Harold copies it verbatim into `build/assets/js/`. **To
  update:** re-copy the file from a newer domjuggler release and commit it
  (record the version in a header comment). No npm dependency, no `node_modules`,
  no install/build/sync step, no CDN.
- **`package.json`:** declares **`harold-scripts`** as a devDependency (e.g.
  `^1.4.x`, as uiPotion does) + scripts (`build: "harold-scripts build"`,
  `start: "harold-scripts start"`). Add a `prebuild` only if we later script
  docs-sync or highlighting.
- **Build:** `npm run build` (→ `harold-scripts build`) → `build/`.
- **Deploy: Netlify** (decided). Build command **`npm run build`**, publish dir
  **`build`**. uiPotion (same Harold stack) runs exactly this with **no
  `netlify.toml`** — configured in the Netlify dashboard; add a `netlify.toml`
  only for in-repo headers/redirects. Pin Node via `.nvmrc` if needed. Netlify
  runs `npm install` (which is why domjuggler being a *committed file* and not an
  npm dep keeps the build trivial). Domain: **domjuggler.com** (Netlify custom
  domain + DNS).

---

## 15. New-File Manifest (what implementation will create)

Config & meta: `.haroldrc` (or `.haroldrc.yml`), `package.json` (Harold tooling
only — `harold-scripts` devDep + `build`/`start` scripts; domjuggler is **not** a
dependency), `.gitignore` (ignore `build/`, `node_modules/`; **do commit** the
vendored `src/assets/js/domjuggler.js`), `.nvmrc`, `README.md`.

Content: one `.md` per §4.2 row in `src/docs/` (front matter `layout: 'docs'`).

Templates: `src/docs-layouts/docs.hbs`; `src/pages/{index,examples,404}.hbs`;
partials `{head,header,footer,docs-sidebar-left,search-overlay,
main-menu-overlay,toc,command-palette,breadcrumbs,prev-next,callout,code-block}.hbs`.

Styles: `main.scss` + the `_*.scss` partials listed in §5.

JS (static): domjuggler modules `main.js`, `theme.js`, `sidebar.js`, `toc.js`,
`command-palette.js`, `search.js`, `code-copy.js`, `tabs.js`, `islands/*.js`;
plus vendored `domjuggler.js` and self-hosted `lunr.js` + `highlight.js`.

Assets: `img/logo.png` + favicon set (`favicon-16/32`, `apple-touch-icon`,
`site.webmanifest`); `statics/_redirects`, `statics/robots.txt`, `sitemap.xml`.

Scripts (optional): `scripts/sync-docs.mjs`, `scripts/generate-redirects.mjs`
(only if the page set grows), `scripts/check-contrast.mjs`.
(No vendor/sync script for domjuggler — it's just a committed file.)

---

## 16. Implementation Phases (milestones)

1. **Scaffold + build spike** — `git init`; scaffold the docs template (temp dir
   → copy into the existing `domjuggler_website/`, incl. dotfiles); keep the
   vendored `src/assets/js/domjuggler.js`; convert `_variables.scss` → CSS
   custom-property tokens; swap Poppins/Google Fonts for the system stack; trim
   `head`/`header`/`footer`; add `src/statics/_redirects`. **Spike one real doc
   end-to-end**, serve/deploy Netlify-style, and confirm: output paths; that
   `_redirects` lands `.html` (and slash variants) on the **no-trailing-slash
   canonical** (`/docs/core`); and that **search-result links, sidebar
   (`postsList`) links, canonical tags, and the sitemap** all match it — plus
   markdown links without `relativePath` and the search-index shape. *(de-risks §4)*
2. **Design system** — tokens (light+dark), typography, layout grid, optimized
   logo PNG + favicon set, the try/catch theme inline script + `theme.js`.
   *(theme toggle works, no FOUC)*
3. **Doc shell** — `docs.hbs`, `docs-sidebar-left`, breadcrumbs, prev/next, prose styles.
4. **Content migration** — port all `docs/*.md` with front matter + link rewrites.
5. **Sidebar behaviour** — collapsible groups + mobile drawer (focus trap, lock).
6. **TOC scroll-spy** — `toc.js`.
7. **Code UX** — self-hosted highlight.js (light+dark themes) + copy buttons + tabs.
8. **Search + palette** — `search.js` (Lunr index + `searchReady`) +
   `command-palette.js` (full keyboard/a11y + mobile close button).
9. **Landing + examples** — `index.hbs`, demo islands adapted from `examples/`.
10. **A11y + perf pass** — contrast audit, keyboard sweep, reduced-motion,
    Lighthouse, link check.
11. **Deploy** — static host + (optional) CI.

Each phase is reviewable independently and keeps the site shippable.

---

## 17. Decisions — Locked

All review decisions are made:

1. **Palette — monochrome, Vercel / React Email aesthetic:** hairline borders,
   alpha hovers, no pink, no colored accent. §7.1.
2. **Typeface — nice modern system stack** (no web font); self-hosted Inter is an
   optional one-line upgrade. §7.2.
3. **Docs nav — `postsList byTagName` per hand-authored section** (section = a
   doc's `tags`, ordered by `publicationDate`). §4.3.
4. **Docs dir / layout — `src/` layout, `.haroldrc(.yml)`, `docs/` +
   `docs-layouts/`, `layout: 'docs'`** (matches uiPotion in production). §5.0–5.1.
5. **Content — duplicate the library docs into this repo** (manual re-sync on
   release; separate repos, no build-time coupling). §4.2.
6. **Syntax highlighting — self-hosted highlight.js + light/dark themes.** §10.6.
7. **Deploy — Netlify**, domain **domjuggler.com** (`npm run build` → publish
   `build/`; no `netlify.toml` needed). §14.
8. **Logo — use the PNG for now** (optimize + favicon set; `filter: invert` for
   dark; transparent-bg version needed). §7.4.
9. **Live demos — the most representative examples, fully styled** (counter,
   reactive-bindings, dynamic-list + async-data + a lazy island), each a designed
   demo card with its source — not the library's bare logic-only versions. §10.10.
10. **URLs — clean, no trailing slash (`/docs/core`, uiPotion-style):** Harold
    may emit `.html`; a `src/statics/_redirects` file (Netlify) 301s `.html` /
    slash variants to the canonical clean form. §4.1, §12, §13.

All **decisions** are locked. Two **mechanics** are confirmed by the Phase 1
spike (not open decisions): Harold's `index.md` → `/docs/` mapping and the exact
clean-URL / trailing-slash form (§4). Optional later: a `netlify.toml`
(headers/redirects) and a CI workflow. **Ready for implementation; Phase 1
validates the Harold URL/output mechanics first.**

## 18. Risks & Mitigations

- **domjuggler publish status is irrelevant here:** because we vendor the built
  `domjuggler.js` directly (a committed file, not an npm install), the site does
  **not** depend on domjuggler being on npm. We just copy the current standalone
  build in. (Switching to esm.sh later is optional, not required.)
- **Harold `publicationDate` requirement on docs:** repurpose as "last updated."
- **Import-map support:** evergreen-only; acceptable for a dev-docs audience. If
  broader support is needed, drop the map and import the vendor file by relative
  path — but then the adapted examples' subpath imports (`domjuggler/core`, etc.)
  must be rewritten to that path too (same single instance, more verbose).
- **No client router → full page loads:** intentional; keep pages light so
  transitions feel instant; preserves SEO and avoids hydration mismatch.
- **`each` index footgun in the palette:** mandated rule in §10.4 — key by id,
  highlight by `activeId` signal, never render `index`.
- **Logo invisibility in dark mode:** PNG inverted via `filter: invert(1)` (needs
  a transparent-bg image) — §7.4.

## 19. Potion Reference Index (re-read at implementation time)

- Documentation Website Layout — `https://uipotion.com/potions/layouts/documentation.json`
- Sidebar Navigation — `https://uipotion.com/potions/components/sidebar-navigation.json`
- Command Palette — `https://uipotion.com/potions/components/command-palette.json`
- Dark/Light Mode — `https://uipotion.com/potions/patterns/dark-light-mode.json`
- Navigation Bar (responsive) — `https://uipotion.com/potions/components/navbar.json`
- Modal Dialog (focus trap) — `https://uipotion.com/potions/components/dialog.json`
- Tabs — `https://uipotion.com/potions/components/tabs.json`
- Button — `https://uipotion.com/potions/components/button.json`
- Toast Notifications (for "copied") — `https://uipotion.com/potions/components/toast-notifications.json`
- Text Input (search field) — `https://uipotion.com/potions/components/text-input.json`

Manifest: `https://uipotion.com/uipotion-manifest.json` · Index:
`https://uipotion.com/potions-index.json`

Harold rules: `https://raw.githubusercontent.com/harold-js/harold-cursor-kit/refs/heads/main/.cursorrules`

Harold docs template (the scaffold we adapt):
`https://github.com/harold-js/harold-template-docs` · scaffolder
`create-harold-app`: `npm init harold-app@latest <name> -t docs`

uiPotion (same Harold + Netlify stack, production reference for build/deploy &
styling): `https://github.com/uiPotion/uipotion`

---

*End of plan. Awaiting review before any scaffolding.*
