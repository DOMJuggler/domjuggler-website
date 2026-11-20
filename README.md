# domjuggler.com

The documentation website for [domjuggler](https://github.com/domjuggler/domjuggler) -
**built with domjuggler, Harold, and UI Potion**. Every interactive surface (theme toggle, sidebar
drawer, scroll-spy TOC, ⌘K command palette, copy buttons, tabs, and the live
demo islands) runs on domjuggler itself. No UI framework, no bundler.

## Stack

| Tool | Role |
|---|---|
| [Harold](https://haroldjs.com) (`harold-scripts`) | Static site generator - Markdown + Handlebars + SCSS → static HTML |
| **domjuggler** | All custom UI behaviour, loaded as a single vendored standalone file via an import map |
| [UI Potion](https://uipotion.com) | Design and interaction specs translated into Harold SCSS + domjuggler modules |
| [lunr](https://lunrjs.com) | Search index (vendored, classic global) |
| [highlight.js](https://highlightjs.org) | Syntax highlighting (vendored, self-hosted) |

Design: minimalist monochrome (Vercel / React Email aesthetic), light + dark via
CSS custom properties and `[data-theme]`, two-colour jester logo that swaps per
theme.

## Develop

```bash
npm install
npm start          # build + dev server on http://localhost:3000 + watch
npm run build      # static build into build/
```

`build/` is generated - never edit it.

## Structure

```
src/
├── .haroldrc              # Harold config (mdFilesDirName: 'docs')
├── docs/                  # documentation Markdown (one .md per page)
├── docs-layouts/docs.hbs  # the docs layout
├── pages/                 # index (landing), examples, 404
├── partials/              # head, header, footer, sidebar, toc, palette, …
├── styles/                # SCSS design system (main.scss + _*.scss partials)
├── assets/
│   ├── js/                # domjuggler ES modules + vendored libs
│   │   ├── domjuggler.js  # vendored standalone build (committed)
│   │   ├── lunr.js, highlight.js
│   │   ├── main.js        # entry: wires the chrome + islands runtime
│   │   ├── theme/sidebar/toc/search/command-palette/code-copy/tabs.js
│   │   └── islands/       # live-demo island modules
│   └── images/            # two-colour logo + favicon set + OG card
└── statics/               # copied to build root (_redirects, robots, sitemap, manifest, agent files)
```

## Updating the vendored domjuggler

`src/assets/js/domjuggler.js` is the standalone build, committed as a vendor
file (like `lunr.js`). The current copy is built from library revision
`ef5efefb1bd628bdb13ad3ac91372f08cc42ddab`. To update, copy a freshly built
artifact from the same revision as the documentation:

```bash
cp ../domjuggler/dist/standalone/domjuggler.js src/assets/js/domjuggler.js
```

No npm dependency or library compilation in the website build - Harold copies
the vendor file into `build/`.

The docs pages mirror the library's Markdown docs; the sync rules live in
[AGENTS.md](./AGENTS.md).

## Deploy

Netlify: build command `npm run build`, publish directory `build`.
`src/statics/_redirects` and `src/statics/sitemap.xml` are **generated** from the
page set by `scripts/generate-meta.mjs` (wired as the `prebuild`/`prestart` npm
hooks, so they regenerate on every build and never drift). The same script
writes the files for AI agents: `/llms.txt`, `/llms-full.txt`, and a Markdown
copy of every docs page at its URL plus `.md` (gitignored, since they duplicate
`src/docs/`). `_redirects`
canonicalises `.html` URLs to the clean, no-trailing-slash form.

## License

[MIT](https://github.com/domjuggler/domjuggler/blob/main/LICENSE) © 2026 Julian
Ćwirko. This repository (the site's templates, styles, and scripts) and the
domjuggler library it documents are both MIT-licensed - use, modify, and
distribute freely, keeping the copyright notice. The documentation content
mirrors the domjuggler library docs.

**Disclaimer.** domjuggler and this documentation are provided "as is", without
warranty of any kind. The author is not liable for any damages or issues arising
from their use; review and test before relying on them in production.

**Privacy.** The site sets no cookies and runs no analytics or third-party
requests at runtime. Full details on the [legal page](https://domjuggler.com/legal).

### Vendored third-party

- [Lunr.js](https://lunrjs.com) - MIT (client-side search)
- [highlight.js](https://highlightjs.org) - BSD 3-Clause (syntax highlighting)
- [domjuggler](https://github.com/domjuggler/domjuggler) - MIT (the library itself; the standalone build is vendored at `src/assets/js/domjuggler.js`)
