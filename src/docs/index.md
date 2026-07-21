---
layout: "docs"
title: "Overview"
publicationDate: "2026-07-21"
tags:
  - Getting started
excerpt: "domjuggler is a tiny, fine-grained reactive library for enhancing server-rendered HTML - no bundler, no framework."
ogTitle: "domjuggler - Overview"
ogDescription: "domjuggler is a tiny, fine-grained reactive library for enhancing server-rendered HTML - no bundler, no framework."
ogUrl: "https://domjuggler.com/docs"
next: "/docs/getting-started"
nextTitle: "Getting started"
---
This docs folder is the learning path and reference for `domjuggler`.

## Start Here

1. [Getting Started](/docs/getting-started)
2. [Browser without a bundler](/docs/browser-without-bundler) - CDN, single-file
   drop-in, and import-map loading with no build step
3. [DOM Guide](/docs/dom)
4. [Lifecycle and Cleanup](/docs/lifecycle-and-cleanup)
5. [Core Reactivity](/docs/core)
6. [Islands](/docs/islands)

That order teaches the library from the outside in: first how to use it on a
page or in an app, then how cleanup works, then how the reactive graph and
islands runtime fit underneath. The primary focus is progressive enhancement
and islands over server-rendered HTML; the same primitives also let you build a
JavaScript-owned single-page app when you want one.

## Task Guides

- [Recipes](/docs/recipes) shows common user-facing patterns:
  counters, toggles, forms, delegated events, standalone bindings, shared state,
  and rescanning inserted HTML.
- [TypeScript](/docs/typescript) covers typing signals, bindings, and island
  props - the types ship with the package, so no `@types` install is needed.
- [API Reference](/docs/api) lists every public function and type.
- [Architecture](/docs/architecture) explains package boundaries and internal
  design choices.
- [Technical Reading Path](/docs/technical-tutorial) points maintainers through
  the codebase in a sensible order.
- [Technical Deep Dive](/docs/technical-deep-dive) keeps the longer source-tree
  walkthrough.
- [Code Tour](/docs/code-tour) is a hands-on, foundation-first curriculum for
  reading the whole source - each phase pairs a file with a trace, an
  experiment, and the test that locks it in.

## What's Included

- `signal`, `memo`, `effect`, `batch`, `root`, `onCleanup`, and `untrack`
- `enhance()` for existing HTML
- `mount()` for owned containers
- reactive `text`, `attr`, `prop`, `classList`, and `style` bindings
- owner-aware `on()` listener cleanup
- anchored `when()` conditional regions
- anchored keyed `each()` list regions
- host-agnostic islands scanning, scheduling, hydration, cleanup, and retry
- islands `onError` reporting for scheduled background failures, and `load` /
  `idle` / `visible` / `media` activation strategies

Live examples are available on the [Examples](/examples) page.
