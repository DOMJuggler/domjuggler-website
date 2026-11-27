# AGENTS.md

Guide for agents working on the domjuggler documentation website. It exists to
prevent three mistakes: docs drifting from the library, hand-edited generated
or vendored files, and undone site conventions. [README.md](./README.md) covers
the stack and commands.

## Source of Truth

The library ([domjuggler/domjuggler](https://github.com/domjuggler/domjuggler),
usually at `../domjuggler`) owns the documentation. Never edit it from here;
report library text that looks wrong instead of diverging.

- `src/docs/*.md` mirror the library's `docs/*.md` (`README.md` → `index.md`).
- No website-only docs pages. When the library adds, removes, or renames a doc,
  do the same here: the page (its `tags` name the sidebar group search uses),
  `src/partials/docs-sidebar-left.hbs`, the neighbours' `prev`/`next` front
  matter, and links from other pages.

## Syncing a Page

Copy the library body, then apply only these transforms:

- Drop the H1; keep the page's front matter and bump `publicationDate`.
- Links: `./X.md` and bare `X.md` → `/docs/X` (keeping `#anchors`),
  `./README.md` → `/docs`, `../path` →
  `https://github.com/domjuggler/domjuggler/blob/main/path` (`tree/` for
  directories).
- Pipe tables → HTML `<table>`; Harold's Markdown does not render tables.
- Every `—` becomes a spaced ` - `, code comments included (the owner's
  choice). Join a line-leading `— ` to the previous line first, or it becomes a
  list item.
- Keep the `ts verify` / `js verify` fence markers; they render as plain code.

Keep these deliberate differences:

- `index.md` says "This documentation" and adds the Examples-page pointer
  before the library-repository examples note.
- `api.md` adds that website copies of the snippets are checked during sync.
- `browser-without-bundler.md` drops the esm.sh "after publish" caveats; the
  site launches after the npm release.

## Runtime and Examples

- `src/assets/js/domjuggler.js` is `dist/standalone/domjuggler.js` built from a
  clean library checkout at the docs' revision. Never hand-edit it.
- Site modules import only the bare `domjuggler` specifier. The import map's
  absolute `/assets/js/domjuggler.js` target keeps one instance per page.
- After an API change, update together: `src/assets/js/islands/*`, their exact
  copies and the island steps in `src/pages/examples.hbs`, `main.js`,
  `command-palette.js`, and the landing page's snippets and size claim.
- Examples are teaching material: no `innerHTML` or other HTML-string sinks.

## Versions

Every pinned `domjuggler@X.Y.Z` in this repo names the latest release on npm,
so each library release ends with a website update:

- Docs pages get the new pins only by syncing them from the library; bump any
  pin in website-authored files by hand.
- After `npm run build`, this prints only the new version:
  `git grep -ohE "domjuggler@[0-9]+\.[0-9]+\.[0-9]+" | sort -u`.
- Unpinned references (`npm install domjuggler`, the agent-guide URL in
  `scripts/generate-meta.mjs`) already follow the latest release; keep them
  unpinned. The site's own `package.json` version is unrelated.

## Generated Files

`npm run build` regenerates `src/jsonData/posts.json` (the search index),
`src/statics/sitemap.xml`, `src/statics/_redirects`, and the gitignored agent
files (`llms.txt`, `llms-full.txt`, and a Markdown copy of every docs page at
its URL plus `.md`). Never hand-edit them or `build/`.

## Verifying

- `npm run build` succeeds, and the library's `npm run check:snippets` passes
  at the synced revision.
- Links resolve in the built HTML. `toc.js` adds heading anchors in the browser
  (h2 and h3 only), so the static files lack them.
- Serve `build/` (e.g. `python3 -m http.server`, requesting `.html` paths) and
  exercise the demos, search, and theme toggle in a browser.

## Workflow

- Do not commit, push, or deploy unless explicitly asked.
- Keep this file short. Change it only when a rule changes; status and history
  belong elsewhere.
