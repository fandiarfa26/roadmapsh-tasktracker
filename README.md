<div align="center">

# Task Tracker

*A minimal state-driven task tracker — add, complete, and delete tasks with plain vanilla JavaScript*

[![Vanilla JS](https://img.shields.io/badge/vanilla-JavaScript-f7df1e?logo=javascript&logoColor=black&style=flat-square)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![No dependencies](https://img.shields.io/badge/dependencies-0-brightgreen?style=flat-square)](#)
[![Build step](https://img.shields.io/badge/build-none-orange?style=flat-square)](#)

[roadmap.sh project](https://roadmap.sh/projects/task-tracker-js) • [Features](#features) • [Getting started](#getting-started) • [How it works](#how-it-works)

</div>

A clean, dependency-free Task Tracker built as the [roadmap.sh Task Tracker project](https://roadmap.sh/projects/task-tracker-js). Tasks live in a JavaScript array — the single source of truth — and the DOM is rebuilt from that state on every change.

## Features

- ➕ **Add tasks** — type and press Enter (or click the arrow button); empty input is ignored
- ✅ **Toggle completion** — checkbox flips a task's state in the array
- 🗑️ **Delete tasks** — trash button removes it at the source
- 📥 **Completed sink to the bottom** — incomplete first, completed after, insertion order preserved
- ~~Strikethrough~~ **styling** for completed tasks
- ⚡ **Zero dependencies, zero build step** — just HTML, CSS, and JavaScript

## Getting started

No installation required. Either open `index.html` directly in your browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000.

> [!TIP]
> Any static file server works (`npx serve`, VS Code Live Server, nginx…). There's no server-dependent code, so `file://` works too.

## How it works

Every interaction follows one loop:

```
user event → mutate the tasks array → renderTasks() rebuilds the list
```

| Piece | Where | Role |
|---|---|---|
| `tasks` | `app.js` | Array of `{ description, completed }` objects — the only source of truth |
| Event delegation | `app.js` | Two listeners on the `<ul>` handle every row's checkbox clicks and delete buttons |
| `renderTasks()` | `app.js` | Clears the list and rebuilds it; stable-sorts completed last while keeping each row's original array index via `data-index` |
| `.completed` class | `styles.css` | Bridges JS state to strikethrough/gray styling |

## Project structure

```
├── index.html   # semantic shell: form, input, empty <ul>
├── styles.css   # flexbox layout + .completed styling
├── app.js       # state array, delegated events, renderer
├── LEARN.md     # guided tour of the concepts and code flow
└── INSTRUCTION.md  # original project requirements
```

## What you can learn

Array manipulation, event handling, dynamic DOM updates, XSS-safe rendering (`textContent` vs `innerHTML`), accessibility basics, and keeping application state separate from the rendered DOM. See [LEARN.md](LEARN.md) for the full walkthrough.
