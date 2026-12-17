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

## Develop

```bash
npm install
npm start          # build + dev server on http://localhost:3000 + watch
npm run build      # static build into build/
```

`build/` is generated - never edit it. Before every build and start,
`scripts/generate-meta.mjs` rewrites `_redirects`, `sitemap.xml`, and the agent
files (`llms.txt`, `llms-full.txt`, and a `.md` copy of every docs page) in
`src/statics/`, so edit the script, not those files.

## From the library

`src/assets/js/domjuggler.js` is copied from the library's standalone build, and
the docs pages mirror the library's Markdown docs. The sync rules live in
[AGENTS.md](./AGENTS.md).

## License

[MIT](https://github.com/domjuggler/domjuggler/blob/main/LICENSE) © 2026 Julian
Ćwirko. The documentation content mirrors the domjuggler library docs.

**Disclaimer.** domjuggler and this documentation are provided "as is", without
warranty of any kind. The author is not liable for any damages or issues arising
from their use; review and test before relying on them in production.

**Privacy.** The site sets no cookies and runs no analytics or third-party
requests at runtime. Full details on the [legal page](https://www.domjuggler.com/legal).

### Vendored third-party

- [Lunr.js](https://lunrjs.com) - MIT (client-side search)
- [highlight.js](https://highlightjs.org) - BSD 3-Clause (syntax highlighting)
- [domjuggler](https://github.com/domjuggler/domjuggler) - MIT (the library itself; the standalone build is vendored at `src/assets/js/domjuggler.js`)
