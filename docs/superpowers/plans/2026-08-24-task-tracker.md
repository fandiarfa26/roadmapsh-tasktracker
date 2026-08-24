# Task Tracker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a vanilla HTML/CSS/JS task tracker where the `tasks` array is the single source of truth and `renderTasks()` rebuilds the DOM from it on every state change.

**Architecture:** Three files, no build step, no framework. State lives in a module-level `tasks` array of `{description, completed}` objects. All mutations go array-first, then call `renderTasks()`, which clears the `<ul>` and rebuilds rows from a stable-sorted copy (incomplete first). Event delegation on the list (`change` for checkboxes, `click` for delete) means zero per-row listeners and no listener leaks across re-renders. Each row carries `data-index` pointing at its position in the original `tasks` array, so handlers survive sorting.

**Tech Stack:** Plain HTML5, CSS3, ES6 JavaScript. Node v24 (already installed) used only for `node --check` syntax gates. No test framework — the spec forbids unnecessary dependencies; verification is precise manual browser checks plus syntax checks.

**Spec:** `INSTRUCTION.md` (functional requirements §1–5, mockup description, acceptance criteria)

## Global Constraints

- No dependencies, frameworks, or build tools. Vanilla HTML/CSS/JS only.
- Task state is `{ description: string, completed: boolean }` objects in a JS array — never DOM-derived.
- Heading text verbatim: `Task Tracker`.
- Input placeholder verbatim: `Start writing and press enter to create task`.
- Empty or whitespace-only input must not create a task (`.trim()` guard).
- Completed tasks render after incomplete ones; completed style = strikethrough + gray text + checked box.
- Every mutation updates the array first, then calls `renderTasks()`.
- Do not modify unrelated parts of the project (currently only `INSTRUCTION.md` exists — leave it untouched).
- Commits are conventional (`feat:`, `chore:`), one per task minimum.

**Note on testing:** The spec's working rules ("Do not add dependencies unless genuinely necessary") override default TDD-with-framework practice. Each task substitutes an automated `node --check` gate plus exact manual verification steps with expected outcomes. Run them all; do not skip.

---

### Task 1: Static scaffold — page shell and styling

**Files:**
- Create: `index.html`
- Create: `styles.css`

**Interfaces:**
- Consumes: nothing
- Produces: DOM ids `#new-task-form` (form), `#new-task-input` (text input), `#task-list` (ul) that Tasks 2–4 hook into; base visual layout matching the mockup (rounded bordered container, heading, input row with dark enter button, list area).

- [ ] **Step 1: Initial commit of existing files**

```bash
git add INSTRUCTION.md && git commit -m "chore: add project instructions"
```

- [ ] **Step 2: Create index.html**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Task Tracker</title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main class="container">
    <h1>Task Tracker</h1>
    <form id="new-task-form">
      <input
        type="text"
        id="new-task-input"
        placeholder="Start writing and press enter to create task"
        autocomplete="off"
      >
      <button type="submit" aria-label="Add task">&#8629;</button>
    </form>
    <ul id="task-list"></ul>
  </main>
  <script src="app.js"></script>
</body>
</html>
```

Notes: using a real `<form>` makes Enter submit natively (no keydown listener needed); `app.js` doesn't exist yet, so the console will show a 404 for it until Task 2 — acceptable mid-build.

- [ ] **Step 3: Create styles.css**

```css
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: system-ui, sans-serif;
  background: #fff;
  color: #111;
  display: flex;
  justify-content: center;
  padding: 48px 16px;
}

.container {
  width: 100%;
  max-width: 560px;
  border: 2px solid #111;
  border-radius: 16px;
  padding: 24px;
}

h1 {
  font-size: 1.5rem;
  margin-bottom: 16px;
}

#new-task-form {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

#new-task-input {
  flex: 1;
  padding: 10px 14px;
  border: 1px solid #ccc;
  border-radius: 10px;
  font-size: 1rem;
}

#new-task-input:focus {
  outline: 2px solid #111;
  outline-offset: -1px;
}

#new-task-form button {
  width: 42px;
  border: none;
  border-radius: 10px;
  background: #111;
  color: #fff;
  font-size: 1.25rem;
  cursor: pointer;
}

#task-list {
  list-style: none;
}

#task-list li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid #eee;
}
```

- [ ] **Step 4: Verify in browser**

Run: open `index.html` in a browser (or `npx serve .` / python http.server).
Expected: centered rounded container, "Task Tracker" heading, wide input with the exact placeholder text, dark square button with enter-arrow icon on its right, empty list, no styling errors. Console shows only the missing-`app.js` 404.

- [ ] **Step 5: Commit**

```bash
git add index.html styles.css && git commit -m "feat: static task tracker shell with mockup styling"
```

---

### Task 2: State array, renderTasks, and add-task flow

**Files:**
- Create: `app.js`
- Modify: none

**Interfaces:**
- Consumes: `#new-task-form`, `#new-task-input`, `#task-list` from Task 1.
- Produces:
  - Module-level `let tasks = []` — array of `{ description: string, completed: boolean }`.
  - `renderTasks(): void` — clears `#task-list`, then rebuilds it from `tasks`: each row is an `<li>` with `data-index="<original array position>"`, containing a checkbox (`input[type=checkbox]`), a `<span>` with `textContent` set to the description, and a `button.delete-btn`; adds class `completed` to the `li` when the task is complete. Incomplete tasks always appear before completed ones (stable sort preserves insertion order within each group).
  - Submit handler on the form: trims input, pushes `{ description, completed: false }`, clears input, re-renders. Whitespace-only input creates nothing.

- [ ] **Step 1: Write app.js**

```js
const form = document.getElementById("new-task-form");
const input = document.getElementById("new-task-input");
const list = document.getElementById("task-list");

let tasks = [];

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const description = input.value.trim();
  if (!description) return;
  tasks.push({ description, completed: false });
  input.value = "";
  renderTasks();
});

function renderTasks() {
  list.innerHTML = "";
  const ordered = [...tasks]
    .map((task, index) => ({ task, index }))
    .sort((a, b) => Number(a.task.completed) - Number(b.task.completed));
  for (const { task, index } of ordered) {
    const li = document.createElement("li");
    li.dataset.index = index;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;

    const span = document.createElement("span");
    span.textContent = task.description;

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "\u{1F5D1}";

    li.append(checkbox, span, deleteBtn);
    list.appendChild(li);
  }
}

renderTasks();
```

Design notes for the implementer:
- `.sort((a, b) => Number(a.completed) - Number(b.completed))` puts incomplete (false→0) first; JS sort is guaranteed stable (ES2019+), so same-status tasks keep insertion order.
- `data-index` records each row's position in the **original** `tasks` array, not the sorted view — this is what keeps toggle/delete correct after reordering (Tasks 3–4 rely on it).
- `span.textContent` (never `innerHTML`) so task text can't inject HTML.
- Trash glyph `\u{1F5D1}` renders as 🗑 with no image dependency.

- [ ] **Step 2: Syntax check**

Run: `node --check app.js`
Expected: silent exit 0 (any output is a failure).

- [ ] **Step 3: Verify in browser**

Reload `index.html`. Then:
1. Type `Buy milk`, press Enter → row appears with unchecked checkbox, text "Buy milk", trash button on the right; input is cleared.
2. Type `   ` (spaces only), press Enter → no new row appears.
3. Press Enter on empty input → no new row appears.
4. Add `Walk dog` and `Read book` → three rows in insertion order, dividers between them.
5. Click the dark arrow button instead of pressing Enter → also adds the task.
Console: no errors (the earlier app.js 404 is gone).

- [ ] **Step 4: Commit**

```bash
git add app.js && git commit -m "feat: tasks array, renderTasks, and add-task flow"
```

---

### Task 3: Toggle completion — strikethrough and completed-last ordering

**Files:**
- Modify: `app.js` (add change-delegation handler after the form handler)
- Modify: `styles.css` (append completed-task rules)

**Interfaces:**
- Consumes: `tasks`, `renderTasks()`, per-row `data-index`, and the `completed` class convention produced by Task 2's renderer.
- Produces: delegated `change` listener on `#task-list` — clicking any row's checkbox flips `tasks[index].completed`, then re-renders. Completed rows get gray strikethrough text via `li.completed span`.

- [ ] **Step 1: Add the toggle handler to app.js**

Insert directly after the `form.addEventListener(...)` block:

```js
list.addEventListener("change", (e) => {
  const li = e.target.closest("li");
  if (!li || e.target.type !== "checkbox") return;
  const index = Number(li.dataset.index);
  tasks[index].completed = e.target.checked;
  renderTasks();
});
```

- [ ] **Step 2: Append completed styles to styles.css**

```css
#task-list li.completed span {
  color: #888;
  text-decoration: line-through;
}

.delete-btn {
  margin-left: auto;
  border: none;
  background: none;
  cursor: pointer;
  font-size: 1rem;
}
```

(`margin-left: auto` pushes the trash button to the right edge of every row.)

- [ ] **Step 3: Syntax check**

Run: `node --check app.js`
Expected: silent exit 0.

- [ ] **Step 4: Verify in browser**

With three tasks present (`Buy milk`, `Walk dog`, `Read book`):
1. Check `Buy milk` → it jumps below the two incomplete rows, gains checked gray checkbox and strikethrough gray text.
2. Check `Walk dog` too → order is now `Read book`, `Buy milk`, `Walk dog` (incomplete first, completed keep their relative order).
3. Uncheck `Buy milk` → strikethrough disappears and it moves back up between/above pending rows.
4. Complete all three → all show strikethrough, all stay checked after re-render.
Console: no errors.

- [ ] **Step 5: Commit**

```bash
git add app.js styles.css && git commit -m "feat: toggle completion with completed-last ordering and strikethrough"
```

---

### Task 4: Delete task

**Files:**
- Modify: `app.js` (add click-delegation handler after the change handler)

**Interfaces:**
- Consumes: `tasks`, `renderTasks()`, per-row `data-index` from Task 2, `.delete-btn` class rendered by Task 2.
- Produces: delegated `click` listener on `#task-list` — clicking a row's delete button splices that task out of `tasks`, then re-renders.

- [ ] **Step 1: Add the delete handler to app.js**

Insert directly after the `list.addEventListener("change", ...)` block:

```js
list.addEventListener("click", (e) => {
  if (!e.target.matches(".delete-btn")) return;
  const li = e.target.closest("li");
  tasks.splice(Number(li.dataset.index), 1);
  renderTasks();
});
```

- [ ] **Step 2: Syntax check**

Run: `node --check app.js`
Expected: silent exit 0.

- [ ] **Step 3: Verify in browser**

1. With several tasks, delete an incomplete middle task → exactly that task disappears, others unchanged.
2. Delete a **completed** task (after completing two tasks, so sorted order ≠ array order) → the clicked task disappears; verify by unchecking a survivor: it returns to pending intact. This proves `data-index` maps to the true array position, not the visible row number.
3. Delete all tasks one by one → list empties cleanly, no console errors.
4. Add a new task afterward → works normally.

- [ ] **Step 4: Commit**

```bash
git add app.js && git commit -m "feat: delete tasks via delegated click handling"
```

---

### Task 5: Acceptance-criteria walkthrough and final review

**Files:**
- Modify: none (verification-only task; fix-forward if anything fails)

**Interfaces:**
- Consumes: the complete app from Tasks 1–4.
- Produces: confirmation against every acceptance criterion in `INSTRUCTION.md`.

- [ ] **Step 1: Full acceptance walkthrough in a fresh browser session**

Hard-reload `index.html`, open DevTools console, clear it. Execute this exact sequence and check each expectation:

1. Enter is ignored when input is empty or whitespace-only → no phantom rows. *(AC: empty tasks not created)*
2. Add `New task is created and added to the list`, `Clicking the checkbox toggles the completeness`, `Delete button will delete the task from the list`, `Complete tasks show at the end with strikethrough`, `Marking in-complete will put it back in pending list` (the five mockup tasks) → five rows, insertion order. *(AC: add task)*
3. Complete tasks 1, then 3, then 2 (different orders) → after each check the completed trio sits at the bottom in completion order with strikethrough; pending pair on top. *(AC: completed after incomplete, toggling works)*
4. Uncheck the middle completed task → strikethrough drops, row returns to the pending section. *(AC: uncompleting returns it)*
5. Delete one completed and one pending task → both vanish, remainder stays correctly grouped. *(AC: delete works)*
6. Rapidly: add 3 more tasks, complete 2, delete 1 → UI stays consistent throughout. *(AC: remains usable under multiple ops)*
7. Full-page reload → list resets to empty (in-memory state only; persistence is not in the spec). No console errors at any point.

- [ ] **Step 2: Review implementation for spec violations**

Re-read `INSTRUCTION.md` §Implementation Guidance and confirm in `app.js`:
- No logic reads DOM state (styles/checkbox states) as source of truth — handlers read/write `tasks` only.
- Every mutation path ends in `renderTasks()`.
- Only the three intended files exist as changes: `index.html`, `styles.css`, `app.js`; `INSTRUCTION.md` untouched (`git diff main --stat` should show exactly these).
- Zero dependencies added (no package.json, no CDN scripts).

- [ ] **Step 3: Final checks**

Run: `node --check app.js`
Expected: silent exit 0.

Run: `git status --short`
Expected: clean tree.

If anything failed in Steps 1–3, fix it in the relevant file, re-run the failed step, and commit the fix (`fix: ...`).

- [ ] **Step 4: Commit (only if fixes were made)**

```bash
git add -A && git commit -m "fix: address findings from acceptance walkthrough"
```

---

## Self-Review Record

- **Spec coverage:** §1 add (Task 2), §2 data shape (Task 2), §3 toggle/order/strikethrough (Task 3), §4 delete (Task 4), §5 rendering flow (Task 2 renderer: clear → read → rebuild → incomplete-first), mockup structure & copy (Task 1 + placeholder/heading constraints), acceptance criteria (Task 5 walkthrough mirrors them 1:1), final verification steps (Task 5). No gaps found.
- **Placeholder scan:** all code blocks are complete file contents or exact insertions; no TBDs.
- **Type consistency:** `data-index`, `.delete-btn`, `completed` class, `tasks[]` shape, and `renderTasks()` signatures referenced by Tasks 3–5 are all defined in Task 2 verbatim.
