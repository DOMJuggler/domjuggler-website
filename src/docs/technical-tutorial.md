---
layout: "docs"
title: "Technical tutorial"
publicationDate: "2026-06-10"
tags:
  - Internals
excerpt: "The mental model behind domjuggler - how signals, bindings, scopes, and islands fit together."
ogTitle: "domjuggler - Technical tutorial"
ogDescription: "The mental model behind domjuggler - how signals, bindings, scopes, and islands fit together."
ogUrl: "https://domjuggler.com/docs/technical-tutorial"
prev: "/docs/architecture"
prevTitle: "Architecture"
next: "/docs/technical-deep-dive"
nextTitle: "Technical deep dive"
---
This page is the mental model - how domjuggler's pieces fit together, so the
rest of the docs read faster. For the full reading order start at the
[Overview](/docs); for the source-tree walkthrough read the
[Technical Deep Dive](/docs/technical-deep-dive).

## What To Learn First

Start with `enhance()`, `mount()`, DOM bindings, and cleanup. Those are the
pieces you touch first; the reactive graph underneath rarely needs your
attention.

The minimum useful mental model:

- `signal()` creates reactive state - a `[read, write]` pair
- `enhance()` attaches behavior to existing HTML and owns everything created inside it
- `mount()` clears and owns a container, then builds its contents
- `text()`, `attr()`, `prop()`, `classList()`, and `style()` bind state to nodes
- `on()` attaches listeners and is scope-owned inside `enhance()` or `mount()`
- `onCleanup()` is for timers, observers, subscriptions, and external resources
- `when()` and `each()` are anchored DOM operators with owner-scoped disposal
- islands lazy-load `init()` modules from HTML markers

## How The Pieces Fit Together

**State flows one way.** A `signal()` holds state; reading it inside a binding
or `effect()` subscribes that reader. Writing the signal re-runs only the
readers that touched it - nothing diffs a tree, so updates stay fine-grained.

**Scopes own teardown.** `enhance()` and `mount()` each open an owner scope.
Every binding, listener, and `onCleanup()` registered inside belongs to that
scope and is torn down together when its cleanup runs - so you dispose a scope
rather than removing listeners by hand. `when()` and `each()` open child scopes
per branch and per row, so swapping a branch or dropping a row disposes exactly
that subtree.

**Islands defer the work.** An island is an `enhance()`/`mount()` setup behind
an HTML marker. The runtime scans for markers, loads each `init()` module when
its activation strategy fires (`load`, `idle`, `visible`, or `media`), and keeps
the returned cleanup so `destroy()` can tear everything down. The reactive graph
is one-per-page; every island shares it.

## Where To Go Next

- [Getting Started](/docs/getting-started) for the hands-on first pass
- [Lifecycle and Cleanup](/docs/lifecycle-and-cleanup) for how ownership and disposal work in depth
- [Technical Deep Dive](/docs/technical-deep-dive) for the source-tree walkthrough
