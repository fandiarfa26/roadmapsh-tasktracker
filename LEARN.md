# What This Project Teaches — LEARN.md

This project is a complete lesson in **state-driven UI** — the single most important idea separating beginner DOM-manipulation code from real application thinking.

---

## The Core Concept: State vs View

- **State** = your data in JavaScript. Here it is one line:

  ```js
  let tasks = [];  // app.js:5 — array of { description, completed } objects
  ```

- **View** = what the user sees (the DOM).
- **The golden rule:** the DOM is never asked "what is true?" It is only *told* what is true.
  - ❌ Beginner way: "Is this checkbox checked? Does that text have strikethrough?" — reading styles/DOM as memory
  - ✅ This project: read/write `tasks`, then rebuild the screen from it

## The Flow (memorize this pattern)

Every user action follows the same 3-step loop:

```
user event → mutate the tasks array → renderTasks() rebuilds the DOM
```

| Action | Mutate (how) | Then |
|---|---|---|
| Add | `tasks.push({...})` — app.js:12 | `renderTasks()` |
| Toggle | `tasks[index].completed = checked` — app.js:22 | `renderTasks()` |
| Delete | `tasks.splice(index, 1)` — app.js:30 | `renderTasks()` |

Notice no handler ever edits the DOM directly. That's why there are no "sync bugs" — there's exactly one writer (`renderTasks`) and one source of truth (`tasks`).

---

## File-by-File Walkthrough

### index.html — semantic structure

- **`<form>` instead of a keydown listener (index.html:12):** pressing Enter in any input inside a form natively fires the form's `submit` event, and the button (`type="submit"`) works for free. Native platform behavior > custom keyboard code.
- **`id` attributes are JS hooks:** `new-task-form`, `new-task-input`, `task-list` — each grabbed once via `getElementById` at startup (app.js:1–3), not re-queried on every action.
- **`<ul id="task-list">` starts empty (index.html:21):** JavaScript owns everything inside it.
- **`aria-label`s (index.html:19):** icon-only buttons need accessible names; sighted users see ↵, screen readers hear "Add task".
- **`<script src="app.js">` at the end of `<body>` (index.html:23):** the HTML above it exists by the time the script runs.

### styles.css — presentation driven by state

- **`.completed` class (styles.css:70–73):** CSS never knows about the tasks array. JS adds/removes a *class*, CSS decides what that *looks like*:

  ```css
  #task-list li.completed span {
    color: #888;
    text-decoration: line-through;
  }
  ```

  Separation: state lives in JS, appearance lives in CSS, and the class name is the bridge.
- **Flexbox rows (styles.css:62+):** each task row is `display: flex`; `margin-left: auto` on the delete button pushes it to the right edge without floats or absolute positioning.
- **`li:last-child { border-bottom: none }` (styles.css:68–70):** dividers appear *between* rows only — pseudo-class styling instead of special-casing the last item in JS.

### app.js — the whole application

#### 1. Adding a task (app.js:8–16)

```js
const description = input.value.trim();   // strip whitespace
if (!description) return;                 // empty/whitespace → do nothing
tasks.push({ description, completed: false });
input.value = "";
renderTasks();
```

Lessons:
- **`.trim()` + falsy check** = input validation at the boundary. `"   "` becomes `""`, which is falsy, so garbage never enters state.
- **Shorthand property** `{ description }` means `{ description: description }`.
- **New tasks start incomplete** because state says so (`completed: false`), not because a checkbox happens to render unchecked.
- **Clearing the input is UI cleanup**, separate from state mutation.

#### 2. Event delegation — one listener for all rows (app.js:18–25, 27–33)

Instead of attaching a listener to every checkbox/delete button (which dies every time we rebuild the list!), two listeners sit on the parent `<ul>` forever:

```js
list.addEventListener("change", (e) => {
  const li = e.target.closest("li");            // which row was clicked?
  if (!li || e.target.type !== "checkbox") return; // ignore irrelevant clicks
  const index = Number(li.dataset.index);        // row → array position
  ...
});
```

Lessons:
- Events **bubble up**: a click on a button inside `#task-list` triggers listeners on `#task-list`.
- `e.target` = the element actually clicked; `.closest("li")` climbs to its row; guard clauses reject anything else.
- One listener survives infinite re-renders — zero attach/detach bookkeeping.

#### 3. The sort trick — display order ≠ storage order (app.js:37–39)

```js
const ordered = [...tasks]                          // copy — never mutate while rendering
  .map((task, index) => ({ task, index }))          // pair each task with its REAL index
  .sort((a, b) => Number(a.task.completed) - Number(b.task.completed)); // false(0) < true(1)
```

This is the cleverest 3 lines in the project:
- Completed tasks must display last, but deleting/toggling needs the **original array position**. Sorting the array itself would destroy those positions.
- Solution: wrap each task with its original index *before* sorting, sort the wrappers, and stamp the original index onto each DOM row via `data-index` (app.js:42).
- `Number(false)` is `0`, `Number(true)` is `1` — subtracting them sorts incomplete first.
- JS `sort` is guaranteed stable (ES2019+), so same-status tasks keep their insertion order.
- `[...tasks]` shallow-copies first: rendering must never mutate live state.

#### 4. Building DOM safely (app.js:41–58)

```js
span.textContent = task.description;    // ✅ safe — always plain text
deleteBtn.setAttribute("aria-label", `Delete ${task.description}`); // ✅ attribute assignment, no parsing
```

- **Never use `innerHTML` with user input** — typing `<img src=x onerror=alert(1)>` as a task would execute. `textContent` inserts characters, never parses HTML. (The one `innerHTML` use, app.js:36, is the constant string `""` — a clear-out.)
- `document.createElement` + `.append()` builds structure explicitly; `checkbox.checked = task.completed` derives the view from state.
- Template literals (backticks) embed values: `` `Delete ${task.description}` ``.

#### 5. Focus restoration — small detail, big UX idea (app.js:6, 60–61)

```js
if (lastActedIndex !== null)
  list.querySelector(`li[data-index="${lastActedIndex}"] input[type="checkbox"]`)?.focus();
```

Rebuilding the list destroys the focused element — a keyboard user pressing Space to toggle would lose their place after one press. So `renderTasks` remembers the last acted row and restores focus to its new checkbox. Note:
- `lastActedIndex = null` on delete/add — don't focus things that no longer exist, don't steal focus from the input while typing.
- Optional chaining `?.focus()` — if the selector finds nothing, do nothing instead of crashing.

---

## Concepts Checklist

- [ ] State (JS data) vs view (DOM) — and keeping them separate
- [ ] Array of objects as application state
- [ ] Array methods: `push`, `splice`, `map`, `filter`-style iteration, spread copy, stable `sort`
- [ ] Truthiness for validation (`if (!description)`)
- [ ] Form `submit` semantics + `preventDefault`
- [ ] Event delegation & bubbling
- [ ] `dataset` / `data-*` attributes linking DOM back to state
- [ ] Safe DOM building (`createElement`, `textContent`, XSS awareness)
- [ ] Class toggling bridging JS state → CSS appearance
- [ ] Accessibility basics: `aria-label`, focus management
- [ ] Flexbox layout patterns

## Test Yourself (extensions, in rough order)

1. Show a count: "3 tasks, 1 completed" (derive it from `tasks` during render).
2. Prevent duplicate tasks (same description) — where does the check go? (Hint: before `push`.)
3. Persist tasks across reloads — `localStorage.setItem("tasks", JSON.stringify(tasks))` on every mutation, load into `tasks` at startup.
4. Add an "edit" action — what array operation replaces splice/push here?
5. Refactor: could you swap the array for a `Map` keyed by id? When would ids beat indexes?
