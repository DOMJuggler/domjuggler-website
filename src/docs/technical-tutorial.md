---
layout: "docs"
title: "Technical reading path"
publicationDate: "2026-07-21"
tags:
  - Internals
excerpt: "The recommended reading order through the docs, plus the minimum mental model of the library."
ogTitle: "domjuggler - Technical reading path"
ogDescription: "The recommended reading order through the docs, plus the minimum mental model of the library."
ogUrl: "https://domjuggler.com/docs/technical-tutorial"
prev: "/docs/architecture"
prevTitle: "Architecture"
next: "/docs/technical-deep-dive"
nextTitle: "Technical deep dive"
---
The practical material is split into focused docs so a new user can learn the
library without scrolling through implementation notes.

Read in this order:

1. [Getting Started](/docs/getting-started)
2. [DOM Guide](/docs/dom)
3. [Lifecycle and Cleanup](/docs/lifecycle-and-cleanup)
4. [Core Reactivity](/docs/core)
5. [Islands](/docs/islands)
6. [Recipes](/docs/recipes)
7. [API Reference](/docs/api)
8. [Architecture](/docs/architecture)

For maintainers who want the source-tree walkthrough, read
[Technical Deep Dive](/docs/technical-deep-dive).

## What To Learn First

Start with `enhance()`, `mount()`, DOM bindings, and cleanup. Those are the
pieces a user touches first.

The minimum useful mental model:

- `signal()` creates reactive state
- `enhance()` attaches behavior to existing HTML
- `mount()` clears and owns a container
- `text()`, `attr()`, `prop()`, `classList()`, and `style()` bind state to nodes
- `on()` attaches listeners and is scope-owned inside `enhance()` or `mount()`
- `onCleanup()` is for timers, observers, subscriptions, and external resources
- `when()` and `each()` are anchored DOM operators with owner-scoped disposal
- islands lazy-load `init()` modules from HTML markers
