---
layout: "docs"
title: "Overview"
publicationDate: "2026-11-19"
tags:
  - Getting started
excerpt: "domjuggler is a tiny, fine-grained reactive library for enhancing server-rendered HTML - no bundler, no framework."
ogTitle: "domjuggler - Overview"
ogDescription: "domjuggler is a tiny, fine-grained reactive library for enhancing server-rendered HTML - no bundler, no framework."
ogUrl: "https://www.domjuggler.com/docs/overview"
next: "/docs/getting-started"
nextTitle: "Getting started"
---
This documentation is the learning path and reference for `domjuggler`.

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
  counters, toggles, forms, delegated events, standalone bindings, timers,
  shared state, rescanning inserted island HTML, `when()` and `each()` regions,
  building nested DOM or cloning a `<template>` for rows, and cancellable async
  work.
- [TypeScript](/docs/typescript) covers typing signals, bindings, and island
  props - the types ship with the package, so no `@types` install is needed.
- [API Reference](/docs/api) is the canonical public-surface reference and lists
  every public function and type.
- [Architecture](/docs/architecture) explains package boundaries and internal
  design choices.

The [API Reference](/docs/api) is canonical for exact API contracts; the public
JSDoc summarises the same surface more tightly for editor hover.
[Architecture](/docs/architecture) covers the internal design and the invariants
the implementation relies on.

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
  `idle` / `visible` / `media` activation strategies with configurable idle
  timeout and visibility root margin

Live website demos are on the [Examples](/examples) page.

The library repository also provides runnable examples under
[`examples/`](https://github.com/domjuggler/domjuggler/tree/main/examples). The eight Vite examples run with
`npm run examples:dev`; the static no-bundler demos run with
`npm run examples:static` after syncing the drop-in build.
