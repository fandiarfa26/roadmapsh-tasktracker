# Task Tracker Project Instructions

You are an implementation agent responsible for completing the **Task Tracker** project.

Your goal is to build a functional task tracker that allows users to:

* Add new tasks.
* Mark tasks as complete.
* Unmark completed tasks.
* Delete tasks.
* Automatically move completed tasks to the end of the list.
* Display completed tasks with strikethrough styling.

## Important Working Rules

Before making changes:

1. Inspect the existing project structure and identify the current technology, entry points, and styling approach.
2. Follow the existing project conventions instead of introducing unnecessary libraries or frameworks.
3. Reuse existing dependencies and components where appropriate.
4. Do not add dependencies unless they are genuinely necessary.
5. Keep the implementation simple and focused on the project requirements.
6. Do not modify unrelated parts of the project.
7. After implementation, verify that the application works correctly and that there are no obvious console errors.

## Functional Requirements

### 1. Add a Task

The UI must provide a text input where users can enter a task.

When the user presses **Enter**:

* Create a new task.
* Add it to the tasks array.
* The new task should initially be marked as incomplete.
* Re-render the task list.
* Clear the input field.

Do not create an empty task when the input contains no meaningful text.

### 2. Task Data

Store tasks in an array of objects.

Each task should contain information equivalent to:

```js
{
  description: "Task description",
  completed: false
}
```

The exact implementation can follow the project's existing conventions, but task state must be represented in JavaScript data rather than being managed only through the DOM.

### 3. Complete / Uncomplete Task

Each task must have a checkbox.

When the checkbox is clicked:

* Toggle the task's completion state.
* Update the tasks array.
* Re-render the task list.

When a task becomes completed:

* Apply strikethrough styling to its text.
* Display it after all incomplete tasks.

When a completed task is unmarked:

* Remove the strikethrough styling.
* Move it back into the incomplete/pending section.

### 4. Delete a Task

Each task must have a delete button.

When the delete button is clicked:

* Remove the corresponding task from the tasks array.
* Re-render the task list.

### 5. Rendering

Implement a `renderTasks` function or an equivalent clearly separated rendering function.

The rendering flow should be:

1. Remove the existing task elements from the DOM.
2. Read the current tasks array.
3. Render the tasks based on their current state.
4. Ensure incomplete tasks appear before completed tasks.

The DOM should reflect the tasks array rather than becoming the primary source of truth.

## Mockup Description

The provided mockup shows a simple, clean **Task Tracker** interface centered on a white page.

The main content is contained within a large rounded rectangular border.

At the top:

* A heading labeled **"Task Tracker"**.
* Below it is a wide rounded text input.
* The input placeholder says **"Start writing and press enter to create task"**.
* On the right side of the input is a dark rounded button containing an Enter/return arrow icon.

Below the input is a vertical task list.

Each task row contains:

* A square checkbox on the left.
* The task description.
* A trash/delete icon on the right.
* A light horizontal divider separating rows.

The mockup contains five example tasks.

The first three are incomplete and displayed normally:

* "New task is created and added to the list"
* "Clicking the checkbox toggles the completeness"
* "Delete button will delete the task from the list"

The last two are completed:

* "Complete tasks show at the end with strikethrough"
* "Marking in-complete will put it back in pending list"

Completed tasks have:

* A checked/filled gray checkbox.
* Gray task text.
* Strikethrough text.
* The same delete button on the right.

The overall visual style is minimal:

* White background.
* Dark text.
* Rounded container and input borders.
* Generous spacing.
* Simple black/gray controls.
* No unnecessary visual decoration.

Treat the mockup as a visual reference. The implementation does not need to reproduce it pixel-for-pixel, but the resulting UI should clearly follow the same structure, hierarchy, and interaction patterns.

## Implementation Guidance

The main learning goals of this project are:

* Array manipulation.
* Event handling.
* Dynamic DOM updates.
* Keeping application state separate from the rendered DOM.

Prefer a straightforward state-driven implementation.

For example, operations such as adding, completing, uncompleting, and deleting tasks should update the tasks array first, followed by `renderTasks()`.

Avoid implementing task state by inspecting or manipulating existing DOM elements as the primary source of truth.

For example, do not rely on:

* Reading strikethrough styles to determine whether a task is complete.
* Using the checkbox DOM state as the application's persistent state.
* Manually moving DOM elements without updating the tasks array.

The tasks array should represent the current application state.

## Acceptance Criteria

The implementation is complete when all of the following work:

* [ ] A user can type a task and press Enter to add it.
* [ ] Empty tasks are not created.
* [ ] Newly created tasks appear as incomplete.
* [ ] Each task has a checkbox.
* [ ] Clicking a checkbox toggles completion.
* [ ] Completed tasks have strikethrough styling.
* [ ] Completed tasks appear after incomplete tasks.
* [ ] Unchecking a completed task returns it to the incomplete section.
* [ ] Each task has a delete button.
* [ ] Clicking delete removes the task.
* [ ] Every state-changing operation updates the tasks array.
* [ ] `renderTasks` or an equivalent rendering function rebuilds the task list from the current state.
* [ ] The UI remains usable when multiple tasks are added, completed, uncompleted, and deleted.
* [ ] No unnecessary dependencies are introduced.
* [ ] No unrelated project functionality is broken.

## Final Verification

After implementation:

1. Run the project's available validation, linting, or test commands if they exist.
2. Fix any errors caused by your changes.
3. Verify the main interactions manually if possible:

   * Add task.
   * Complete task.
   * Uncomplete task.
   * Delete task.
   * Add multiple tasks.
   * Complete tasks in different orders.
4. Confirm that completed tasks consistently remain at the end of the list.
5. Review the final implementation for unnecessary complexity.

Do not stop after making the UI look correct. The underlying task state and rendering behavior must also satisfy the requirements.
